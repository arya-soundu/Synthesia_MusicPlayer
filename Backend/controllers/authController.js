import User from "../models/userModel.js";
import imagekit from "../config/imagekit.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import crypto from "crypto";
import { sendMail } from "../utils/sendEmail.js";
dotenv.config();

const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const signup = async (req, res) => {
  try {
    const { username, email, password, avatar } = req.body;
    //res.status(200).json({ message: "Signup successful" });
    //Check data is correct or not
    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    //Check user already exists
    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    let avatarUrl = "";
    if (avatar) {
      //Upload avatar to ImageKit
      const uploadresonse = await imagekit.upload({
        file: avatar,
        fileName: `avatar${Date.now()}_avatar.jpg`,
        folder: "/avatars/",
      });
      avatarUrl = uploadresonse.url;
    }

    //Create new user
    const user = await User.create({
      username,
      email,
      password,
      avatar: avatarUrl,
    });

    const token = createToken(user._id);

    res.status(201).json({
      message: "User created successfully",
      user: {
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        id: user._id,
      },
      token,
    });
    //Save user to database
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Signup Error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = createToken(user._id);
    res.status(200).json({
      message: "Login successful",
      user: {
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        id: user._id,
      },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login Error" });
  }
};

//Protected controller
const getMe = async (req, res) => {
  if (!req.user) {
    return res
      .status(401)
      .json({ message: "Not Authorized! User not found!!" });
  }
  res.status(200).json({ message: "You are authorized", user: req.user });
};

const forgotPassword = async (req, res) => {
  // Implementation for forgot password
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User does not exist" });
    }

    //Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    //Hash the token before saving to database
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordTokenExpires = Date.now() + 10 * 60 * 1000; //10 minutes
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    //Send email to user with reset link (Implementation of email sending is omitted)
    //...
    await sendMail({
      to: user.email,
      subject: "Password Reset",
      html: `
        <h3>Password Reset</h3>
        <p>You requested a password reset</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link will expire in 10 minutes</p>
        `,
    });

    res.status(200).json({
      message: "Password reset link sent to your email",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res
      .status(500)
      .json({ message: "Something went wrong..Forgot Password Error" });
  }
};

//Reset Password
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be atleast 6 characters" });
    }
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordTokenExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Token is invalid or expired.." });

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordTokenExpires = undefined;
    await user.save();

    res.status(200).json({ message: "Password Updated successfully..." });
  } catch (error) {
    console.error("Reset password error", error.message);
    res.status(500).json({ message: "Something went wrong" });
  }
};

const editProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!userId) {
      return res.status(401).json({ message: "Not authorized" });
    }
    const { username, email, avatar, currentPassword, newPassword } = req.body;
    const user = await User.findById(userId);

    if (username) user.username = username;
    if (email) user.email = email;

    if (currentPassword || newPassword) {
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "All fields are required" });
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res
          .status(400)
          .json({ message: "Current password is incorrect" });
      }
      if (newPassword.length < 6) {
        return res
          .status(400)
          .json({ message: "New password must be atleast 6 characters" });
      }
      user.password = newPassword;
    }

    if (avatar) {
      //Upload new avatar to ImageKit
      const uploadResponse = await imagekit.upload({
        file: avatar,
        fileName: `avatar${Date.now()}_avatar.jpg`,
        folder: "/avatars/",
      });
      user.avatar = uploadResponse.url;
    }

    await user.save();

    return res.status(200).json({
      user: {
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        id: user._id,
      },
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Error editing profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export { signup, login, getMe, forgotPassword, resetPassword, editProfile };
