# Putting the app online (Module 6)

Three Vercel projects from this one GitHub repository, plus MongoDB Atlas.

| Order | Vercel project | Root Directory | Framework |
|---|---|---|---|
| 1 | spam-detector-ai | `ai-service` | Flask |
| 2 | spam-detector-api | `server` | Express |
| 3 | spam-detector (the link for faculty) | `client` | Vite |

## Before you start
- The latest code is on the `main` branch on GitHub.
- The Vercel account is signed in with a GitHub account that can see the repository. Simplest is the owner's account.
- Atlas > Network Access has `0.0.0.0/0`. Vercel's addresses keep changing, so one fixed IP would not work.
- You have the Atlas connection string with the real password in it.

## 1. AI service
1. vercel.com > Add New > Project > Import `spam-detector`
2. Project name `spam-detector-ai`, Root Directory `ai-service`
3. No environment variables. Deploy.
4. Open its URL. You should see `{"ok":true,"service":"Spam Detector AI"}`. Copy the URL.

## 2. API
1. Add New > Project > import the same repository
2. Project name `spam-detector-api`, Root Directory `server`
3. Environment variables:

| Name | Value |
|---|---|
| MONGODB_URI | the Atlas string, `mongodb+srv://...` |
| DB_NAME | spamdetector |
| JWT_SECRET | any long random text |
| AI_SERVICE_URL | the URL from step 1, no slash at the end |
| CLIENT_URL | leave this out for now |

4. Deploy, then open `<your API URL>/api/health`. You want `{"ok":true,"database":"up","ai":"up"}`. Copy the API URL.

## 3. Website
1. Add New > Project > import the same repository
2. Project name `spam-detector`, Root Directory `client`
3. Environment variable `VITE_API_URL` = the URL from step 2, no slash at the end
4. Deploy and copy the URL.

## 4. Let the website talk to the API
1. Open the spam-detector-api project > Settings > Environment Variables
2. Add `CLIENT_URL` = the website URL from step 3, no slash at the end
3. Deployments > three dots on the latest > Redeploy

Register on the website, check a message, refresh History. If the message is still there, everything works.

## If something is wrong

| You see | Fix |
|---|---|
| `"database":"down"` | Wrong password in MONGODB_URI, or Network Access is missing 0.0.0.0/0. Fix, then Redeploy. |
| `"ai":"down"` | AI_SERVICE_URL is wrong. Fix, then Redeploy. |
| "Cannot reach the server" on the website | CLIENT_URL or VITE_API_URL is wrong or ends with a slash. Fix both, Redeploy both. |
| API shows an error page | JWT_SECRET is missing, or Root Directory is not `server`. |
| Opening the URL asks for a Vercel login | Settings > Deployment Protection > turn off Vercel Authentication. |
