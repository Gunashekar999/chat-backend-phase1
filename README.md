# 🚀 Real-Time Chat Backend API

A production-ready backend for a real-time chat application built using **Node.js**, **Express.js**, **MongoDB**, and **Socket.IO**. The project supports secure JWT authentication, one-to-one chats, group chats, real-time messaging, message reactions, read receipts, and interactive API documentation using Swagger.

---

## 📌 Features

### 🔐 Authentication
- User Registration
- User Login
- JWT Authentication
- Protected Routes
- User Logout

### 👤 User Management
- Get User Profile
- Update User Profile
- Search Users
- Add Contacts
- Get Contact List

### 💬 Chat Management
- One-to-One Chat
- Group Chat
- Rename Group
- Add Members
- Remove Members
- Leave Group
- Transfer Group Admin

### 📨 Messaging
- Send Messages
- Get Chat Messages
- Edit Messages
- Delete Messages
- Search Messages
- Message Reactions
- Read Receipts

### ⚡ Real-Time Features
- Socket.IO Authentication
- Live Messaging
- Join Chat Rooms
- Leave Chat Rooms
- Online Status Support

### 📚 API Documentation
- Swagger UI
- JWT Authorization Support
- Interactive API Testing

---

# 🛠️ Tech Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Socket.IO
- JWT
- bcryptjs
- Swagger UI
- Nodemon

---

# 📂 Project Structure

```
chat-backend/
│
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── sockets/
│   └── app.js
│
├── server.js
├── package.json
└── README.md
```

---

# ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/chat-backend-phase1.git
```

### Move into project

```bash
cd chat-backend-phase1
```

### Install dependencies

```bash
npm install
```

### Create `.env`

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key

JWT_EXPIRE=7d
```

### Run

```bash
npm run dev
```

---

# 📖 Swagger Documentation

Open:

```
http://localhost:5000/api-docs
```

---

# 🌐 API Endpoints

## Authentication

- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout

## Users

- GET /api/users/profile
- PUT /api/users/profile
- GET /api/users/search
- POST /api/users/contact/:userId
- GET /api/users/contacts

## Chats

- GET /api/chats
- POST /api/chats
- POST /api/chats/group
- PUT /api/chats/group/:chatId
- PUT /api/chats/group/:chatId/add
- PUT /api/chats/group/:chatId/remove
- PUT /api/chats/group/:chatId/leave
- PUT /api/chats/group/:chatId/admin

## Messages

- GET /api/messages/:chatId
- GET /api/messages/:chatId/search
- PUT /api/messages/:chatId/read
- PUT /api/messages/:messageId/reaction
- PUT /api/messages/:messageId
- DELETE /api/messages/:messageId

---

# 🔒 Authentication

Protected APIs require a JWT token.

Example Header:

```
Authorization: Bearer <your_jwt_token>
```

---

# 🚀 Deployment

Deploy using Render.

Swagger:

```
https://YOUR_RENDER_URL/api-docs
```

---

# 👨‍💻 Author

**Gunashekar**

Backend Developer

GitHub:
https://github.com/Gunashekar999