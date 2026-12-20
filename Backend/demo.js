// Local-only, disposable accounts. This entry point is excluded from the production build.
import express from "express";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { attachChat } from "./src/lib/socket.js";
import messages from "./src/routes/message.route.js";
import { checkAuth } from "./src/controllers/auth.controller.js";

export function createDemo() {
  const app = express();
  const server = createServer(app);
  const users = ["Alex Chen", "Sam Rivera", "Maya Patel"].map((fullName, index) => ({
    _id: String(index + 1).padStart(24, "0"),
    fullName,
    email: fullName.split(" ")[0].toLowerCase() + "@example.com",
  }));
  const account = (name) => users.find(user => user.email.split("@")[0] === name);
  const history = [];
  const partner = (m, id) => m.senderId === id ? m.receiverId : m.receiverId === id ? m.senderId : null;
  app.locals.chats = {
    users: id => users.filter(user => user._id !== id),
    exists: id => users.some(user => user._id === id),
    history: (id, peer) => history.filter(m => partner(m, id) === peer),
    conversations: id => [...new Set(history.map(m => partner(m, id)).reverse())]
      .filter(Boolean).map(peer => users.find(user => user._id === peer)),
    create(data) {
      const message = { ...data, _id: randomUUID(), createdAt: new Date().toISOString() };
      history.push(message);
      return message;
    },
  };
  app.locals.io = attachChat(server, account);
  app.use(express.json());
  app.use("/api", (req, res, next) => {
    req.user = account(req.get("X-Demo-Account"));
    if (!req.user) return res.sendStatus(401);
    next();
  });
  app.get("/api/auth/check", checkAuth);
  app.use("/api/messages", messages);
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createDemo().listen(3000, "127.0.0.1", () => console.log("Local demo API started"));
}
