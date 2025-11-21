import User from "../models/User.js";
import authUser from "../middlewares/authUser.js";
import express from "express";
import { login, logout, register } from "../controllers/userController.js";

const userRouter = express.Router();

userRouter.post("/register", register);
userRouter.post("/login", login);
userRouter.get("/logout", authUser, logout);

// ✅ FIXED /is-auth route
userRouter.get("/is-auth", authUser, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password"); // exclude password
    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }
    res.json({ success: true, user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
});

export default userRouter;
