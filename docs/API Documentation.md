# API Documentation

## Base URL
`http://localhost:5000/api`

## 1. Authentication APIs

### Register User
- **Method:** POST
- **Endpoint:** `/auth/register`
- **Purpose:** Creates a new user account.
- **Request Body:**
```json
{
  "name": "Mahek",
  "email": "mahek@example.com",
  "password": "password123"
}
```

### Login User
- **Method:** POST
- **Endpoint:** `/auth/login`
- **Purpose:** Authenticates the user and returns a login token.
- **Request Body:**
```json
{
  "email": "mahek@example.com",
  "password": "password123"
}
```

## 2. Account APIs

### Get All Accounts
- **Method:** GET
- **Endpoint:** `/accounts`
- **Purpose:** Displays the user's Needs, Wants and Savings accounts.
- **Authentication:** Required.

### Transfer Money
- **Method:** POST
- **Endpoint:** `/accounts/transfer`
- **Purpose:** Transfers money between accounts.
- **Authentication:** Required.

## 3. Transaction APIs

### Get Transaction History
- **Method:** GET
- **Endpoint:** `/transactions`
- **Purpose:** Displays the user's transaction history.
- **Authentication:** Required.

## Notes
- Protected APIs require a valid login token.
- Passwords are stored as hashed values.
- Login tokens are valid for one day.
- All money amounts are stored in whole paise to avoid rounding errors.