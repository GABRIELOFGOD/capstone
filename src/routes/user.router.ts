import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { getProfile, updateProfile } from "../controller/user.controller";

const router = Router();
router.use(authenticate);
router.get("/me", getProfile);
router.patch("/me", updateProfile);
export default router;