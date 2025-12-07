const express = require('express');
const crypto = require('crypto');
const Response = require('../models/Response');

const router = express.Router();

// Verify webhook signature
const verifyWebhookSignature = (req, signature) => {
  const payload = JSON.stringify(req.body);
  const hash = crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(payload)
    .digest('base64');
  
  return hash === signature;
};

// Handle Airtable webhooks
router.post('/airtable', async (req, res) => {
  try {
    // Verify signature
    const signature = req.headers['x-airtable-content-mac'];
    if (signature && !verifyWebhookSignature(req, signature)) {
      return res.status(401).send({ error: 'Unauthorized' });
    }

    const { actionMetadata } = req.body;
    
    if (!actionMetadata) {
      return res.send({ success: true });
    }

    const { sourceId, changedTablesById } = actionMetadata;

    // Process each changed table
    for (const [tableId, tableChanges] of Object.entries(changedTablesById || {})) {
      const { changedMetadata, changedRecords } = tableChanges;

      // Handle record changes
      if (changedRecords) {
        for (const record of changedRecords) {
          const { id: recordId, current } = record;

          // Find response by airtableRecordId
          let response = await Response.findOne({ airtableRecordId: recordId });

          if (!response) {
            // Record was created in Airtable but not in our DB
            console.log(`No matching response found for Airtable record ${recordId}`);
            continue;
          }

          if (current === null) {
            // Record was deleted in Airtable
            response.deletedInAirtable = true;
            await response.save();
            console.log(`Record ${recordId} marked as deleted in DB`);
          } else {
            // Record was updated in Airtable
            response.updatedAt = new Date();
            await response.save();
            console.log(`Record ${recordId} updated at ${response.updatedAt}`);
          }
        }
      }
    }

    // Acknowledge webhook
    res.send({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send({ error: 'Webhook processing failed' });
  }
});

module.exports = router;