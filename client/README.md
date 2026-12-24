# Savings Split App - Frontend

React front end for the Savings Split App. It talks to the Express API in the `server` folder.

## Tech stack
- React with Vite
- React Router (pages and navigation)
- Axios (API calls)

## Status
- Project setup is complete (Vite, React, Axios, React Router).
- The pages below are being built next, following the project schedule.

## Planned pages
| Page | What it does |
|---|---|
| Register | Create an account |
| Login | Log in and keep the token |
| Dashboard | Show all accounts and their balances |
| Split | Enter an amount, choose a scheme (50-30-20, 70-20-10, 60-30-10) and split it |
| Transfer | Move money between two accounts |
| History | List all transactions |

## Setup
Make sure the backend is running first (see the backend README), then:
```
cd client
npm install
npm run dev
```
Open the link shown in the terminal, usually http://localhost:5173.

## Configuration
The API address is http://localhost:5000. If the backend runs somewhere else, create a `.env` file inside `client`:
```
VITE_API_URL=http://localhost:5000
```

## Scripts
| Command | Purpose |
|---|---|
| npm run dev | Start the development server |
| npm run build | Create a production build |
| npm run lint | Check the code with ESLint |

## Folder structure
```
client
├── public
├── src
│   ├── main.jsx     app entry point
│   └── App.jsx      main component
├── index.html
└── package.json
```
More folders (pages, components, api) will be added as the pages are built.

## Notes
- Amounts are entered in rupees and shown in rupees. The backend stores them as whole paise.
- The user stays logged in by keeping the login token in the browser.