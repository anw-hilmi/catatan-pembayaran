import { Router } from "express";
import UserController from "./userController.js";
import authenticateToken from "../../middlewares/authenticationMiddleware.js";
import validate from "../../middlewares/validateMiddleware.js";
import { updateProfileSchema } from "./userValidator.js";

const router = Router();

router.get("/me", authenticateToken, UserController.getMe);
router.put(
  "/me",
  authenticateToken,
  validate(updateProfileSchema),
  UserController.updateMe,
);

export default router;
