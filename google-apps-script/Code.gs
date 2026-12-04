/**
 * Quote form -> Google Sheet
 *
 * Paste this into Extensions > Apps Script of the Google Sheet that should
 * collect quote requests, then deploy it as a web app (steps in README.md).
 * Each form submission adds one row to the "Quote requests" tab.
 */

const SHEET_NAME = 'Quote requests';
const SEND_EMAIL_ALERT = true; // emails the Sheet owner on each new request; set false to turn off

const FIELDS = [
  ['name', 'Name'],
  ['business', 'Business'],
  ['trade', 'Trade'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['current_website', 'Current website'],
  ['message', 'Message']
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.botcheck) return json_({ result: 'success' }); // honeypot ticked: quietly ignore bots
    if (!p.name || !p.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email)) {
      return json_({ result: 'error', error: 'Missing name or valid email' });
    }

    const sheet = getSheet_();
    const values = FIELDS.map(([key]) => clean_(p[key]));
    sheet.appendRow([new Date()].concat(values));

    if (SEND_EMAIL_ALERT) {
      try {
        const lines = FIELDS.map(([key, label], i) => label + ': ' + values[i]);
        MailApp.sendEmail({
          to: Session.getEffectiveUser().getEmail(),
          replyTo: p.email,
          subject: 'New website quote request: ' + (values[1] || values[0]),
          body: lines.join('\n') + '\n\nAll requests: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
        });
      } catch (mailErr) {
        console.error(mailErr); // the row is saved even if the alert email fails
      }
    }
    return json_({ result: 'success' });
  } catch (err) {
    console.error(err);
    return json_({ result: 'error', error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the web app URL in a browser shows this, so you can check it is live.
function doGet() {
  return json_({ result: 'ok', message: 'Quote form endpoint is running.' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    const headers = ['Submitted'].concat(FIELDS.map(([, label]) => label));
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Trim, cap length, and stop values like "=SUM(...)" from running as formulas.
function clean_(v) {
  const s = String(v == null ? '' : v).trim().slice(0, 5000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
