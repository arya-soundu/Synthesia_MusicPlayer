import express from "express";
import { signup } from "../controllers/authController.js";
import { login } from "../controllers/authController.js";
import { getMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { forgotPassword } from "../controllers/authController.js";
import { resetPassword } from "../controllers/authController.js";
import { editProfile } from "../controllers/authController.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/forgot-password/", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.patch("/profile", protect, editProfile);

export default router;
