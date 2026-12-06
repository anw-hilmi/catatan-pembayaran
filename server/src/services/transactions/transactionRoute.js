import { Router } from "express";
import TransactionController from "./transactionController.js";
import authenticateToken from "../../middlewares/authenticationMiddleware.js";
import authorizeRoles from "../../middlewares/authorizationMiddleware.js";
import validate from "../../middlewares/validateMiddleware.js";
import validateQuery from "../../middlewares/validateQueryMiddleware.js";
import {
  transactionPayloadSchema,
  transactionQuerySchema,
} from "./transactionValidator.js";

const router = Router();

router.use(authenticateToken);

// Semua role login bisa membaca transaksi (Guru otomatis dibatasi unit MI di controller)
router.get(
  "/",
  validateQuery(transactionQuerySchema),
  TransactionController.getTransactions,
);

// Hanya admin & bendahara yang bisa kelola transaksi
router.post(
  "/",
  authorizeRoles("admin", "bendahara"),
  validate(transactionPayloadSchema),
  TransactionController.createTransaction,
);
router.put(
  "/:id",
  authorizeRoles("admin", "bendahara"),
  validate(transactionPayloadSchema),
  TransactionController.updateTransaction,
);
router.delete(
  "/:id",
  authorizeRoles("admin", "bendahara"),
  TransactionController.softDeleteTransaction,
);
router.patch(
  "/restore-all",
  authorizeRoles("admin", "bendahara"),
  TransactionController.restoreAllTransactions,
);
router.patch(
  "/:id/restore",
  authorizeRoles("admin", "bendahara"),
  TransactionController.restoreTransaction,
);
router.delete(
  "/trash/empty",
  authorizeRoles("admin", "bendahara"),
  TransactionController.emptyTrash,
);
router.delete(
  "/:id/permanent",
  authorizeRoles("admin", "bendahara"),
  TransactionController.permanentDeleteTransaction,
);

export default router;
