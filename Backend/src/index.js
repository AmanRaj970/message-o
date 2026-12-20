import express from "express";
import cors from "cors";

import "dotenv/config";

import fs from "fs";
import path from "path";

import { clerkMiddleware } from "@clerk/express";

import User from "./models/user.model.js";
import { connectDB } from "./lib/db.js";
import job from "./lib/cron.js";

import clerkWebhook from "./webhooks/clerk.webhook.js";
import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { createServer } from "node:http";
import { verifyToken } from "@clerk/backend";
import { protectRoute } from "./middleware/auth.middleware.js";
import { attachChat } from "./lib/socket.js";
import { mongoChats } from "./lib/mongoChats.js";


const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const app = express();
const server = createServer(app);
app.locals.chats = mongoChats;
app.locals.enableUploads = true;
app.locals.io = attachChat(server, async (token) => {
  if (!token) return null;
  const claims = await verifyToken(token, {
    secretKey: process.env.CLERK_SECRET_KEY,
    authorizedParties: [new URL(FRONTEND_URL).origin],
  });
  if (!claims.sid || !claims.sub) return null;
  return User.findOne({ clerkId: claims.sub });
});

const publicDir = path.join(process.cwd(), "public");

// it's important that you don't parse the webhook event data, it should be in the raw format
app.use("/api/webhooks/clerk", express.raw({ type: "application/json" }), clerkWebhook);

app.use(express.json());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));


app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/api", clerkMiddleware({ authorizedParties: [new URL(FRONTEND_URL).origin] }));
app.use("/api/auth", authRoutes);
app.use("/api/messages", protectRoute, messageRoutes);

// if the public directory exists, serve the static files
// this is for the production build
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));

  app.get("/{*any}", (req, res, next) => {
    res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
  });
}

await connectDB();
server.listen(PORT, () => {
  console.log("Server is running on port", PORT);
  if (process.env.NODE_ENV === "production") job.start();
});
