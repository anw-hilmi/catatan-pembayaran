import { Router } from "express";
import TransactionController from "./transactionController.js";
import cronAuthenticationMiddleware from "../../middlewares/cronAuthenticationMiddleware.js";

const router = Router();

router.get(
  "/cleanup-transactions",
  cronAuthenticationMiddleware,
  TransactionController.cleanupExpiredTransactions,
);

export default router;
