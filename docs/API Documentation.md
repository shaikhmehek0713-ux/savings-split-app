# Savings Split App - API Documentation

Base URL (local): `http://localhost:5000`

All request and response bodies are JSON.
Money is stored in **paise** (whole numbers). Requests send `amount` in rupees (for example `999.99`).
Protected routes need the header: `Authorization: Bearer <token>` (token comes from login).

## Schemes
| Scheme | Needs | Wants | Savings |
|---|---|---|---|
| `50-30-20` | 50% | 30% | 20% |
| `70-20-10` | 70% | 20% | 10% |
| `60-30-10` | 60% | 30% | 10% |

Rounding rule: each share is rounded down and any leftover paise go to the last account, so the shares always add up to the exact amount.

---

## Auth

### POST /api/auth/register
Create a user.

Request body:
```json
{ "name": "Test User", "email": "test@example.com", "password": "123456" }
```
Success `201`:
```json
{ "id": "6585...", "name": "Test User", "email": "test@example.com" }
```
Errors `400`: missing fields, invalid email, password shorter than 6 characters, email already registered.

### POST /api/auth/login
Request body:
```json
{ "email": "test@example.com", "password": "123456" }
```
Success `200`:
```json
{ "token": "<jwt>", "user": { "id": "6585...", "name": "Test User", "email": "test@example.com" } }
```
Errors `400`: invalid email or password.
The token is valid for 1 day.

---

## Accounts (login required)

### GET /api/accounts
List the user's accounts.

Success `200`:
```json
[
  { "id": "...", "name": "Needs", "accountNumber": "SV12345678", "percentage": 50, "balancePaise": 49999, "balance": 499.99 }
]
```

### POST /api/accounts/split
Split an amount into the accounts of a scheme. Accounts are created on first use; later splits add to the same accounts. All changes are saved together or not at all.

Request body:
```json
{ "amount": 999.99, "scheme": "50-30-20" }
```
Success `201`: the updated accounts (same shape as above). For 999.99 the balances in paise are 49999, 29999 and 20001.
Errors `400`: unknown scheme, invalid amount. `401`: not logged in.

### POST /api/accounts/transfer
Move money between two of the user's accounts. Saved together or not at all.

Request body:
```json
{ "fromAccountId": "<id>", "toAccountId": "<id>", "amount": 100 }
```
Success `200`: the two updated accounts `[from, to]`.
Errors `400`: invalid amount, same account chosen twice, insufficient balance. `404`: account not found. `401`: not logged in.

---

## Transactions (login required)

### GET /api/transactions
List the user's transactions, newest first. Money going out is negative.

Success `200`:
```json
[
  { "id": "...", "account": "Needs", "type": "split", "amountPaise": 49999, "amount": 499.99, "date": "2026-12-23T11:30:00.000Z" }
]
```
`type` is `split` or `transfer`.

---

## Other responses
- `401` `Login required` or `Invalid token`
- `404` `Route not found`
- `500` `Something went wrong`