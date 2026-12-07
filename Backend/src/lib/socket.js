import express from "express";
import { Server } from "socket.io";
import http from "http";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL
  }
} );

const userSocketmap={}

function getReciverSocketId(receiverId) {
  return userSocketmap[receiverId];
}



io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId) {
    userSocketmap[userId] = socket.id;
  }
  io.emit("getOnlineUsers", Object.keys(userSocketmap));

  socket.on("disconnect", () => {
    if (userId) {
      delete userSocketmap[userId];
    }
    io.emit("getOnlineUsers", Object.keys(userSocketmap));
  });
});

export { app, server, io, getReciverSocketId };