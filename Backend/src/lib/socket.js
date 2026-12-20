import { Server } from "socket.io";

export function attachChat(server, authenticate) {
  const io = new Server(server, {
    cors: { origin: process.env.FRONTEND_URL || "http://localhost:5173" },
  });
  const online = new Set();

  io.use(async (socket, next) => {
    try {
      const user = await authenticate(socket.handshake.auth.token);
      if (!user) return next(new Error("Unauthorized"));
      socket.data.userId = String(user._id);
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const id = socket.data.userId;
    socket.join(id);
    online.add(id);
    io.emit("getOnlineUsers", [...online]);
    socket.on("disconnect", () => {
      if (io.sockets.adapter.rooms.has(id)) return;
      online.delete(id);
      io.emit("getOnlineUsers", [...online]);
    });
  });
  return io;
}
