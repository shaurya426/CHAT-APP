# ChatWave — Real-Time MERN Chat App

A full-stack chat application (project #29 from the Week 5 list: "Chat App (Socket.io)") built with MongoDB, Express, React, and Node, using Socket.io for real-time messaging. Includes JWT authentication, online presence, typing indicators, and a polished light/dark theme.

## Features

- Register / log in with JWT-based authentication (passwords hashed with bcrypt)
- Search for any user and start a 1:1 conversation
- Real-time messaging over WebSockets (Socket.io)
- Live typing indicator and online/offline presence
- Read receipts (messages marked read when a conversation is opened)
- Conversation history persisted in MongoDB
- Light and dark theme, toggle persisted in localStorage
- Responsive, accessible UI (visible focus states, reduced-motion support)

## Tech Stack

| Layer      | Tools                                              |
|------------|-----------------------------------------------------|
| Frontend   | React 18 (Vite), React Router, Tailwind CSS, Axios, socket.io-client |
| Backend    | Node.js, Express, Socket.io                          |
| Database   | MongoDB with Mongoose                                |
| Auth       | JSON Web Tokens (JWT), bcryptjs                       |

## Project Structure

```
chat-app/
├── server/                  # Express + Socket.io backend
│   ├── config/db.js         # MongoDB connection
│   ├── models/              # User, Conversation, Message schemas
│   ├── routes/               # auth, users, conversations REST routes
│   ├── middleware/auth.js    # JWT verification (REST + Socket.io)
│   ├── socket/index.js       # Real-time events (messages, typing, presence)
│   ├── server.js             # App entry point
│   └── package.json
└── client/                  # React frontend
    ├── src/
    │   ├── api/axios.js       # Axios instance with auth interceptor
    │   ├── context/           # Auth, Theme, Socket providers
    │   ├── pages/              # Login, Register, Chat
    │   ├── components/         # Sidebar, ChatWindow, MessageBubble, etc.
    │   ├── App.jsx / main.jsx
    │   └── index.css
    ├── tailwind.config.js     # Design tokens (colors, fonts, animations)
    └── package.json
```

## 1. Prerequisites

- Node.js 18+
- A MongoDB database — either a local `mongod` instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/chatwave
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Run it:

```bash
npm run dev      # nodemon, auto-restarts on changes
# or
npm start
```

The API will be live at `http://localhost:5000/api`, with a health check at `GET /api/health`.

## 3. Frontend Setup

```bash
cd client
npm install
cp .env.example .env
```

`client/.env` already points at the backend defaults:

```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Run it:

```bash
npm run dev
```

Open `http://localhost:5173`. Register two different accounts (e.g. in two browser windows or one normal + one incognito) to try real-time messaging between them.

## 4. REST API Reference

| Method | Endpoint                          | Auth | Description                          |
|--------|------------------------------------|------|----------------------------------------|
| POST   | `/api/auth/register`               | No   | Create an account, returns JWT         |
| POST   | `/api/auth/login`                  | No   | Log in, returns JWT                    |
| GET    | `/api/auth/me`                     | Yes  | Get the logged-in user                 |
| GET    | `/api/users?search=`               | Yes  | List/search other users                |
| GET    | `/api/conversations`               | Yes  | List the user's conversations          |
| POST   | `/api/conversations`               | Yes  | Start/find a 1:1 conversation          |
| GET    | `/api/conversations/:id/messages`  | Yes  | Get message history for a conversation |

## 5. Socket.io Events

The client connects with `io(SOCKET_URL, { auth: { token } })`, using the same JWT as the REST API.

| Event (client → server) | Payload                          | Purpose                       |
|--------------------------|-----------------------------------|--------------------------------|
| `conversation:join`      | `conversationId`                  | Join a conversation's room     |
| `conversation:leave`     | `conversationId`                  | Leave a conversation's room    |
| `message:send`           | `{ conversationId, text }`        | Send a message                 |
| `typing:start` / `typing:stop` | `{ conversationId }`         | Typing indicator                |
| `message:read`           | `{ conversationId }`              | Mark messages read              |

| Event (server → client) | Payload                          | Purpose                        |
|---------------------------|-----------------------------------|---------------------------------|
| `message:new`             | Message object                    | New message in a joined room    |
| `typing:update`           | `{ userId, isTyping }`            | Peer's typing state              |
| `presence:update`         | `{ userId, status }`              | A user went online/offline       |
| `message:read`            | `{ conversationId, userId }`      | Peer read the conversation       |

## 6. Deployment Notes

- **Frontend:** deploy `client/` to Vercel or Netlify; set `VITE_API_URL` / `VITE_SOCKET_URL` to your deployed backend URL.
- **Backend:** deploy `server/` to Render or Railway; set `CLIENT_URL` to your deployed frontend URL so CORS allows it.
- **Database:** use MongoDB Atlas and put the connection string in `MONGO_URI`.
- Make sure the backend's CORS and Socket.io CORS origins match your deployed frontend domain exactly (including protocol).

## 7. Theme System

Both themes are driven by Tailwind's `class` dark-mode strategy (`ThemeContext.jsx` toggles a `dark` class on `<html>`, saved to `localStorage`). The palette lives in `tailwind.config.js` under `signal` (violet, primary accent), `wave` (teal, used for the "online" state and the signature typing-indicator animation), `ink` (dark-theme backgrounds), and `mist` (light-theme backgrounds).
