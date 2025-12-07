const express = require('express');
const Form = require('../models/Form');
const auth = require('../middleware/auth');
const AirtableAPI = require('../utils/airtable');

const router = express.Router();

// Get bases
router.get('/bases', auth, async (req, res) => {
  try {
    const airtable = new AirtableAPI(req.user.accessToken);
    const bases = await airtable.getBases();
    res.send(bases);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Get tables for a base
router.get('/bases/:baseId/tables', auth, async (req, res) => {
  try {
    const airtable = new AirtableAPI(req.user.accessToken);
    const tables = await airtable.getTables(req.params.baseId);
    res.send(tables);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Get fields for a table
router.get('/bases/:baseId/tables/:tableId/fields', auth, async (req, res) => {
  try {
    const airtable = new AirtableAPI(req.user.accessToken);
    const fields = await airtable.getFields(req.params.baseId, req.params.tableId);
    // Filter supported field types
    const supportedTypes = ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelects', 'attachment'];
    const filteredFields = fields.filter(field => supportedTypes.includes(field.type));
    res.send(filteredFields);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Create form
router.post('/', auth, async (req, res) => {
  try {
    const form = new Form({
      ...req.body,
      owner: req.user._id,
    });
    await form.save();
    res.status(201).send(form);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

// Get user's forms
router.get('/', auth, async (req, res) => {
  try {
    const forms = await Form.find({ owner: req.user._id });
    res.send(forms);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Get form by ID
router.get('/:id', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).send({ error: 'Form not found' });
    res.send(form);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

module.exports = router;