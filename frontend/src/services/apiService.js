const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = (token) => ({
  'Content-Type': 'application/json',
  ...(token && { 'Authorization': `Bearer ${token}` }),
});

export const apiService = {
  // Auth endpoints
  getOAuthUrl: async () => {
    const response = await fetch(`${API_URL}/auth/oauth/url`);
    return response.json();
  },

  oauthCallback: async (code, state) => {
    const response = await fetch(`${API_URL}/auth/oauth/callback`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ code, state }),
    });
    return response.json();
  },

  // Forms endpoints
  getForms: async (token) => {
    const response = await fetch(`${API_URL}/forms`, {
      headers: getHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch forms');
    return response.json();
  },

  getFormById: async (id) => {
    const response = await fetch(`${API_URL}/forms/${id}`);
    if (!response.ok) throw new Error('Form not found');
    return response.json();
  },

  createForm: async (formData, token) => {
    const response = await fetch(`${API_URL}/forms`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(formData),
    });
    if (!response.ok) throw new Error('Failed to create form');
    return response.json();
  },

  updateForm: async (id, formData, token) => {
    const response = await fetch(`${API_URL}/forms/${id}`, {
      method: 'PATCH',
      headers: getHeaders(token),
      body: JSON.stringify(formData),
    });
    if (!response.ok) throw new Error('Failed to update form');
    return response.json();
  },

  deleteForm: async (id, token) => {
    const response = await fetch(`${API_URL}/forms/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to delete form');
    return response.json();
  },

  // Bases and tables endpoints
  getBases: async (token) => {
    const response = await fetch(`${API_URL}/forms/bases`, {
      headers: getHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch bases');
    return response.json();
  },

  getTablesForBase: async (baseId, token) => {
    const response = await fetch(`${API_URL}/forms/bases/${baseId}/tables`, {
      headers: getHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch tables');
    return response.json();
  },

  getFieldsForTable: async (baseId, tableId, token) => {
    const response = await fetch(`${API_URL}/forms/bases/${baseId}/tables/${tableId}/fields`, {
      headers: getHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch fields');
    return response.json();
  },

  // Responses endpoints
  getResponses: async (formId, token) => {
    const response = await fetch(`${API_URL}/responses?formId=${formId}`, {
      headers: getHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to fetch responses');
    return response.json();
  },

  submitFormResponse: async (formId, answers) => {
    const response = await fetch(`${API_URL}/responses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ formId, answers }),
    });
    if (!response.ok) throw new Error('Failed to submit response');
    return response.json();
  },

  deleteResponse: async (responseId, token) => {
    const response = await fetch(`${API_URL}/responses/${responseId}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!response.ok) throw new Error('Failed to delete response');
    return response.json();
  },
};
