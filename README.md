# 💬 Full Stack Real-Time Chat App 🚀

![Demo App](/Frontend/public/screenshot-for-readme.png)

---

## ✨ Highlights:

- 💬 Full Stack Real-Time Chat Application built from scratch
- ⚛️ Frontend with React, Tailwind CSS & Hero UI
- 🚀 Backend with Node.js & Express.js
- 🔐 Authentication with Clerk
- 🗄️ MongoDB Database Integration
- ⚡ Real-Time Messaging with Socket.io
- 🟢 Online User Presence Tracking
- 🖼️ Image & Video Sharing Support
- 🎨 Light & Dark Mode
- 🖌️ 13 Custom Wallpapers
- 🌈 11 Beautiful Themes
- ⌨️ Optional Keyboard Sound Effects
- 🔌 Build Your Own WebSocket Server
- 🚫 No Firebase or Supabase Required
- 📤 Media Uploads & Optimization with ImageKit
- 🔔 Webhooks Explained & Implemented
- ⏰ Cron Jobs from Scratch
- 🛡️ Express Middleware Deep Dive
- 📁 File Uploads & Media Handling
- 🌐 Deploy Your App with a Live URL
- 🆓 100% Free Setup to Get Started
- 📂 Full Source Code Included
- 🎯 Resume-Ready Production-Style Project

---

## Run locally

Use Node.js 24. From the repository root, install dependencies once with
`(cd Backend && npm ci) && (cd Frontend && npm ci)`.

### Try the demo without credentials

Run `cd Backend && npm run demo` and `cd Frontend && npm run demo` in separate terminals.
Open http://localhost:5173/?as=alex and http://localhost:5173/?as=sam in two tabs.
Choose **Users**, select Sam, and send a message. Sam can reply from **Chats**.
The account selector also offers Maya. These accounts are shared local fixtures.
Keep this mode private. It has no real sign-in, disables uploads and forgets all
messages when the demo API restarts.

### Run with real accounts

Stop the demo first. Put the variables below in `Backend/.env` and `Frontend/.env`.
Use port 3000 and set FRONTEND_URL to http://localhost:5173 for local development.
Use matching Clerk keys and enable email addresses. Profiles sync on first sign-in.
For later profile changes, configure Clerk user.created, user.updated and user.deleted
events at `/api/webhooks/clerk` and supply the webhook signing secret. ImageKit is
optional for text chat. Never put private keys in frontend variables.

Run `npm run dev` in each folder. Vite proxies API and Socket.IO requests to port 3000.
Check `GET /health` on the backend after MongoDB connects. For a single-origin deployment,
build the root Dockerfile with VITE_CLERK_PUBLISHABLE_KEY as a build argument and
set FRONTEND_URL to the public origin at runtime.

### Checks

Run `npm test && npm run build` in Backend and `npm run lint && npm run build` in
Frontend. Tests use the demo accounts and in-memory storage with the shared message
routes and Socket.IO server.

## 🧪 Environment Variables

### Backend (`/Backend`)

```bash
PORT=<your_port>

NODE_ENV=<development_or_production>

MONGODB_URI=<your_mongodb_connection_string>

CLERK_PUBLISHABLE_KEY=<your_clerk_publishable_key>
CLERK_SECRET_KEY=<your_clerk_secret_key>
CLERK_WEBHOOK_SIGNING_SECRET=<your_clerk_webhook_signing_secret>

IMAGEKIT_PRIVATE_KEY=<your_imagekit_private_key>

FRONTEND_URL=<your_frontend_url>
```

### Frontend (`/Frontend`)

```bash
VITE_CLERK_PUBLISHABLE_KEY=<your_clerk_publishable_key>
```

---

## 🚀 Tech Stack

### Frontend

- React
- Tailwind CSS
- Hero UI
- Zustand
- Socket.io Client

### Backend

- Node.js
- Express.js
- MongoDB
- Socket.io
- Clerk
- ImageKit

### Deployment

- Frontend: Render
- Backend: Render
- Database: MongoDB Atlas

---
