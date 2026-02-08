/**
 * =================================================================================
 *  Google Apps Script for AI Hair Stylist Feedback
 * =================================================================================
 *
 *  This script handles POST requests to save feedback data into a Google Sheet.
 *
 *  Setup Instructions:
 *  1. Open your Google Sheet.
 *  2. Go to Extensions > Apps Script.
 *  3. Name the project (e.g., "Feedback Handler").
 *  4. Paste this entire code into the `Code.gs` file, replacing any existing content.
 *  5. Click the "Save project" icon.
 *  6. Click "Deploy" > "New deployment".
 *  7. From the "Select type" gear icon, choose "Web app".
 *  8. In the dialog:
 *     - Description: "AI Hair Stylist Feedback API"
 *     - Execute as: "Me" (your Google account)
 *     - Who has access: "Anyone"
 *  9. Click "Deploy".
 *  10. Authorize the script by following the prompts (you might see a "Google hasn't verified this app" warning, click "Advanced" and "Go to ... (unsafe)").
 *  11. Copy the "Web app URL" and paste it into the `APPS_SCRIPT_WEB_APP_URL` variable in `services/feedbackService.ts`.
 *
 * =================================================================================
 */

var SHEET_NAME = "Sheet1"; // Change this if your feedback sheet tab has a different name.

/**
 * Handles HTTP POST requests. This is the entry point for our web app.
 * @param {Object} e - The event parameter containing request data.
 * @return {ContentService.TextOutput} - The response to send back.
 */
function doPost(e) {
  try {
    // Parse the incoming JSON data from the request body.
    var data = JSON.parse(e.postData.contents);
    var rating = data.rating;
    var comment = data.comment;

    // Basic validation
    if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
      return createJsonResponse({ success: false, message: 'Invalid rating provided.' }, 400);
    }

    // Get the active spreadsheet and the specific sheet by name.
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) {
        // If the sheet doesn't exist, create it with headers.
        sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet(SHEET_NAME);
        sheet.appendRow(["Timestamp", "Rating", "Comment"]);
    }

    // Append the new feedback data.
    var timestamp = new Date();
    sheet.appendRow([timestamp, rating, comment || ""]);

    return createJsonResponse({ success: true, message: 'Feedback recorded successfully.' });

  } catch (error) {
    // Log the error for debugging.
    Logger.log(error.toString());
    return createJsonResponse({ success: false, message: 'An internal server error occurred.' }, 500);
  }
}

/**
 * Helper function to create a JSON response.
 * @param {Object} data - The JSON payload.
 * @param {number} [statusCode=200] - The HTTP status code (for logging/debugging, not directly set in response).
 * @return {ContentService.TextOutput} The JSON response object.
 */
function createJsonResponse(data, statusCode) {
  var response = ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
  return response;
}
