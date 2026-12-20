import { hasImageKitConfig, uploadChatMedia } from "../lib/imagekit.js";

export async function sendMessage(req, res) {
  const { chats, io } = req.app.locals;
  const senderId = String(req.user._id);
  const receiverId = req.params.id;
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text && !req.file) return res.status(400).json({ message: "Message is empty" });
  if (text.length > 5000) return res.status(400).json({ message: "Message is too long" });
  if (receiverId === senderId || !(await chats.exists(receiverId))) {
    return res.status(404).json({ message: "Recipient unavailable" });
  }

  const data = { senderId, receiverId, text };
  if (req.file) {
    if (!hasImageKitConfig() || !req.app.locals.enableUploads) {
      return res.status(503).json({ message: "Media upload is not configured" });
    }
    const field = req.file.mimetype.startsWith("video/") ? "video" : "image";
    data[field] = await uploadChatMedia(req.file);
  }
  const message = await chats.create(data);
  io.to(receiverId).to(senderId).emit("newMessage", message);
  res.status(201).json(message);
}
