# Real-Time Chat Application Backend
## Database Schema Design

This document describes the MongoDB database schema used in the Real-Time Chat Application Backend.

---

# 1. Users Collection

## Collection Name

users

## Fields

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique user identifier |
| name | String | Yes | User full name |
| email | String | Yes | Unique user email |
| password | String | Yes | bcrypt hashed password |
| profilePicture | String | No | Profile picture URL |
| bio | String | No | User biography |
| status | String | No | online or offline |
| lastSeen | Date | No | Last active timestamp |
| contacts | ObjectId[] | No | References to User documents |
| createdAt | Date | Auto | User creation timestamp |
| updatedAt | Date | Auto | Last update timestamp |

## Relationships

- `contacts[]` references `User._id`
- A user can have multiple contacts
- A user can participate in multiple chats
- A user can send multiple messages

---

# 2. Chats Collection

## Collection Name

chats

## Fields

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique chat identifier |
| chatType | String | Yes | personal or group |
| participants | ObjectId[] | Yes | References to User documents |
| groupName | String | No | Group chat name |
| groupAdmin | ObjectId | No | Reference to group admin User |
| lastMessage | ObjectId | No | Reference to latest Message |
| createdAt | Date | Auto | Chat creation timestamp |
| updatedAt | Date | Auto | Last update timestamp |

## Relationships

- `participants[]` references `User._id`
- `groupAdmin` references `User._id`
- `lastMessage` references `Message._id`
- One chat can contain multiple messages

---

# 3. Messages Collection

## Collection Name

messages

## Fields

| Field | Type | Required | Description |
|---|---|---|---|
| _id | ObjectId | Yes | Unique message identifier |
| chatId | ObjectId | Yes | Reference to Chat |
| sender | ObjectId | Yes | Reference to User |
| content | String | Yes | Message text |
| readBy | ObjectId[] | No | References to users who read message |
| createdAt | Date | Auto | Message creation timestamp |
| updatedAt | Date | Auto | Message update timestamp |

## Relationships

- `chatId` references `Chat._id`
- `sender` references `User._id`
- `readBy[]` references `User._id`

---

# Entity Relationship Diagram

```mermaid
erDiagram

    USER {
        ObjectId _id PK
        String name
        String email UK
        String password
        String profilePicture
        String bio
        String status
        Date lastSeen
        Date createdAt
        Date updatedAt
    }

    CHAT {
        ObjectId _id PK
        String chatType
        String groupName
        ObjectId groupAdmin FK
        ObjectId lastMessage FK
        Date createdAt
        Date updatedAt
    }

    MESSAGE {
        ObjectId _id PK
        ObjectId chatId FK
        ObjectId sender FK
        String content
        Date createdAt
        Date updatedAt
    }

    USER ||--o{ CHAT : participates
    CHAT ||--o{ MESSAGE : contains
    USER ||--o{ MESSAGE : sends
    USER ||--o{ USER : contacts
    USER ||--o{ MESSAGE : reads
    USER ||--o{ CHAT : administers