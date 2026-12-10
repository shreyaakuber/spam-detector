# API contract v2

Keeps every v1 route and field. New in v2 is marked with *.

- Local base URL: `http://localhost:5000`
- Everything is JSON. Protected routes need `Authorization: Bearer <token>`.
- Errors: `{ "error": "readable message" }`
- Status codes: 200, 201 created, 400 bad input, 401 not logged in, 403 not allowed*, 404 not found, 429 too many requests*, 500 server error, 503 AI or database down*
- Tokens now expire after 7 days*

| Method | Route | Login | Body | Response |
|---|---|---|---|---|
| POST | /api/auth/register | no | name, email, password | token, user |
| POST | /api/auth/login | no | email, password | token, user |
| GET | /api/auth/me * | yes | | user |
| PUT | /api/auth/me * | yes | name | user |
| DELETE | /api/auth/me * | yes | | ok |
| POST | /api/check | yes | message | checkId, label, confidence, keywords*, flags* |
| GET | /api/history | yes | | list of checks, newest first |
| PUT | /api/history/:checkId * | yes | correct | ok |
| DELETE | /api/history/:checkId * | yes | | ok |
| POST | /api/feedback | yes | checkId, correct | ok |
| GET | /api/stats * | yes | | totals, last 7 days, top warning signs |
| GET | /api/admin/overview * | admin | | totals and results marked wrong |
| GET | /api/health | no | | ok, database, ai |

AI service (called only by the backend): `POST /predict` with `{ message }` returns `{ label, confidence, keywords*, flags* }`.

## Collections

**users**: name, email (unique), passwordHash, role (`user` or `admin`), createdAt

**checks**: user (refers to users), message, label (`spam` or `ham`), confidence (0 to 1), keywords, flags, feedback (true, false or null), createdAt. Index: `{ user: 1, createdAt: -1 }`

One user has many checks.
