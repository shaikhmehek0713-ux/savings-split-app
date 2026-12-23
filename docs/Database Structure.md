# Database Structure

The Savings Split App uses MongoDB Atlas with Mongoose to store user information, account balances and transaction history.

## 1. User Collection

Stores registered user details.

| Field  | Type |       Description |
|---|---|---|
| _id |   ObjectId   |     Unique user ID |
| name |   String    |       User's name |
| email |   String   |      User's email address |
| password | String|   Hashed password |
| createdAt | Date |    Account creation date |

## 2. Account Collection

Stores the user's Needs, Wants and Savings accounts.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique account ID |
| userId | ObjectId | Reference to User |
| accountType | String | Needs, Wants or Savings |
| balance | Number | Account balance in paise |
| createdAt | Date | Account creation date |

## 3. Transaction Collection

Stores money transfers and transaction history.

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique transaction ID |
| userId | ObjectId | Reference to User |
| fromAccount | ObjectId | Source account |
| toAccount | ObjectId | Destination account |
| amount | Number | Transfer amount in paise |
| createdAt | Date | Transaction date |

## Relationships

- One user can have multiple accounts.
- One user can have multiple transactions.
- Each account belongs to one user.
- Transactions record transfers between accounts.

## Important Notes

- MongoDB Atlas is used as the database.
- Mongoose manages database models and operations.
- Money is stored in whole paise to avoid rounding errors.