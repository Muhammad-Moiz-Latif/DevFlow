import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authController } from "./controllers";
import { upload } from "../../middlewares/multer";
import { verifyJWT } from "../../middlewares/verifyJWT";
import { validateBody } from "../../middlewares/dataValidation";
import { LoginSchema } from "../../schemas/login-schema";
export const router = Router();

// Throttle credential/OTP/email-sending endpoints (protects against brute force and email-quota abuse).
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts, please try again later" }
});

// REGISTRATION ENDPOINTS
router.post("/register", authLimiter, upload.single("image"), authController.registerUser);

router.post("/resend-verification", authLimiter, authController.resendVerificationToken);

router.post("/verify-email", authLimiter, authController.verifyEmailOTP);


// LOGIN ENDPOINTS
router.post("/login", authLimiter, validateBody(LoginSchema), authController.loginUser);

router.post("/forgot-password", authLimiter, authController.forgotPassword);

router.post("/reset-password", authLimiter, authController.resetPassword);


// GENERAL ENDPOINTS
router.get("/refresh-access-token", authController.refreshAccessToken);

router.get("/me", verifyJWT, authController.getMe);

router.post("/google", authController.handleGoogleVerification);

router.patch("/merge", authController.updateAUser);

router.get("/logout", authController.handleLogout);





