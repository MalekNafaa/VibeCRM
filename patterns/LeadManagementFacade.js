// ============================================================
// STRUCTURAL PATTERN: Facade
// ============================================================
// The Facade pattern provides a simplified, unified interface
// to a complex subsystem of classes and operations.
//
// Problem in SuiteCRM: Creating a lead requires multiple
// scattered steps — instantiation, validation, persistence,
// and audit logging — spread across different modules,
// making the code fragile and hard to follow.
//
// Solution: LeadManagementFacade wraps all those steps into
// simple, high-level methods (createLead, deleteLead, etc.).
// The caller never touches the subsystem directly.
// ============================================================

const fs = require('fs');
const path = require('path');
const { RecordFactory } = require('./RecordFactory');

const DATA_FILE = path.join(__dirname, '..', 'data', 'leads.json');

// --- Helper: simple logger (sub-system 1) ---
function logAction(action, details) {
  const timestamp = new Date().toISOString();
  console.log(`[LOG ${timestamp}] ${action}:`, details);
}

// --- Helper: persistence layer (sub-system 2) ---
function readLeads() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeLeads(leads) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(leads, null, 2), 'utf-8');
}

// --- Helper: basic validation (sub-system 3) ---
function validateLeadData(data) {
  if (!data.name || data.name.trim().length === 0) {
    throw new Error('Lead name is required.');
  }
  if (!data.email || !data.email.includes('@')) {
    throw new Error('A valid email is required.');
  }
}

// --- The Facade ---

class LeadManagementFacade {
  /**
   * Creates a lead in one call:
   * 1. Validates input     (sub-system 3)
   * 2. Uses Factory Method (sub-system / pattern)
   * 3. Persists to JSON    (sub-system 2)
   * 4. Logs the action     (sub-system 1)
   * @returns {object} the newly created lead
   */
  static createLead(data) {
    // Step 1 – validate
    validateLeadData(data);

    // Step 2 – create via Factory Method
    const lead = RecordFactory.create('Lead', data);

    // Step 3 – persist
    const leads = readLeads();
    leads.push(lead);
    writeLeads(leads);

    // Step 4 – log
    logAction('CREATE_LEAD', { id: lead.id, name: lead.name });

    return lead;
  }

  /** Retrieve all leads */
  static getAllLeads() {
    return readLeads();
  }

  /** Get a single lead by ID */
  static getLeadById(id) {
    const leads = readLeads();
    return leads.find((l) => l.id === id) || null;
  }

  /** Update a lead (partial update) */
  static updateLead(id, updates) {
    const leads = readLeads();
    const idx = leads.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Lead not found.');

    Object.assign(leads[idx], updates);
    writeLeads(leads);
    logAction('UPDATE_LEAD', { id, updates });
    return leads[idx];
  }

  /** Delete a lead by ID */
  static deleteLead(id) {
    let leads = readLeads();
    const original = leads.length;
    leads = leads.filter((l) => l.id !== id);
    if (leads.length === original) throw new Error('Lead not found.');

    writeLeads(leads);
    logAction('DELETE_LEAD', { id });
    return { deleted: true };
  }

  /** Check the status of a lead */
  static checkStatus(id) {
    const lead = LeadManagementFacade.getLeadById(id);
    if (!lead) throw new Error('Lead not found.');
    logAction('CHECK_STATUS', { id, status: lead.status });
    return { id: lead.id, status: lead.status, score: lead.score };
  }
}

module.exports = { LeadManagementFacade };
