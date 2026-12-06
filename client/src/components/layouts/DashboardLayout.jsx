import { useCallback, useEffect, useState } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { transactionApi } from "../../utils/api";
import {
  DATA_CACHE_KEYS,
  fetchCachedData,
  getCachedData,
  hasCachedData,
  setCachedData,
  updateCachedData,
} from "../../utils/dataCache";
import HapusTransactionModal from "../modals/HapusTransactionModal";
import RestoreTransactionModal from "../modals/PemulihanTransactionModal";

const loadActiveTransactions = () =>
  fetchCachedData(DATA_CACHE_KEYS.activeTransactions, transactionApi.getActive);

const loadDeletedTransactions = () =>
  fetchCachedData(DATA_CACHE_KEYS.deletedTransactions, transactionApi.getDeleted);

export default function DashboardLayout({ currentUser, showToast }) {
  const { setDeletedCount } = useOutletContext();
  const [transactions, setTransactions] = useState(
    () => getCachedData(DATA_CACHE_KEYS.activeTransactions) ?? [],
  );
  const [deletedTransactions, setDeletedTransactions] = useState(
    () => getCachedData(DATA_CACHE_KEYS.deletedTransactions) ?? [],
  );
  const [isDataLoaded, setIsDataLoaded] = useState(
    () =>
      hasCachedData(DATA_CACHE_KEYS.activeTransactions) &&
      hasCachedData(DATA_CACHE_KEYS.deletedTransactions),
  );
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    transaction: null,
    bulkCount: 0,
    isPermanent: false,
  });
  const [restoreModal, setRestoreModal] = useState({
    isOpen: false,
    transaction: null,
    bulkCount: 0,
  });

  const refreshTransactions = useCallback(async () => {
    try {
      const [activeData, trashData] = await Promise.all([
        transactionApi.getActive(),
        transactionApi.getDeleted(),
      ]);
      const active = activeData || [];
      const deleted = trashData || [];
      setCachedData(DATA_CACHE_KEYS.activeTransactions, active);
      setCachedData(DATA_CACHE_KEYS.deletedTransactions, deleted);
      setTransactions(active);
      setDeletedTransactions(deleted);
      setDeletedCount(deleted.length);
      return true;
    } catch (error) {
      showToast(error.message, "error");
      return false;
    } finally {
      setIsDataLoaded(true);
    }
  }, [setDeletedCount, showToast]);

  useEffect(() => {
    let isMounted = true;

    const loadTransactions = async () => {
      try {
        const [activeData, trashData] = await Promise.all([
          loadActiveTransactions(),
          loadDeletedTransactions(),
        ]);
        if (isMounted) {
          const active =
            getCachedData(DATA_CACHE_KEYS.activeTransactions) ??
            activeData ??
            [];
          const deleted =
            getCachedData(DATA_CACHE_KEYS.deletedTransactions) ??
            trashData ??
            [];
          setTransactions(active);
          setDeletedTransactions(deleted);
          setDeletedCount(deleted.length);
        }
      } catch (error) {
        if (isMounted) showToast(error.message, "error");
      } finally {
        if (isMounted) setIsDataLoaded(true);
      }
    };

    loadTransactions();
    return () => {
      isMounted = false;
    };
  }, [setDeletedCount, showToast]);

  const createPayment = async (payload) => {
    try {
      const currentTransactions = await loadActiveTransactions();
      const created = await transactionApi.create(payload);
      const updated = updateCachedData(
        DATA_CACHE_KEYS.activeTransactions,
        (current) =>
          current.some((item) => item.id === created.id)
            ? current
            : [created, ...current],
        currentTransactions,
      );
      setTransactions(updated);
      showToast(`Pembayaran ${payload.category} berhasil dicatat!`);
      return true;
    } catch (error) {
      showToast(error.message, "error");
      return false;
    }
  };

  const updateTransaction = async (updatedTransaction) => {
    try {
      const body = {
        academicYear: updatedTransaction.academicYear,
        unit: updatedTransaction.unit,
        studentName: updatedTransaction.studentName,
        studentClass: updatedTransaction.studentClass,
        month: updatedTransaction.month,
        week: updatedTransaction.week,
        category: updatedTransaction.category,
        amount: updatedTransaction.amount,
        date: updatedTransaction.date,
        note: updatedTransaction.note,
      };
      const updated = await transactionApi.update(updatedTransaction.id, body);
      const next = updateCachedData(
        DATA_CACHE_KEYS.activeTransactions,
        (current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        transactions,
      );
      setTransactions(next);
      showToast("Perubahan transaksi berhasil disimpan!");
      return true;
    } catch (error) {
      showToast(error.message, "error");
      return false;
    }
  };

  const openDeleteModal = (transaction) => {
    setDeleteModal({
      isOpen: true,
      transaction,
      bulkCount: 0,
      isPermanent: false,
    });
  };

  const openPermanentDeleteModal = (transaction) => {
    setDeleteModal({
      isOpen: true,
      transaction,
      bulkCount: 0,
      isPermanent: true,
    });
  };

  const openEmptyHistoryModal = (bulkCount = 0) => {
    setDeleteModal({
      isOpen: true,
      transaction: null,
      bulkCount,
      isPermanent: true,
    });
  };

  const confirmDelete = async () => {
    const { transaction, bulkCount, isPermanent } = deleteModal;
    try {
      if (isPermanent) {
        if (bulkCount > 0 && !transaction) {
          await transactionApi.emptyTrash();
          const nextDeleted = updateCachedData(
            DATA_CACHE_KEYS.deletedTransactions,
            (current) =>
              current.filter(
                (item) => item.createdByUserId !== currentUser.id,
              ),
            deletedTransactions,
          );
          setDeletedTransactions(nextDeleted);
          setDeletedCount(nextDeleted.length);
          showToast("Riwayat transaksi yang Anda catat telah dikosongkan.");
        } else if (transaction) {
          await transactionApi.permanentDelete(transaction.id);
          const next = updateCachedData(
            DATA_CACHE_KEYS.deletedTransactions,
            (current) => current.filter((item) => item.id !== transaction.id),
            deletedTransactions,
          );
          setDeletedTransactions(next);
          setDeletedCount((count) => Math.max(0, count - 1));
          showToast("Transaksi dihapus secara permanen.");
        }
      } else if (transaction) {
        const deleted = await transactionApi.softDelete(transaction.id);
        const nextActive = updateCachedData(
          DATA_CACHE_KEYS.activeTransactions,
          (current) => current.filter((item) => item.id !== transaction.id),
          transactions,
        );
        const nextDeleted = updateCachedData(
          DATA_CACHE_KEYS.deletedTransactions,
          (current) => [deleted, ...current],
          deletedTransactions,
        );
        setTransactions(nextActive);
        setDeletedTransactions(nextDeleted);
        setDeletedCount((count) => count + 1);
        showToast("Transaksi dipindahkan ke Riwayat Terhapus.");
      }
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setDeleteModal((current) => ({ ...current, isOpen: false }));
    }
  };

  const openRestoreModal = (transaction) => {
    setRestoreModal({ isOpen: true, transaction, bulkCount: 0 });
  };

  const openRestoreAllModal = (bulkCount = 0) => {
    setRestoreModal({
      isOpen: true,
      transaction: null,
      bulkCount,
    });
  };

  const confirmRestore = async () => {
    const { transaction, bulkCount } = restoreModal;
    try {
      if (bulkCount > 0 && !transaction) {
        await transactionApi.restoreAll();
        const refreshed = await refreshTransactions();
        if (refreshed)
          showToast("Transaksi yang Anda catat berhasil dipulihkan!");
      } else if (transaction) {
        const restored = await transactionApi.restore(transaction.id);
        const nextDeleted = updateCachedData(
          DATA_CACHE_KEYS.deletedTransactions,
          (current) => current.filter((item) => item.id !== transaction.id),
          deletedTransactions,
        );
        const nextActive = updateCachedData(
          DATA_CACHE_KEYS.activeTransactions,
          (current) => [restored, ...current],
          transactions,
        );
        setDeletedTransactions(nextDeleted);
        setDeletedCount((count) => Math.max(0, count - 1));
        setTransactions(nextActive);
        showToast(`Transaksi ${transaction.studentName} berhasil dipulihkan!`);
      }
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setRestoreModal((current) => ({ ...current, isOpen: false }));
    }
  };

  return (
    <>
      <Outlet
        context={{
          transactions,
          deletedTransactions,
          isDataLoaded,
          showToast,
          createPayment,
          updateTransaction,
          openDeleteModal,
          openRestoreModal,
          openRestoreAllModal,
          openPermanentDeleteModal,
          openEmptyHistoryModal,
        }}
      />

      <HapusTransactionModal
        isOpen={deleteModal.isOpen}
        transaction={deleteModal.transaction}
        bulkCount={deleteModal.bulkCount}
        isPermanent={deleteModal.isPermanent}
        onClose={() =>
          setDeleteModal((current) => ({ ...current, isOpen: false }))
        }
        onConfirm={confirmDelete}
      />

      <RestoreTransactionModal
        isOpen={restoreModal.isOpen}
        transaction={restoreModal.transaction}
        bulkCount={restoreModal.bulkCount}
        onClose={() =>
          setRestoreModal((current) => ({ ...current, isOpen: false }))
        }
        onConfirm={confirmRestore}
      />
    </>
  );
}
