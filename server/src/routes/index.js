import { Router } from "express";
import authRoute from "../services/auth/authRoute.js";
import adminRoute from "../services/admin/adminRoute.js";
import userRoute from "../services/user/userRoute.js";
import transactionRoute from "../services/transactions/transactionRoute.js";

const router = Router();

router.use("/auth", authRoute);
router.use("/admin/accounts", adminRoute);
router.use("/users", userRoute);
router.use("/transactions", transactionRoute);

export default router;
