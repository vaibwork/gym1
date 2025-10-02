/*
 * Billing page logic. Populates candidate dropdown, renders invoice
 * preview and handles saving and printing of invoices. Relies on
 * settings for GST configuration and pricing.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Set gym name in header
  const settings = getSettings();
  const gymNameElem = document.getElementById('gymName');
  if (settings.gymName) {
    gymNameElem.textContent = settings.gymName + ' – Billing';
  }
  loadCandidates();
  const urlParams = new URLSearchParams(window.location.search);
  const candidateIdParam = urlParams.get('candidateId');
  const candidateSelect = document.getElementById('candidateSelect');
  candidateSelect.addEventListener('change', handleCandidateChange);
  if (candidateIdParam) {
    candidateSelect.value = candidateIdParam;
    populateInvoice(candidateIdParam);
  }
  document.getElementById('saveInvoiceBtn').addEventListener('click', saveInvoice);
  document.getElementById('printBtn').addEventListener('click', () => window.print());
  // Download invoice as an HTML file
  const downloadBtn = document.getElementById('downloadInvoiceBtn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', downloadInvoice);
  }
  // Share invoice via WhatsApp
  const whatsappBtn = document.getElementById('whatsappShareBtn');
  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', shareViaWhatsApp);
  }
});

function loadCandidates() {
  const candidates = getCandidates();
  const select = document.getElementById('candidateSelect');
  candidates.forEach(c => {
    const option = document.createElement('option');
    option.value = c.id;
    option.textContent = `${c.name} (${c.membershipId})`;
    select.appendChild(option);
  });
}

function handleCandidateChange() {
  const candidateId = this.value;
  if (candidateId) {
    populateInvoice(candidateId);
  } else {
    document.getElementById('invoiceContainer').style.display = 'none';
  }
}

function populateInvoice(candidateId) {
  const candidate = getCandidateById(candidateId);
  if (!candidate) return;
  const settings = getSettings();
  // Invoice header
  document.getElementById('invoiceNumber').textContent = generateInvoiceNumber();
  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  document.getElementById('invoiceDate').textContent = formattedDate;
  // Gym info
  const gymInfo = document.getElementById('gymInfo');
  gymInfo.innerHTML = '';
  if (settings.logoDataUrl) {
    const img = document.createElement('img');
    img.src = settings.logoDataUrl;
    img.alt = 'Logo';
    img.style.maxHeight = '50px';
    gymInfo.appendChild(img);
  }
  const infoList = document.createElement('div');
  infoList.innerHTML = `
    <p><strong>${settings.gymName || ''}</strong></p>
    <p>${settings.address || ''}</p>
    <p>${settings.phone || ''}</p>
  `;
  gymInfo.appendChild(infoList);
  // Candidate info
  document.getElementById('invCandidateName').textContent = candidate.name;
  document.getElementById('invCandidatePhone').textContent = candidate.phone;
  document.getElementById('invMembershipId').textContent = candidate.membershipId;
  // Item table
  const itemsBody = document.getElementById('invoiceItems');
  itemsBody.innerHTML = '';
  const row = document.createElement('tr');
  const description = `Gym Membership – ${candidate.membership}`;
  const qty = 1;
  const rate = candidate.price;
  const amount = qty * rate;
  row.innerHTML = `
    <td>${description}</td>
    <td>${qty}</td>
    <td>₹${rate.toFixed(2)}</td>
    <td>₹${amount.toFixed(2)}</td>
  `;
  itemsBody.appendChild(row);
  // Subtotal
  const subtotal = amount;
  document.getElementById('subtotalAmount').textContent = `₹${subtotal.toFixed(2)}`;
  // GST
  const gstRow = document.getElementById('gstRow');
  let gstRate = 0;
  let gstAmount = 0;
  if (settings.gstEnabled) {
    gstRate = settings.gstRate || 18; // default 18%
    gstAmount = subtotal * (gstRate / 100);
    document.getElementById('gstRate').textContent = gstRate;
    document.getElementById('gstAmount').textContent = `₹${gstAmount.toFixed(2)}`;
    gstRow.style.display = '';
  } else {
    gstRow.style.display = 'none';
  }
  // Total
  const total = subtotal + gstAmount;
  document.getElementById('totalAmount').textContent = `₹${total.toFixed(2)}`;
  // Show invoice container
  document.getElementById('invoiceContainer').style.display = 'block';
  // Store candidateId on container for later use in sharing
  document.getElementById('invoiceContainer').dataset.currentCandidateId = candidateId;
  document.getElementById('invoiceContainer').dataset.currentInvoiceNumber = document.getElementById('invoiceNumber').textContent;
}

function saveInvoice() {
  const candidateId = document.getElementById('candidateSelect').value;
  const candidate = getCandidateById(candidateId);
  if (!candidate) return;
  const invoiceNumber = document.getElementById('invoiceNumber').textContent;
  const date = document.getElementById('invoiceDate').textContent;
  const subtotalText = document.getElementById('subtotalAmount').textContent.replace(/₹/g, '');
  const gstRow = document.getElementById('gstRow');
  let gstRate = 0;
  let gstAmount = 0;
  if (gstRow.style.display !== 'none') {
    gstRate = parseFloat(document.getElementById('gstRate').textContent);
    gstAmount = parseFloat(document.getElementById('gstAmount').textContent.replace(/₹/g, ''));
  }
  const totalText = document.getElementById('totalAmount').textContent.replace(/₹/g, '');
  const invoice = {
    invoiceNumber,
    date,
    candidateId,
    subtotal: parseFloat(subtotalText),
    gstRate: gstRate,
    gstAmount: gstAmount,
    total: parseFloat(totalText)
  };
  const invoices = getInvoices();
  invoices.push(invoice);
  saveInvoices(invoices);
  alert('Invoice saved successfully');
  // update invoice number for next invoice
  document.getElementById('invoiceNumber').textContent = generateInvoiceNumber();
}

// Download invoice as an HTML file. This creates a standalone HTML document containing the
// invoice box and triggers a download. The downloaded file can be opened or printed to PDF.
function downloadInvoice() {
  // Get invoice HTML
  const invoiceBox = document.getElementById('invoiceBox');
  const invoiceNumber = document.getElementById('invoiceNumber').textContent || 'invoice';
  if (!invoiceBox) return;
  const htmlContent = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${invoiceNumber}</title>` +
    `<style>` + document.querySelector('style').innerHTML + `</style>` +
    `</head><body>` + invoiceBox.outerHTML + `</body></html>`;
  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${invoiceNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Share invoice details via WhatsApp. Constructs a message containing key details and opens
// the WhatsApp web/send intent in a new tab. Note: This requires an internet connection and
// will open an external site; on mobile this will launch WhatsApp if installed.
function shareViaWhatsApp() {
  const container = document.getElementById('invoiceContainer');
  const candidateId = container.dataset.currentCandidateId;
  const invoiceNumber = container.dataset.currentInvoiceNumber;
  const candidate = getCandidateById(candidateId);
  const totalText = document.getElementById('totalAmount').textContent || '';
  const settings = getSettings();
  const gymName = settings.gymName || '';
  let message = `${gymName} Invoice\n`;
  message += `Invoice #: ${invoiceNumber}\n`;
  message += `Date: ${document.getElementById('invoiceDate').textContent}\n`;
  message += `Name: ${candidate ? candidate.name : ''}\n`;
  message += `Membership: ${candidate ? candidate.membership : ''}\n`;
  message += `Total Amount: ${totalText}`;
  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}