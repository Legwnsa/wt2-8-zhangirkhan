# wt2-8-zhangirkhan

**Web Technologies 2 (Back End) - Assignment 1: Server-Side Programming Fundamentals with Node.js**

- Student: Temirlan Zhangirkhan, ID: 253165
- Variant: **8 - Habit Tracker**
- A1 calculator: **sleep cycles**. The user enters the wake-up time and the time to fall asleep. The server returns the bedtimes for 6, 5 and 4 sleep cycles (1 cycle = 90 min) and the hours of sleep.

The server is written with the built-in `http` module only (no Express, no dependencies).

## How to run

```bash
npm install
npm test        # runs the tests (node:test)
npm start       # http://localhost:3000
```

The port is taken from `PORT` (default 3000), for example `PORT=4000 npm start`.

## Formula and categories

`bedtime = wake-up time - cycles * 90 min - time to fall asleep` (the result can go to the previous day).


Cycles - Sleep - Category - Colour:
6 - 9h - Full rest - green
5 - 7.5h - Good - yellow
4 - 6h - Minimum - red

Input limits (the same on the form and on the server):

- `wakeTime` - required, format `HH:MM` (00:00 - 23:59)
- `fallAsleepMinutes` - whole number 0 - 120, default 15 (for the API, if the parameter is missing)

## Endpoints

Method - Path - Description - Success - Errors
GET - `/` - Form Page - 200 HTML -

GET - `/style.css` - Styles - 200 CSS -

POST - `/calculate` - Form submit (urlencoded) - 200 HTML result - 400 HTML with errors, 413 if body> 10 KB 

GET - `/api/calculate?wakeTime=07:00&fallAsleepMinutes=15` - Calculation as JSON - 200 JSON - 400 JSON `ValidationError` 

GET - `/api/history?limit=20` - History, newest first (limit 1-100) - 200 JSON array - 400 invalid limit -

DELETE - `/api/history` - Clear the history - 204 - - 

GET - `/about` - Name, ID, variant, domain - 200 HTML - - 

any - unknown path - - - - - 404 (JSON for `/api/...`) 

wrong method - known path - - - - - 405 with `Allow` header 

Example:

```
GET /api/calculate?wakeTime=07:00&fallAsleepMinutes=15
```

```json
{
  "input": { "wakeTime": "07:00", "fallAsleepMinutes": 15 },
  "result": {
    "bedtimes": [
      { "cycles": 6, "bedtime": "21:45", "sleepHours": 9, "category": "full", "label": "Full rest" },
      { "cycles": 5, "bedtime": "23:15", "sleepHours": 7.5, "category": "good", "label": "Good" },
      { "cycles": 4, "bedtime": "00:45", "sleepHours": 6, "category": "minimum", "label": "Minimum" }
    ]
  },
  "calculatedAt": "2026-09-12T10:15:00.000Z"
}
```

## Project structure

```
server.js            server, route table, logging
lib/calculator.js    pure function: input -> result
lib/validate.js      validation, returns { ok, values, errors }
lib/storage.js       data/history.json with fs/promises and a promise queue
lib/http-utils.js    sendHtml, sendJson, readBody, parseQuery
lib/views.js         HTML pages
lib/config.js        name, student ID, variant
public/              index.html (form) and style.css
tests/               calculator.test.js
data/history.json    history (created by the server if it does not exist)
```

## Screenshots

- Form: `screenshots/form.png`
- Result: `screenshots/result.png`
- 400 page: `screenshots/error-400.png`
- Postman, `/api/calculate`: `screenshots/postman.png`

## Decisions

- `calculator.js` is a pure function, so it is easy to test and I can reuse it in A2.
- Validation is in a separate module and returns all errors at once. The form and the server use the same limits.
- All routes are stored in a `Map` ("METHOD /path" -> handler), so 404 and 405 are handled in one place.
- History writes go through a promise queue, so two requests at the same time do not lose data.

# AI usage

- Tool: gemini.
- Used for: code debugging and explaining of complicated parts. Readme stylization
- What I did myself: understood the project, how it works and assembled all required parts together as described in requirements.
