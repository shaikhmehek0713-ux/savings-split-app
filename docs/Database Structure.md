# Savings Split App - Database Structure

Database: MongoDB Atlas, database name `savingsdb`. Built with Mongoose.

## Relationships
- One **User** has many **Accounts**.
- One **Account** has many **Transactions**.
- Every **Transaction** also stores its **User**.

```
User 1 ---- * Account 1 ---- * Transaction
```

## Collection: users
| Field | Type | Rules |
|---|---|---|
| _id | ObjectId | automatic |
| name | String | required |
| email | String | required, unique |
| password | String | required, stored hashed (bcrypt) |
| createdAt, updatedAt | Date | automatic |

## Collection: accounts
| Field | Type | Rules |
|---|---|---|
| _id | ObjectId | automatic |
| user | ObjectId (ref User) | required |
| name | String | required (Needs, Wants, Savings) |
| accountNumber | String | required, unique |
| balance | Number | default 0, minimum 0, stored in paise |
| percentage | Number | required (share of the chosen scheme) |
| createdAt, updatedAt | Date | automatic |

## Collection: transactions
| Field | Type | Rules |
|---|---|---|
| _id | ObjectId | automatic |
| user | ObjectId (ref User) | required |
| account | ObjectId (ref Account) | required |
| type | String | required, `split` or `transfer` |
| amount | Number | required, in paise (negative = money out) |
| createdAt, updatedAt | Date | automatic |

## Design notes
- Money is stored in whole paise to avoid decimal rounding errors.
- Splits and transfers run inside a database transaction, so balances and transaction records never get out of step.