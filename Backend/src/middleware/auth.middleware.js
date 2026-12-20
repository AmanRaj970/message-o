import { clerkClient, getAuth } from "@clerk/express";
import User from "../models/user.model.js";

export async function protectRoute(req, res, next) {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    let user = await User.findOne({ clerkId: userId });

    if (!user) {
      const profile = await clerkClient.users.getUser(userId);
      const email = profile.primaryEmailAddress?.emailAddress;
      if (!email) return res.status(422).json({ message: "An email address is required" });
      user = await User.findOneAndUpdate(
        { clerkId: userId },
        { $setOnInsert: { email, fullName: profile.fullName || profile.username || email.split("@")[0], profilePic: profile.imageUrl } },
        { upsert: true, new: true },
      );
    }

    req.user = user;

    next();
  } catch (error) {
    console.error("Error in protectRoute middleware:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}