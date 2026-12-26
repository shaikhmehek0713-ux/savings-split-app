# Savings Split App - Backend

REST API for the Savings Split App. It lets a user register, log in, split an amount into accounts based on a savings scheme, transfer money between accounts and view transaction history.

## Tech stack
- Node.js and Express
- MongoDB Atlas with Mongoose
- bcryptjs (password hashing) and jsonwebtoken (login tokens)
- cors and dotenv

## Folder structure
```
server
├── models          User.js, Account.js, Transaction.js
├── routes          auth.js, accounts.js, transactions.js
├── middleware      auth.js (checks the login token)
├── utils           splitAmount.js, schemes.js, withTransaction.js
├── index.js        server entry point
├── .env            secrets (not uploaded to GitHub)
└── package.json
```

## Setup
1. Install Node.js (LTS) and create a free MongoDB Atlas cluster.
2. In Atlas, create a database user and add your IP address under Network Access.
3. Install the packages:
```
cd server
npm install
```
4. Create a `.env` file inside `server`:
```
MONGO_URI=your_mongodb_connection_string
PORT=5000
JWT_SECRET=any_long_random_text
```
Put `savingsdb` after `.mongodb.net/` in the connection string.
5. Start the server:
```
node index.js
```
You should see `MongoDB connected` and `Server started`.

## API summary
| Method | Route | Login needed | Purpose |
|---|---|---|---|
| POST | /api/auth/register | No | Create a user |
| POST | /api/auth/login | No | Log in and get a token |
| GET | /api/accounts | Yes | List accounts and balances |
| POST | /api/accounts/split | Yes | Split an amount by a scheme |
| POST | /api/accounts/transfer | Yes | Move money between accounts |
| GET | /api/transactions | Yes | Transaction history |

Protected routes need the header `Authorization: Bearer <token>`. Full details with request and response examples are in `docs/API Documentation.md`.

## How money is handled
- Money is stored in whole paise (Rs. 999.99 is saved as 99999).
- Savings schemes: 50-30-20, 70-20-10 and 60-30-10 (Needs, Wants, Savings).
- Each share is rounded down and the leftover paise go to the last account, so a split always adds up exactly.
- Splits and transfers run inside a database transaction, so balances and transaction records are saved together or not at all.

## Validation and errors
- Register checks for all fields, a valid email and a password of at least 6 characters.
- Transfers are rejected for invalid amounts, the same account twice, or insufficient balance.
- Errors return JSON like `{ "message": "..." }` with a suitable status code (400, 401, 404 or 500).

## Testing
Test every route with Postman. Log in first, then send the token as a Bearer token in the Authorization tab.

## Documentation
- API documentation: `docs/API Documentation.md`
- Database structure: `docs/Database Structure.md`