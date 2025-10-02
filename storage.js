/*
 * Storage helper functions for Gym Billing App.
 *
 * All application data is stored in the browser's localStorage so the
 * app can remain entirely static and deployable on platforms like
 * Vercel with no back‑end. Keys are namespaced to avoid collisions.
 */

const STORAGE_KEYS = {
  candidates: 'gymCandidates',
  invoices: 'gymInvoices',
  settings: 'gymSettings'
};

// Candidate helpers
function getCandidates() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.candidates) || '[]');
  } catch (e) {
    console.error('Error parsing candidates from storage', e);
    return [];
  }
}

function saveCandidates(list) {
  localStorage.setItem(STORAGE_KEYS.candidates, JSON.stringify(list));
}

function getCandidateById(id) {
  return getCandidates().find(c => c.id === id);
}

// Invoice helpers
function getInvoices() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.invoices) || '[]');
  } catch (e) {
    console.error('Error parsing invoices from storage', e);
    return [];
  }
}

function saveInvoices(list) {
  localStorage.setItem(STORAGE_KEYS.invoices, JSON.stringify(list));
}

// Settings helpers
function getSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || '{}');
  } catch (e) {
    console.error('Error parsing settings from storage', e);
    return {};
  }
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

// Generate new membership ID (simple incremental or random)
function generateMembershipId() {
  const prefix = 'MID';
  const timestamp = Date.now().toString(36).slice(-5);
  return `${prefix}${timestamp}`;
}

// Generate new invoice number (simple sequential)
function generateInvoiceNumber() {
  const invoices = getInvoices();
  const nextNumber = invoices.length + 1;
  return `INV${String(nextNumber).padStart(5, '0')}`;
}