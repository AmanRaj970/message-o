import User from "../models/user.model.js";
import Message from "../models/message.model.js";

export const mongoChats = {
  users: (id) => User.find({ _id: { $ne: id } }).select("-clerkId"),
  exists: (id) => User.exists({ _id: id }),
  create: (data) => Message.create(data),
  history: (me, peer) => Message.find({
    $or: [{ senderId: me, receiverId: peer }, { senderId: peer, receiverId: me }],
  }).sort({ createdAt: 1, _id: 1 }),
  conversations: (loggedInUserId) =>
    Message.aggregate([
      // 1. Keep only the messages I sent or received.
      { $match: { $or: [{ senderId: loggedInUserId }, { receiverId: loggedInUserId }] } },
      // 2. Collapse them into one row per chat partner, noting our latest message time.
      {
        $group: {
          // The partner is the other person on the message (not me).
          _id: { $cond: [{ $eq: ["$senderId", loggedInUserId] }, "$receiverId", "$senderId"] },
          lastMessageAt: { $max: "$createdAt" },
        },
      },
      // 3. Put the most recent conversation at the top.
      { $sort: { lastMessageAt: -1 } },
      // 4. Look up each partner's user profile (comes back as an array).
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
      // 5. Pull that profile out of the array and make it the document.
      { $unwind: "$user" },
      { $replaceRoot: { newRoot: "$user" } },
      // 6. Hide the private clerkId field from the result.
      { $project: { clerkId: 0 } },
    ]),
};
