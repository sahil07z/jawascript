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

function titleCase(value) {
  return value
    .split('_')
    .join(' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function renderTickets(tickets) {
  if (!tickets.length) {
    ticketList.innerHTML = '<li class="ticket"><p>No tickets available yet.</p></li>';
    return;
  }

  ticketList.innerHTML = tickets
    .map(
      (ticket) => `
      <li class="ticket">
        <h3>#${ticket.id} · ${ticket.subject}</h3>
        <p>${ticket.message}</p>
        <p class="ticket-meta">${ticket.name} · ${ticket.email}</p>
        <div class="badges">
          <span class="badge status-${ticket.status}">${titleCase(ticket.status)}</span>
          <span class="badge badge-priority">${titleCase(ticket.priority)}</span>
        </div>
      </li>
    `
    )
    .join('');
}

function renderFaqs(faqs) {
  if (!faqs.length) {
    faqList.innerHTML = '<li class="faq"><p>No FAQs available right now.</p></li>';
    return;
  }

  faqList.innerHTML = faqs
    .map(
      (faq) => `
      <li class="faq">
        <h3>${faq.question}</h3>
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
  feedback.classList.remove('error');
  feedback.textContent = 'Submitting ticket...';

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
    feedback.classList.add('error');
    feedback.textContent = error.message;
  }
});

loadData().catch((error) => {
  feedback.classList.add('error');
  feedback.textContent = `Unable to load data: ${error.message}`;
});
