import crypto from "crypto";
import TransactionRepository from "./transactionRepository.js";
import NotFoundError from "../../exceptions/notFoundError.js";
import AuthorizationError from "../../exceptions/authorizationError.js";
import response from "../../utils/response.js";
import AuthRateLimitRepository from "../auth/authRateLimitRepository.js";

const requireTransactionOwner = async (id, userId) => {
  const transaction = await TransactionRepository.findById(id);
  if (!transaction) throw new NotFoundError("Transaksi tidak ditemukan");
  if (transaction.createdByUserId !== userId) {
    throw new AuthorizationError(
      "Anda hanya dapat mengelola transaksi yang Anda catat",
    );
  }
  return transaction;
};

const TransactionController = {
  async getTransactions(req, res, next) {
    try {
      const query = req.validatedQuery || {};
      const isGuru = req.user.role === "guru";

      const items = await TransactionRepository.findAll({
        academicYear: query.academicYear,
        unit: isGuru ? "MI" : query.unit,
        category: query.category,
        search: query.search,
        isDeleted: !isGuru && query.deleted === "true",
      });

      return response(res, 200, "Berhasil mengambil data transaksi", items);
    } catch (error) {
      next(error);
    }
  },

  async createTransaction(req, res, next) {
    try {
      const payload = req.validated;
      const year = new Date().getFullYear();
      const rand = String(Math.floor(1000 + Math.random() * 9000));

      const created = await TransactionRepository.create({
        ...payload,
        id: `trx-${crypto.randomUUID()}`,
        receiptNo: `KW-${year}-${rand}-${Date.now().toString().slice(-3)}`,
        createdByUserId: req.user.id,
      });

      return response(res, 201, "Transaksi berhasil disimpan", created);
    } catch (error) {
      next(error);
    }
  },

  async updateTransaction(req, res, next) {
    try {
      const { id } = req.params;
      await requireTransactionOwner(id, req.user.id);

      const updated = await TransactionRepository.update(
        id,
        req.validated,
        req.user.id,
      );
      if (!updated) throw new NotFoundError("Transaksi tidak ditemukan");

      return response(res, 200, "Transaksi berhasil diperbarui", updated);
    } catch (error) {
      next(error);
    }
  },

  async softDeleteTransaction(req, res, next) {
    try {
      const { id } = req.params;
      await requireTransactionOwner(id, req.user.id);
      const deleted = await TransactionRepository.softDelete(id, req.user.id);
      if (!deleted) throw new NotFoundError("Transaksi tidak ditemukan");

      return response(
        res,
        200,
        "Transaksi dipindahkan ke riwayat terhapus",
        deleted,
      );
    } catch (error) {
      next(error);
    }
  },

  async restoreTransaction(req, res, next) {
    try {
      const { id } = req.params;
      await requireTransactionOwner(id, req.user.id);
      const restored = await TransactionRepository.restore(id, req.user.id);
      if (!restored)
        throw new NotFoundError("Transaksi terhapus tidak ditemukan");

      return response(res, 200, "Transaksi berhasil dipulihkan", restored);
    } catch (error) {
      next(error);
    }
  },

  async restoreAllTransactions(req, res, next) {
    try {
      await TransactionRepository.restoreAll(req.user.id);
      return response(
        res,
        200,
        "Transaksi yang Anda catat berhasil dipulihkan",
        null,
      );
    } catch (error) {
      next(error);
    }
  },

  async permanentDeleteTransaction(req, res, next) {
    try {
      const { id } = req.params;
      await requireTransactionOwner(id, req.user.id);

      const deleted = await TransactionRepository.permanentDelete(
        id,
        req.user.id,
      );
      if (!deleted) throw new NotFoundError("Transaksi tidak ditemukan");
      return response(res, 200, "Transaksi dihapus permanen", null);
    } catch (error) {
      next(error);
    }
  },

  async emptyTrash(req, res, next) {
    try {
      await TransactionRepository.emptyTrash(req.user.id);
      return response(
        res,
        200,
        "Riwayat transaksi yang Anda catat berhasil dikosongkan",
        null,
      );
    } catch (error) {
      next(error);
    }
  },

  async cleanupExpiredTransactions(req, res, next) {
    try {
      const [deletedCount, expiredLoginBuckets] = await Promise.all([
        TransactionRepository.deleteExpiredSoftDeleted(),
        AuthRateLimitRepository.clearExpired(15 * 60 * 1000),
      ]);
      return response(res, 200, "Pembersihan transaksi selesai", {
        deletedCount,
        expiredLoginBuckets,
      });
    } catch (error) {
      next(error);
    }
  },
};

export default TransactionController;
