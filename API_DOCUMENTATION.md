# Real-Time Chat Application Backend
## Phase 1 API Documentation

### Base URL

http://localhost:5000/api

---

## Authentication

Protected endpoints require a JWT Bearer token.

Header:

Authorization: Bearer <token>

---

# 1. Register User

## Endpoint

POST /api/auth/register

## Access

Public

## Request Body

{
  "name": "Gunashekar",
  "email": "guna@example.com",
  "password": "password123"
}

## Success Response

Status: 201 Created

{
  "success": true,
  "data": {
    "id": "USER_ID",
    "name": "Gunashekar",
    "email": "guna@example.com",
    "token": "JWT_TOKEN"
  }
}

## Error Response

Status: 400 Bad Request

{
  "success": false,
  "message": "Please provide name, email and password"
}

Possible duplicate email response:

{
  "success": false,
  "message": "User already exists with this email"
}

---

# 2. Login User

## Endpoint

POST /api/auth/login

## Access

Public

## Request Body

{
  "email": "guna@example.com",
  "password": "password123"
}

## Success Response

Status: 200 OK

{
  "success": true,
  "data": {
    "id": "USER_ID",
    "name": "Gunashekar",
    "email": "guna@example.com",
    "token": "JWT_TOKEN"
  }
}

## Error Response

Status: 401 Unauthorized

{
  "success": false,
  "message": "Invalid email or password"
}

---

# 3. Logout User

## Endpoint

POST /api/auth/logout

## Access

Private

## Authorization

Bearer Token required.

## Request Body

No request body required.

## Success Response

Status: 200 OK

{
  "success": true,
  "message": "Logged out successfully"
}

---

# 4. Get Logged-In User Profile

## Endpoint

GET /api/users/profile

## Access

Private

## Authorization

Bearer Token required.

## Success Response

Status: 200 OK

{
  "success": true,
  "data": {
    "_id": "USER_ID",
    "name": "Gunashekar",
    "email": "guna@example.com",
    "profilePicture": "",
    "bio": "",
    "status": "online",
    "lastSeen": "2026-07-08T16:31:28.004Z"
  }
}

---

# 5. Update User Profile

## Endpoint

PUT /api/users/profile

## Access

Private

## Authorization

Bearer Token required.

## Request Body

{
  "name": "Gunashekar Guna",
  "bio": "Backend developer",
  "profilePicture": "https://example.com/profile.jpg"
}

All fields are optional.

## Success Response

Status: 200 OK

{
  "success": true,
  "data": {
    "_id": "USER_ID",
    "name": "Gunashekar Guna",
    "email": "guna@example.com",
    "bio": "Backend developer",
    "profilePicture": "https://example.com/profile.jpg"
  }
}

## Error Response

Status: 404 Not Found

{
  "success": false,
  "message": "User not found"
}

---

# 6. List All Users

## Endpoint

GET /api/users

## Access

Private

## Authorization

Bearer Token required.

The currently authenticated user is excluded from results.

## Success Response

Status: 200 OK

{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "USER_ID",
      "name": "User One",
      "email": "user1@example.com",
      "profilePicture": "",
      "status": "online",
      "lastSeen": "2026-07-08T16:31:28.004Z"
    }
  ]
}

---

# 7. Search Users

## Endpoint

GET /api/users?search=keyword

## Access

Private

## Authorization

Bearer Token required.

## Example

GET /api/users?search=guna

Search is performed against:

- name
- email

Search is case-insensitive.

## Success Response

Status: 200 OK

{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "USER_ID",
      "name": "Gunashekar",
      "email": "guna@example.com",
      "profilePicture": "",
      "status": "online",
      "lastSeen": "2026-07-08T16:31:28.004Z"
    }
  ]
}

---

# 8. Get User By ID

## Endpoint

GET /api/users/:id

## Access

Private

## Authorization

Bearer Token required.

## Example

GET /api/users/USER_ID

## Success Response

Status: 200 OK

{
  "success": true,
  "data": {
    "_id": "USER_ID",
    "name": "Gunashekar",
    "email": "guna@example.com",
    "profilePicture": "",
    "status": "online",
    "lastSeen": "2026-07-08T16:31:28.004Z",
    "bio": ""
  }
}

## Error Response

Status: 404 Not Found

{
  "success": false,
  "message": "User not found"
}

---

# 9. Add Contact

## Endpoint

POST /api/users/contacts/:id

## Access

Private

## Authorization

Bearer Token required.

## Example

POST /api/users/contacts/USER_ID

## Request Body

No request body required.

## Success Response

Status: 200 OK

{
  "success": true,
  "message": "Contact added",
  "data": [
    "CONTACT_USER_ID"
  ]
}

## Possible Error Responses

Cannot add yourself:

{
  "success": false,
  "message": "You cannot add yourself as a contact"
}

User already exists in contacts:

{
  "success": false,
  "message": "User is already in your contacts"
}

User not found:

{
  "success": false,
  "message": "User not found"
}

---

# 10. Get Contacts

## Endpoint

GET /api/users/contacts

## Access

Private

## Authorization

Bearer Token required.

## Success Response

Status: 200 OK

{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "CONTACT_USER_ID",
      "name": "User One",
      "email": "user1@example.com",
      "profilePicture": "",
      "status": "online",
      "lastSeen": "2026-07-08T16:31:28.004Z"
    }
  ]
}

---

# Common Authentication Error

Protected endpoints require a valid JWT token.

Example response:

Status: 401 Unauthorized

{
  "success": false,
  "message": "Not authorized, no token"
}

---

# Phase 1 Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt.js
- Postman
- Git
- GitHub