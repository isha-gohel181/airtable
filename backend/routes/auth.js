const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Get OAuth URL
router.get('/oauth/url', (req, res) => {
  const clientId = process.env.AIRTABLE_CLIENT_ID;
  const redirectUri = encodeURIComponent(process.env.AIRTABLE_REDIRECT_URI);
  const scopes = encodeURIComponent('data.records:read data.records:write schema.bases:read user.identity:read webhook:manage');
  const state = Math.random().toString(36).substring(7);
  
  const authUrl = `https://airtable.com/oauth2/v1/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scopes}&state=${state}`;
  
  res.send({ authUrl, state });
});

// Airtable OAuth callback
router.post('/oauth/callback', async (req, res) => {
  const { code, state } = req.body;

  try {
    if (!code) {
      throw new Error('No authorization code provided');
    }

    // Exchange code for access token
    const tokenResponse = await axios.post('https://airtable.com/oauth2/v1/token', {
      grant_type: 'authorization_code',
      code,
      client_id: process.env.AIRTABLE_CLIENT_ID,
      client_secret: process.env.AIRTABLE_CLIENT_SECRET,
      redirect_uri: process.env.AIRTABLE_REDIRECT_URI,
    });

    const { access_token, refresh_token, expires_in } = tokenResponse.data;

    // Get user profile
    const profileResponse = await axios.get('https://api.airtable.com/v0/meta/user', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const profile = profileResponse.data;

    // Save or update user
    let user = await User.findOne({ airtableUserId: profile.id });
    if (user) {
      user.accessToken = access_token;
      user.refreshToken = refresh_token;
      user.loginTimestamp = new Date();
    } else {
      user = new User({
        airtableUserId: profile.id,
        profile: {
          name: profile.name || profile.email,
          email: profile.email,
        },
        accessToken: access_token,
        refreshToken: refresh_token,
      });
    }
    await user.save();

    // Generate JWT
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.send({ 
      token, 
      user: {
        _id: user._id,
        name: user.profile.name,
        email: user.profile.email,
        airtableUserId: user.airtableUserId
      }
    });
  } catch (error) {
    console.error('OAuth Error:', error.response?.data || error.message);
    res.status(500).send({ error: 'OAuth failed', details: error.message });
  }
});

module.exports = router;