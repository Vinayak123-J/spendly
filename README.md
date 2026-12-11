# Spendly

Spendly is a personal expense tracker for Indian rupees, built with React, Vite, Recharts, Express and MongoDB. It starts in dark mode and supports a light theme.

## Run locally

1. Install Node.js 22.12 or newer and MongoDB Community Server. Start MongoDB locally on port 27017.
2. From the `spendly` folder, run `npm run install:all`.
3. Copy `backend/.env.example` to `backend/.env`. Set `JWT_SECRET` to a long random value. You can generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. The default database URI is `mongodb://127.0.0.1:27017/spendly`.
4. Optionally run `npm run seed`. The demo account is **demo@spendly.app** with password **demo1234**. Seeding refreshes the demo account’s expenses and budgets for the current month and the previous two months.
5. Run `npm run dev` and open [Spendly](http://127.0.0.1:5190). Vite proxies API requests to the backend PORT configured in backend/.env (5000 by default). This Desktop setup uses port 5107.

Run `npm run build` followed by `npm start` to serve the built website and API together on the configured backend port. The Desktop setup serves it at http://localhost:5107.

## How it works

The dashboard loads the signed-in user’s full expense list when it opens. React calculates the monthly cards, charts and filtered list from that data. Adding, editing or deleting an expense updates the list locally. Each month’s budget is fetched separately.

- `backend/models` holds the User, Expense and Budget schemas.
- `backend/routes` handles authentication, expenses and budgets.
- `frontend/src/components` holds the login and dashboard UI.
- `frontend/src/expenseStats.js` computes spending totals and filters.

## API

Send `Authorization: Bearer <token>` to the protected routes. Tokens expire after seven days.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account with name, email and password |
| POST | `/api/auth/login` | Sign in with email and password |
| GET | `/api/auth/me` | Get the signed-in user |
| GET | `/api/expenses` | Get all expenses owned by the signed-in user |
| POST | `/api/expenses` | Add an expense |
| PUT | `/api/expenses/:id` | Edit an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/budget/:month` | Get a monthly budget |
| PUT | `/api/budget/:month` | Set a monthly budget with `{ "amount": 20000 }` |

Expense dates are `YYYY-MM-DD`. Budget months are `YYYY-MM`. A budget amount of zero clears the budget.


## Deploy on Render

Create a Node Web Service from the Git repository. Set the root directory to the folder containing this README and the top-level package.json.

| Setting | Value |
| --- | --- |
| Build command | `npm ci --prefix backend && npm ci --prefix frontend --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |

Set MONGO_URI to your MongoDB Atlas connection string for the spendly database and JWT_SECRET to a long random secret in the Render dashboard. Render supplies PORT. Add the service's outbound IP ranges to the Atlas project IP access list.

Express serves the built frontend and the API from the same service. After deployment, check /api/health for a connected database. Use sign-up to create your account. The demo seed is intended for a development database.
