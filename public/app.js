const ticketList = document.getElementById('ticket-list');
const faqList = document.getElementById('faq-list');
const ticketForm = document.getElementById('ticket-form');
const feedback = document.getElementById('form-feedback');

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...options
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong.');
  }

  return data;
}

function renderTickets(tickets) {
  if (!tickets.length) {
    ticketList.innerHTML = '<li>No tickets yet.</li>';
    return;
  }

  ticketList.innerHTML = tickets
    .map(
      (ticket) => `
      <li class="ticket">
        <strong>#${ticket.id} ${ticket.subject}</strong>
        <p>${ticket.message}</p>
        <p><small>${ticket.name} • ${ticket.email}</small></p>
        <span class="badge status-${ticket.status}">${ticket.status.replace('_', ' ')}</span>
        <span class="badge">${ticket.priority}</span>
      </li>
    `
    )
    .join('');
}

function renderFaqs(faqs) {
  faqList.innerHTML = faqs
    .map(
      (faq) => `
      <li class="faq">
        <strong>${faq.question}</strong>
        <p>${faq.answer}</p>
      </li>
    `
    )
    .join('');
}

async function loadData() {
  const [tickets, faqs] = await Promise.all([fetchJson('/api/tickets'), fetchJson('/api/faqs')]);
  renderTickets(tickets);
  renderFaqs(faqs);
}

ticketForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  feedback.textContent = 'Submitting...';

  const formData = new FormData(ticketForm);
  const payload = Object.fromEntries(formData.entries());

  try {
    await fetchJson('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    feedback.textContent = 'Ticket submitted successfully.';
    ticketForm.reset();
    await loadData();
  } catch (error) {
    feedback.textContent = error.message;
  }
});

loadData().catch((error) => {
  feedback.textContent = `Unable to load data: ${error.message}`;
});
