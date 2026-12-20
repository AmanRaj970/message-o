import express from "express";
import { sendMessage } from "../controllers/message.controller.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();
router.param("id", (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/.test(id)) return res.status(400).json({ message: "Invalid user ID" });
  next();
});
router.get("/users", async (req, res) => res.json(await req.app.locals.chats.users(req.user._id)));
router.get("/conversations", async (req, res) =>
  res.json(await req.app.locals.chats.conversations(req.user._id)));
router.get("/:id", async (req, res) =>
  res.json(await req.app.locals.chats.history(req.user._id, req.params.id)));
router.post("/send/:id", upload.single("media"), sendMessage);
router.use((error, req, res, next) => {
  if (error.name === "MulterError" || error.code === "INVALID_MEDIA") {
    return res.status(400).json({ message: error.message });
  }
  console.error("Message request failed", error.name);
  res.status(500).json({ message: "Unable to process message request" });
});
export default router;
