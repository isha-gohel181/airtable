# Airtable Form Builder Backend

This is the backend for the Airtable-connected dynamic form builder application.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a `.env` file based on `.env.example` and fill in your values.

3. Start the server:
   ```
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/oauth/callback` - Handle Airtable OAuth callback

### Forms
- `GET /api/forms/bases` - Get user's Airtable bases
- `GET /api/forms/bases/:baseId/tables` - Get tables for a base
- `GET /api/forms/bases/:baseId/tables/:tableId/fields` - Get fields for a table
- `POST /api/forms` - Create a new form
- `GET /api/forms` - Get user's forms
- `GET /api/forms/:id` - Get form by ID

### Responses
- `POST /api/responses/:formId` - Submit a response
- `GET /api/responses/:formId/responses` - Get responses for a form

### Webhooks
- `POST /api/webhooks/airtable` - Handle Airtable webhooks

## Data Models

### User
- airtableUserId: String
- profile: { name, email }
- accessToken: String
- refreshToken: String
- loginTimestamp: Date

### Form
- owner: ObjectId (User)
- airtableBaseId: String
- airtableTableId: String
- questions: Array of question objects
- createdAt: Date

### Response
- formId: ObjectId (Form)
- airtableRecordId: String
- answers: Mixed
- createdAt: Date
- updatedAt: Date
- deletedInAirtable: Boolean

## Conditional Logic

The `shouldShowQuestion` function evaluates conditional rules for form questions.

Rules structure:
```javascript
{
  logic: "AND" | "OR",
  conditions: [
    {
      questionKey: String,
      operator: "equals" | "notEquals" | "contains",
      value: Any
    }
  ]
}
```

## Webhook Configuration

Set up Airtable webhooks to point to `/api/webhooks/airtable` with the webhook secret.