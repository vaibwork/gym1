/*
 * Candidate form page logic. Handles both creation and editing of
 * candidates. Uses query parameters to determine whether editing
 * existing entry. Membership prices are populated from settings.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Set gym name in header
  const settings = getSettings();
  const gymNameElem = document.getElementById('gymName');
  if (settings.gymName) {
    gymNameElem.textContent = settings.gymName + ' – Candidate Form';
  }
  populateMembershipOptions();
  initialiseForm();
});

function populateMembershipOptions() {
  const select = document.getElementById('membership');
  const settings = getSettings();
  // Provide sensible defaults if settings are not yet configured
  const defaults = {
    monthlyCharge: 999,
    quarterlyCharge: 1999,
    halfYearlyCharge: 4999,
    yearlyCharge: 8999
  };
  const options = [
    { key: 'Monthly', value: settings.monthlyCharge != null ? settings.monthlyCharge : defaults.monthlyCharge },
    { key: 'Quarterly', value: settings.quarterlyCharge != null ? settings.quarterlyCharge : defaults.quarterlyCharge },
    { key: 'Half Yearly', value: settings.halfYearlyCharge != null ? settings.halfYearlyCharge : defaults.halfYearlyCharge },
    { key: 'Yearly', value: settings.yearlyCharge != null ? settings.yearlyCharge : defaults.yearlyCharge }
  ];
  // Clear any existing options except the placeholder (value="")
  const placeholder = select.querySelector('option[value=""]');
  select.innerHTML = '';
  if (placeholder) {
    select.appendChild(placeholder);
  } else {
    // create placeholder if missing
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = '-- Select Membership --';
    select.appendChild(ph);
  }
  options.forEach(item => {
    if (item.value != null) {
      const opt = document.createElement('option');
      opt.value = item.key;
      opt.dataset.price = item.value;
      opt.textContent = `${item.key} (₹${item.value})`;
      select.appendChild(opt);
    }
  });
  // Update price when selection changes
  select.addEventListener('change', () => {
    const selected = select.options[select.selectedIndex];
    document.getElementById('price').value = selected ? selected.dataset.price || '' : '';
  });
}

function initialiseForm() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const form = document.getElementById('candidateForm');
  const membershipIdInput = document.getElementById('membershipId');
  if (id) {
    // Editing existing candidate
    const candidates = getCandidates();
    const candidate = candidates.find(c => c.id === id);
    if (candidate) {
      document.getElementById('formTitle').textContent = 'Edit Candidate';
      membershipIdInput.value = candidate.membershipId;
      document.getElementById('name').value = candidate.name;
      document.getElementById('phone').value = candidate.phone;
      document.getElementById('dob').value = candidate.dob;
      document.getElementById('weight').value = candidate.weight;
      document.getElementById('height').value = candidate.height;
      // Set membership select
      const membershipSelect = document.getElementById('membership');
      membershipSelect.value = candidate.membership;
      // Set price
      document.getElementById('price').value = candidate.price;
      // Preserve document data so it can be re-saved if a new file isn't selected
      const documentInput = document.getElementById('document');
      // store existing document data/name on the input element's dataset
      if (candidate.documentData) {
        documentInput.dataset.existingDataUrl = candidate.documentData;
      }
      if (candidate.documentName) {
        documentInput.dataset.existingFileName = candidate.documentName;
      }
    }
  } else {
    // New candidate
    membershipIdInput.value = generateMembershipId();
  }
  // Attach change listener for document upload
  const documentInput = document.getElementById('document');
  documentInput.addEventListener('change', (ev) => {
    const file = ev.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        // store DataURL on input dataset for retrieval on save
        documentInput.dataset.dataUrl = e.target.result;
        documentInput.dataset.fileName = file.name;
      };
      reader.readAsDataURL(file);
    }
  });
  // Form submit handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const candidateData = {
      id: id || Date.now().toString(36),
      membershipId: membershipIdInput.value,
      name: document.getElementById('name').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      dob: document.getElementById('dob').value,
      weight: parseFloat(document.getElementById('weight').value) || 0,
      height: parseFloat(document.getElementById('height').value) || 0,
      membership: document.getElementById('membership').value,
      price: parseFloat(document.getElementById('price').value) || 0,
      // Document details will be attached later
    };
    // handle document data
    const docInput = document.getElementById('document');
    const newFileSelected = docInput.files && docInput.files[0];
    if (newFileSelected) {
      // Use the uploaded file details
      candidateData.documentName = docInput.dataset.fileName || docInput.files[0].name;
      candidateData.documentData = docInput.dataset.dataUrl || '';
    } else if (id) {
      // editing existing candidate: preserve existing document data/name if no new file selected
      const existingCandidate = getCandidateById(id);
      if (existingCandidate) {
        candidateData.documentName = existingCandidate.documentName || '';
        if (existingCandidate.documentData) {
          candidateData.documentData = existingCandidate.documentData;
        }
      }
    } else {
      candidateData.documentName = '';
    }
    let candidates = getCandidates();
    if (id) {
      // Replace existing
      candidates = candidates.map(c => c.id === id ? candidateData : c);
    } else {
      candidates.push(candidateData);
    }
    saveCandidates(candidates);
    window.location.href = 'candidates.html';
  });
}