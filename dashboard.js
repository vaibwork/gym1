/*
 * Dashboard page logic. Populates summary cards, recent invoices and
 * membership breakdown based on data stored in localStorage.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Load settings and update header gym name
  const settings = getSettings();
  const gymNameElem = document.getElementById('gymName');
  if (settings.gymName) {
    gymNameElem.textContent = settings.gymName + ' Dashboard';
  }

  populateSummary();
  populateRecentInvoices();
  populateMembershipBreakdown();
});

function populateSummary() {
  const cardsContainer = document.getElementById('summaryCards');
  cardsContainer.innerHTML = '';
  const candidates = getCandidates();
  const invoices = getInvoices();
  const revenue = invoices.reduce((total, inv) => total + (inv.total || 0), 0);
  const cardData = [
    { title: 'Total Candidates', value: candidates.length },
    { title: 'Total Invoices', value: invoices.length },
    { title: 'Total Revenue (₹)', value: revenue.toFixed(2) }
  ];
  cardData.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';
    const h2 = document.createElement('h2');
    h2.textContent = item.title;
    const p = document.createElement('p');
    p.textContent = item.value;
    card.appendChild(h2);
    card.appendChild(p);
    cardsContainer.appendChild(card);
  });
}

function populateRecentInvoices() {
  const tbody = document.querySelector('#recentInvoicesTable tbody');
  const invoices = getInvoices().sort((a, b) => new Date(b.date) - new Date(a.date));
  tbody.innerHTML = '';
  invoices.slice(0, 5).forEach(inv => {
    const row = document.createElement('tr');
    const candidate = getCandidateById(inv.candidateId) || {};
    row.innerHTML = `
      <td>${inv.invoiceNumber}</td>
      <td>${inv.date}</td>
      <td>${candidate.name || '-'}</td>
      <td>₹${inv.total.toFixed(2)}</td>
    `;
    tbody.appendChild(row);
  });
}

function populateMembershipBreakdown() {
  const tbody = document.querySelector('#membershipBreakdownTable tbody');
  const candidates = getCandidates();
  const counts = candidates.reduce((acc, cur) => {
    acc[cur.membership] = (acc[cur.membership] || 0) + 1;
    return acc;
  }, {});
  tbody.innerHTML = '';
  Object.keys(counts).forEach(key => {
    const row = document.createElement('tr');
    row.innerHTML = `<td>${key}</td><td>${counts[key]}</td>`;
    tbody.appendChild(row);
  });
}