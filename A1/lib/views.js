const fs = require('node:fs/promises');
const path = require('node:path');
const { STUDENT_NAME, STUDENT_ID, VARIANT, DOMAIN } = require('./config');
const { DEFAULT_FALL_ASLEEP } = require('./validate');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function footer() {
  return `${esc(STUDENT_NAME)} &middot; ID ${esc(STUDENT_ID)}`;
}

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main class="container">
${body}
  </main>
  <footer>${footer()}</footer>
</body>
</html>`;
}

async function renderForm(values = {}, errors = {}) {
  const template = await fs.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf-8');
  const messages = Object.values(errors);
  const summary = messages.length
    ? `<div class="error-box"><strong>Please fix the errors:</strong></div>`
    : '';
  const fieldError = (name) => (errors[name] ? `<p class="error">${esc(errors[name])}</p>` : '');

  return template
    .replace('{{errorSummary}}', summary)
    .replace('{{wakeTime}}', esc(values.wakeTime ?? ''))
    .replace('{{fallAsleepMinutes}}', esc(values.fallAsleepMinutes ?? DEFAULT_FALL_ASLEEP))
    .replace('{{wakeTimeError}}', fieldError('wakeTime'))
    .replace('{{fallAsleepMinutesError}}', fieldError('fallAsleepMinutes'))
    .replace('{{footer}}', footer());
}

function renderResult(entry, recent) {
  const rows = entry.result.bedtimes
    .map(
      (b) => `      <tr>
        <td>${b.cycles}</td>
        <td><strong>${esc(b.bedtime)}</strong></td>
        <td>${b.sleepHours} h</td>
        <td><span class="badge ${esc(b.category)}">${esc(b.label)}</span></td>
      </tr>`
    )
    .join('\n');

  const recentItems = recent.length
    ? recent
        .map(
          (r) =>
            `      <li>Wake-up ${esc(r.input.wakeTime)}, fall asleep ${esc(r.input.fallAsleepMinutes)} min &rarr; ` +
            r.result.bedtimes.map((b) => esc(b.bedtime)).join(' / ') +
            `</li>`
        )
        .join('\n')
    : '      <li>No calculations yet</li>';

  const body = `    <h1>Result</h1>
    <p>Wake-up time: <strong>${esc(entry.input.wakeTime)}</strong><br>
       Time to fall asleep: <strong>${esc(entry.input.fallAsleepMinutes)} min</strong></p>

    <table>
      <thead>
        <tr><th>Cycles</th><th>Go to bed at</th><th>Sleep</th><th>Category</th></tr>
      </thead>
      <tbody>
${rows}
      </tbody>
    </table>

    <p><a href="/">Calculate again</a></p>

    <h2>Last 10 calculations</h2>
    <ul>
${recentItems}
    </ul>
    <p><a href="/api/history?limit=10">Open the last 10 as JSON</a></p>`;

  return page('Result', body);
}

function renderAbout() {
  const body = `    <h1>About</h1>
    <p>Name: ${esc(STUDENT_NAME)}</p>
    <p>Student ID: ${esc(STUDENT_ID)}</p>
    <p>Variant: ${VARIANT}</p>
    <p>Domain: ${esc(DOMAIN)}</p>
    <p><a href="/">Back to the form</a></p>`;
  return page('About', body);
}

function renderError(status, title, message) {
  const body = `    <h1>${status} ${esc(title)}</h1>
    <p>${esc(message)}</p>
    <p><a href="/">Back to the form</a></p>`;
  return page(`${status} ${title}`, body);
}

module.exports = { renderForm, renderResult, renderAbout, renderError };
