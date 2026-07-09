# Real-Time Chat Application — Backend

A secure and scalable backend for a real-time chat application built with Node.js, Express.js, MongoDB, JWT authentication, and Socket.IO.

This project was developed as part of an internship assignment. Phase 1 focuses on backend foundation, authentication, user management, database integration, API documentation, and testing.

---

## Features

### Authentication
- User registration
- User login
- User logout
- JWT-based authentication
- Password hashing using bcrypt
- Protected API routes

### User Management
- Get logged-in user profile
- Update profile
- List users
- Search users by name or email
- Get user by ID
- Add contacts
- Get contact list
- Online/offline user status
- Last seen tracking

### Chat and Messaging
- Create or get personal chat
- Get logged-in user's chats
- Send messages
- Get chat messages
- Store messages in MongoDB
- Track last message

### Real-Time Communication
- Socket.IO integration
- Real-time socket connections
- User-specific rooms
- Chat room joining
- Real-time message events
- Message received events
- Socket disconnect handling

---

## Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt.js
- Socket.IO
- Postman
- Git
- GitHub

---

## Project Structure

```text
chat-backend/
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   └── chatController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Chat.js
│   │   └── Message.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── chatRoutes.js
│   │
│   ├── utils/
│   │   └── generateToken.js
│   │
│   └── app.js
│
├── server.js
├── socket-test.html
├── API_DOCUMENTATION.md
├── DATABASE_SCHEMA.md
├── Real-Time Chat Backend - Phase 1.postman_collection.json
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md