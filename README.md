# Spam Detector

An AI-based SMS spam detection system. Paste a message and see whether it is spam, how sure the AI is, and which words gave it away.

**SDG 16** (Peace, Justice and Strong Institutions): protecting people from scams. **SDG 9** (Industry, Innovation and Infrastructure): applying AI to a real problem.

| Member | USN | Part |
|---|---|---|
| Shreya K | 1WA25CS248 | Backend |
| Shreya Yadav | 1WA25CS249 | AI integration |
| Sushmitha Babu Prasad | 1WA25CS273 | Database |
| Tanisha Varshini | 1WA25CS280 | Frontend |

## How it fits together

```
React website  ->  Express API  ->  Flask AI service
   client/           server/          ai-service/
                        |
                  MongoDB Atlas
```

## Run it on your laptop

You need Node.js 22 or newer, Python 3.10 or newer, and the Atlas connection string. Use three terminals and keep all three open.

**1. AI service**
```
cd ai-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
On Mac use `source venv/bin/activate`.

**2. Server**
```
cd server
npm install
copy .env.example .env
```
Open `server/.env`, fill in `MONGODB_URI` and `JWT_SECRET`, then:
```
npm start
```
You want to see `MongoDB connected`.

**3. Website**
```
cd client
npm install
npm run dev
```
Open http://localhost:5173

Extras, run inside `server`:

| Command | What it does |
|---|---|
| `npm run seed` | adds a demo account: demo@example.com / Test@1234 |
| `npm run make-admin -- you@example.com` | makes a registered user an admin |
| `npm test` | runs 16 API tests (AI service and server must be running) |

In `ai-service`: `python -m unittest -v` runs 6 tests.

## The AI model

TF-IDF and Logistic Regression, trained on the SMS Spam Collection (UCI) plus Indian-style messages written by the team.

| Tested on | Our first model (Naive Bayes) | Final model |
|---|---|---|
| UCI messages (1,034): spam caught | 62% | 94% |
| UCI messages: accuracy | 95.2% | 98.7% |
| Indian-style messages (30): spam caught | 13% | 93% |

None of these messages were used for training. The Indian test is small and the team wrote it, so treat that row as a rough guide.

To retrain: `pip install -r requirements-train.txt`, then `python train.py`.

More: [API contract](docs/API.md), [Deployment](docs/DEPLOY.md)
