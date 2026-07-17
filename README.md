# Real-Time Chat Backend

A scalable real-time chat backend built using Node.js, Express.js, MongoDB, JWT Authentication, and Socket.IO.

## Live Demo

https://chat-backend-phase1.onrender.com

## GitHub Repository

https://github.com/Gunashekar999/chat-backend-phase1

---

## Features

### Authentication

- Register User
- Login User
- JWT Authentication
- Get Profile
- Update Profile

### Users

- Search Users
- Get User By ID
- Add Contact
- Get Contacts

### Chats

- Create Personal Chat
- Create Group Chat
- Rename Group
- Add Group Member
- Remove Group Member
- Change Group Admin
- Get User Chats

### Messages

- Send Message
- Get Messages
- Mark Messages as Read
- Edit Message
- Delete Message
- Add Emoji Reactions
- Search Messages

### Real-Time Features

- Socket.IO Authentication
- One-to-One Messaging
- Group Messaging
- Typing Indicator
- Stop Typing
- Online Status
- Offline Status
- Read Receipts
- Reactions
- Message Updates

---

## Tech Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- Socket.IO
- Render

---

## Installation

```bash
git clone https://github.com/Gunashekar999/chat-backend-phase1.git

cd chat-backend-phase1

npm install

npm run dev
```

---

## Environment Variables

```
PORT=
NODE_ENV=
MONGO_URI=
JWT_SECRET=
JWT_EXPIRE=
```

---

## API Endpoints

### Authentication

POST /api/auth/register

POST /api/auth/login

GET /api/auth/profile

PUT /api/auth/profile

---

### Users

GET /api/users

GET /api/users/:id

POST /api/users/contact

GET /api/users/contacts

---

### Chats

GET /api/chats

POST /api/chats

POST /api/chats/group

PUT /api/chats/group/:chatId

PUT /api/chats/group/:chatId/add

PUT /api/chats/group/:chatId/remove

PUT /api/chats/group/:chatId/admin

---

### Messages

GET /api/messages/:chatId

PUT /api/messages/:chatId/read

PUT /api/messages/:messageId

DELETE /api/messages/:messageId

PUT /api/messages/:messageId/reaction

GET /api/messages/:chatId/search

---

## Deployment

Backend deployed on Render.

```
https://chat-backend-phase1.onrender.com
```

---

## Author

**Gunashekar**