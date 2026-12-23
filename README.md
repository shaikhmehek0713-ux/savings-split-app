# Savings Split App

A full stack web app that lets a user split their savings into multiple accounts (Needs, Wants, Savings) based on a savings scheme they choose.

## Features
- Register and log in (passwords hashed, login token valid for 1 day)
- Split an amount using a scheme: 50-30-20, 70-20-10 or 60-30-10
- View all accounts and balances
- Transfer money between accounts
- View transaction history
- Money is stored in whole paise, so there are no rounding errors

## Tech stack
- Front end: React (Vite)
- Back end: Node.js, Express
- Database: MongoDB Atlas with Mongoose

## Project structure
```
savings-split-app
├── client            React front end
├── server            Express API
│   ├── models        User, Account, Transaction
│   ├── routes        auth, accounts, transactions
│   ├── middleware    login check
│   ├── utils         split logic, schemes, database transaction helper
│   └── index.js      server entry point
└── docs              API documentation and database structure
```

## How to run

### 1. Back end
```
cd server
npm install
```
Create a file named `.env` inside `server`:
```
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=any_long_random_text
```
Start the server:
```
node index.js
```
You should see "MongoDB connected" and "Server started".

### 2. Front end
```
cd client
npm install
npm run dev
```
Open the link shown in the terminal (usually http://localhost:5173).

## Documentation
- [API documentation](docs/API%20Documentation.md)
- [Database structure](docs/Database%20Structure.md)

## How the split works
Each share is rounded down to whole paise, and any leftover paise go to the last account. Example: 999.99 (99999 paise) with 50-30-20 gives 49999, 29999 and 20001 paise, which add up to exactly 99999.
