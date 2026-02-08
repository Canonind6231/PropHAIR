import functions from '@google-cloud/functions-framework';
import { google } from 'googleapis';
import { GoogleAuth } from 'google-auth-library';

// ===============================================================
//  Configuration
// ===============================================================
// The Google Sheet ID and Sheet Name are passed as environment variables
const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;
const SHEET_NAME = process.env.SHEET_NAME;

const auth = new GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});
// ===============================================================


/**
 * An HTTP-triggered Cloud Function to save feedback to a Google Sheet.
 *
 * @param {any} req The Express.js request object.
 * @param {any} res The Express.js response object.
 */
const handleFeedback = async (req, res) => {
  // Set CORS headers for preflight and actual requests
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  // Check if server is configured correctly
  if (!GOOGLE_SHEET_ID || !SHEET_NAME) {
    console.error('GOOGLE_SHEET_ID or SHEET_NAME environment variables are not set.');
    res.status(500).json({ success: false, message: 'Server is not configured correctly.' });
    return;
  }

  try {
    const { rating, comment } = req.body;

    // Basic validation
    if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
      res.status(400).json({ success: false, message: 'Invalid rating. It must be a number between 1 and 5.' });
      return;
    }

    const sheets = google.sheets({ version: 'v4', auth });
    const timestamp = new Date().toISOString();

    const values = [[timestamp, rating, comment || '']];

    await sheets.spreadsheets.values.append({
      spreadsheetId: GOOGLE_SHEET_ID,
      range: SHEET_NAME, // Appends to the first empty row of the specified sheet
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: values,
      },
    });

    res.status(200).json({ success: true, message: 'Feedback saved successfully.' });

  } catch (error) {
    console.error('Error saving feedback to Google Sheets:', error);
    res.status(500).json({ success: false, message: 'Failed to save feedback.' });
  }
};

functions.http('handleFeedback', handleFeedback);