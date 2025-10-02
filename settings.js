/*
 * Settings page logic. Allows gym owner to configure gym details,
 * upload logo and specify charge slabs. Settings are persisted to
 * localStorage and used across the application.
 */

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  document.getElementById('gstEnabled').addEventListener('change', toggleGstNumberInput);
  document.getElementById('logoInput').addEventListener('change', handleLogoUpload);
  document.getElementById('settingsForm').addEventListener('submit', saveSettingsForm);
});

function loadSettings() {
  const settings = getSettings();
  // Prefill fields
  document.getElementById('gymNameInput').value = settings.gymName || 'The Gold Gym';
  document.getElementById('phoneInput').value = settings.phone || '';
  document.getElementById('addressInput').value = settings.address || '';
  document.getElementById('gstEnabled').checked = settings.gstEnabled || false;
  document.getElementById('gstNumber').value = settings.gstNumber || '';
  document.getElementById('monthlyCharge').value = settings.monthlyCharge || 999;
  document.getElementById('quarterlyCharge').value = settings.quarterlyCharge || 1999;
  document.getElementById('halfYearlyCharge').value = settings.halfYearlyCharge || 4999;
  document.getElementById('yearlyCharge').value = settings.yearlyCharge || 8999;
  if (settings.gstEnabled) {
    document.getElementById('gstNumberGroup').style.display = 'block';
  }
  if (settings.logoDataUrl) {
    const logoPreview = document.getElementById('logoPreview');
    const img = document.createElement('img');
    img.src = settings.logoDataUrl;
    img.alt = 'Logo Preview';
    img.style.maxHeight = '60px';
    logoPreview.appendChild(img);
  }
  // Update header gym name
  const gymNameElem = document.getElementById('gymName');
  if (settings.gymName) {
    gymNameElem.textContent = settings.gymName + ' – Settings';
  }
}

function toggleGstNumberInput() {
  const gstGroup = document.getElementById('gstNumberGroup');
  gstGroup.style.display = this.checked ? 'block' : 'none';
}

function handleLogoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const preview = document.getElementById('logoPreview');
    preview.innerHTML = '';
    const img = document.createElement('img');
    img.src = e.target.result;
    img.alt = 'Logo Preview';
    img.style.maxHeight = '60px';
    preview.appendChild(img);
    // store data URL temporarily on input element for saving later
    event.target.dataset.dataUrl = e.target.result;
  };
  reader.readAsDataURL(file);
}

function saveSettingsForm(e) {
  e.preventDefault();
  const settings = getSettings();
  settings.gymName = document.getElementById('gymNameInput').value.trim();
  settings.phone = document.getElementById('phoneInput').value.trim();
  settings.address = document.getElementById('addressInput').value.trim();
  settings.gstEnabled = document.getElementById('gstEnabled').checked;
  settings.gstNumber = document.getElementById('gstNumber').value.trim();
  settings.monthlyCharge = parseFloat(document.getElementById('monthlyCharge').value) || 0;
  settings.quarterlyCharge = parseFloat(document.getElementById('quarterlyCharge').value) || 0;
  settings.halfYearlyCharge = parseFloat(document.getElementById('halfYearlyCharge').value) || 0;
  settings.yearlyCharge = parseFloat(document.getElementById('yearlyCharge').value) || 0;
  // Set default GST rate to 18% if enabled
  if (settings.gstEnabled) {
    settings.gstRate = settings.gstRate || 18;
  }
  // Save logo DataURL from file input if provided
  const logoInput = document.getElementById('logoInput');
  if (logoInput.dataset.dataUrl) {
    settings.logoDataUrl = logoInput.dataset.dataUrl;
  }
  saveSettings(settings);
  alert('Settings saved successfully');
  // Reload page to update header and other fields
  window.location.reload();
}