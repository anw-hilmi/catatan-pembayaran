import { Router } from "express";
import AdminController from "./adminController.js";
import authenticateToken from "../../middlewares/authenticationMiddleware.js";
import authorizeRoles from "../../middlewares/authorizationMiddleware.js";
import validate from "../../middlewares/validateMiddleware.js";
import { createAccountSchema, updateAccountSchema } from "./adminValidator.js";

const router = Router();

router.use(authenticateToken, authorizeRoles("admin"));

router.get("/", AdminController.getAccounts);
router.post("/", validate(createAccountSchema), AdminController.createAccount);
router.put(
  "/:id",
  validate(updateAccountSchema),
  AdminController.updateAccount,
);
router.delete("/:id", AdminController.deleteAccount);

export default router;
