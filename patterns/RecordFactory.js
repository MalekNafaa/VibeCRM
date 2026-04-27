// ============================================================
// CREATIONAL PATTERN: Factory Method
// ============================================================
// The Factory Method pattern defines an interface for creating
// objects but lets subclasses (or a factory function) decide
// which class to instantiate.
//
// Problem in SuiteCRM: Record creation logic is scattered and
// tightly coupled — each module creates records differently
// with duplicated validation and initialization code.
//
// Solution: A single RecordFactory centralizes record creation.
// Adding a new record type (e.g., 'Contact') only requires
// adding one more case — no existing code changes needed.
// ============================================================

const { v4: uuidv4 } = require('uuid');

// --- Base record classes ---

class Lead {
  constructor({ name, email, company, phone }) {
    this.id = uuidv4();
    this.type = 'Lead';
    this.name = name;
    this.email = email;
    this.company = company || '';
    this.phone = phone || '';
    this.status = 'New';
    this.score = null;
    this.createdAt = new Date().toISOString();
  }
}

class Opportunity {
  constructor({ name, email, company, value }) {
    this.id = uuidv4();
    this.type = 'Opportunity';
    this.name = name;
    this.email = email;
    this.company = company || '';
    this.value = value || 0;
    this.stage = 'Prospecting';
    this.score = null;
    this.createdAt = new Date().toISOString();
  }
}

// --- The Factory Method ---

class RecordFactory {
  /**
   * Factory Method: creates a CRM record based on the given type string.
   * @param {string} type - 'Lead' or 'Opportunity'
   * @param {object} data - field values for the record
   * @returns {Lead|Opportunity} the created record
   */
  static create(type, data) {
    switch (type) {
      case 'Lead':
        return new Lead(data);
      case 'Opportunity':
        return new Opportunity(data);
      default:
        throw new Error(`RecordFactory: unknown record type "${type}"`);
    }
  }
}

module.exports = { RecordFactory, Lead, Opportunity };
