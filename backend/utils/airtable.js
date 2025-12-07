const axios = require('axios');

const AIRTABLE_API_URL = 'https://api.airtable.com/v0';

class AirtableAPI {
  constructor(accessToken) {
    this.accessToken = accessToken;
  }

  async getBases() {
    const response = await axios.get(`${AIRTABLE_API_URL}/meta/bases`, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    return response.data.bases;
  }

  async getTables(baseId) {
    const response = await axios.get(`${AIRTABLE_API_URL}/meta/bases/${baseId}/tables`, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    return response.data.tables;
  }

  async getFields(baseId, tableId) {
    const tables = await this.getTables(baseId);
    const table = tables.find(t => t.id === tableId);
    return table ? table.fields : [];
  }

  async createRecord(baseId, tableId, fields) {
    const response = await axios.post(`${AIRTABLE_API_URL}/${baseId}/${tableId}`, {
      fields,
    }, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    return response.data;
  }

  async updateRecord(baseId, tableId, recordId, fields) {
    const response = await axios.patch(`${AIRTABLE_API_URL}/${baseId}/${tableId}/${recordId}`, {
      fields,
    }, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    return response.data;
  }

  async deleteRecord(baseId, tableId, recordId) {
    const response = await axios.delete(`${AIRTABLE_API_URL}/${baseId}/${tableId}/${recordId}`, {
      headers: { Authorization: `Bearer ${this.accessToken}` },
    });
    return response.data;
  }
}

module.exports = AirtableAPI;