const express = require('express');
const Response = require('../models/Response');
const Form = require('../models/Form');
const auth = require('../middleware/auth');
const AirtableAPI = require('../utils/airtable');
const { shouldShowQuestion } = require('../utils/conditionalLogic');

const router = express.Router();

// Submit response
router.post('/:formId', async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form) return res.status(404).send({ error: 'Form not found' });

    const answers = req.body.answers;

    // Validate required fields and conditional logic
    for (const question of form.questions) {
      if (shouldShowQuestion(question.conditionalRules, answers)) {
        if (question.required && (!answers[question.questionKey] || answers[question.questionKey] === '')) {
          return res.status(400).send({ error: `Required field ${question.label} is missing` });
        }
        // Additional validation for select fields can be added here
      }
    }

    // Create record in Airtable
    const owner = await require('../models/User').findById(form.owner);
    const airtable = new AirtableAPI(owner.accessToken);
    const fields = {};
    for (const question of form.questions) {
      if (answers[question.questionKey] !== undefined) {
        fields[question.fieldId] = answers[question.questionKey];
      }
    }
    const record = await airtable.createRecord(form.airtableBaseId, form.airtableTableId, fields);

    // Save response in DB
    const response = new Response({
      formId: form._id,
      airtableRecordId: record.id,
      answers,
    });
    await response.save();

    res.status(201).send(response);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Get responses for a form
router.get('/:formId/responses', auth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.formId);
    if (!form || form.owner.toString() !== req.user._id.toString()) {
      return res.status(404).send({ error: 'Form not found' });
    }

    const responses = await Response.find({ formId: req.params.formId, deletedInAirtable: false });
    res.send(responses);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

module.exports = router;