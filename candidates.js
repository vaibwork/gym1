/*
 * Candidate list page logic. Renders all candidates in a table with
 * options to edit, delete or create invoices. Data is persisted
 * through localStorage.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Set gym name in header
  const settings = getSettings();
  const gymNameElem = document.getElementById('gymName');
  if (settings.gymName) {
    gymNameElem.textContent = settings.gymName + ' – Candidates';
  }
  renderCandidates();
});

function renderCandidates() {
  const tbody = document.querySelector('#candidatesTable tbody');
  const candidates = getCandidates();
  tbody.innerHTML = '';
  candidates.forEach(cand => {
    const row = document.createElement('tr');
    const membership = cand.membership || '';
    // Prepare document cell
    let docCell;
    if (cand.documentData) {
      docCell = `<a href="${cand.documentData}" download="${cand.documentName || 'document.pdf'}" target="_blank">View</a>`;
    } else if (cand.documentName) {
      // If we only stored document name, show as text
      docCell = cand.documentName;
    } else {
      docCell = '-';
    }
    row.innerHTML = `
      <td>${cand.membershipId}</td>
      <td>${cand.name}</td>
      <td>${cand.phone}</td>
      <td>${membership}</td>
      <td>${docCell}</td>
      <td>
        <a href="candidate_form.html?id=${cand.id}" class="btn">Edit</a>
        <button class="btn btn-secondary" data-action="delete" data-id="${cand.id}">Delete</button>
        <a href="billing.html?candidateId=${cand.id}" class="btn">Bill</a>
      </td>
    `;
    tbody.appendChild(row);
  });
  tbody.addEventListener('click', handleTableClick);
}

function handleTableClick(e) {
  const target = e.target;
  if (target.dataset.action === 'delete') {
    const id = target.dataset.id;
    if (confirm('Are you sure you want to delete this candidate?')) {
      let candidates = getCandidates();
      candidates = candidates.filter(c => c.id !== id);
      saveCandidates(candidates);
      renderCandidates();
    }
  }
}