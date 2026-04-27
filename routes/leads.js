const express = require('express');
const router = express.Router();
const { LeadManagementFacade } = require('../patterns/LeadManagementFacade');
const { ScoreCalculator, strategies } = require('../patterns/LeadScoringStrategy');

// GET /api/leads — list all leads
router.get('/', (req, res) => {
  try {
    const leads = LeadManagementFacade.getAllLeads();
    res.json(leads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/leads — create a new lead (uses Facade + Factory)
router.post('/', (req, res) => {
  try {
    const lead = LeadManagementFacade.createLead(req.body);
    res.status(201).json(lead);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/leads/:id — delete a lead
router.delete('/:id', (req, res) => {
  try {
    const result = LeadManagementFacade.deleteLead(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// GET /api/leads/:id/status — check lead status (Facade)
router.get('/:id/status', (req, res) => {
  try {
    const status = LeadManagementFacade.checkStatus(req.params.id);
    res.json(status);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// POST /api/leads/:id/score — calculate score using Strategy pattern
router.post('/:id/score', (req, res) => {
  try {
    const { strategy: strategyName } = req.body; // 'FastTrack' or 'Standard'
    const selectedStrategy = strategies[strategyName];
    if (!selectedStrategy) {
      return res.status(400).json({
        error: `Unknown strategy "${strategyName}". Choose: ${Object.keys(strategies).join(', ')}`,
      });
    }

    const lead = LeadManagementFacade.getLeadById(req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found.' });

    // Use the Strategy pattern to calculate the score
    const calculator = new ScoreCalculator(selectedStrategy);
    const score = calculator.execute(lead);

    // Persist the score
    const updated = LeadManagementFacade.updateLead(req.params.id, {
      score,
      scoringStrategy: selectedStrategy.name,
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
