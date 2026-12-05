import { useState, useEffect, useMemo } from "react";
import {
  STORAGE_KEYS,
  INITIAL_ACCOUNTS,
  INITIAL_TRANSACTIONS,
} from "./constants/schoolConfig";
import ToastContainer from "./components/ToastContainer";
import Sidebar from "./components/Sidebar";
import EditTransactionModal from "./components/modals/EditTransactionModal";
import HapusTransactionModal from "./components/modals/HapusTransactionModal";
import PemulihanTransactionModal from "./components/modals/PemulihanTransactionModal";
import AccountFormModal from "./components/modals/AccountFormModal";
import DeleteAccountModal from "./components/modals/DeleteAccountModal";
import LoginPage from "./components/pages/LoginPage";
import DashboardPage from "./components/pages/DashboardPage";
import PaymentFormPage from "./components/pages/PaymentFormPage";
import ReportPage from "./components/pages/ReportPage";
import HistoryPage from "./components/pages/HistoryPage";
import ManageAccountsPage from "./components/pages/ManageAccountsPage";
import GuruPage from "./components/pages/GuruPage";
import VerifyEmailPage from "./components/pages/VerifyEmailPage";
import ResetPasswordPage from "./components/pages/ResetPasswordPage";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUTH);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
      return saved !== null ? JSON.parse(saved) : INITIAL_ACCOUNTS;
    } catch {
      return INITIAL_ACCOUNTS;
    }
  });

  const [authView, setAuthView] = useState("login"); // "login" | "verify-email" | "reset-password"
  const [resetTargetAccount, setResetTargetAccount] = useState(null);

  const handleResetPassword = (accountId, newPassword) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === accountId ? { ...acc, password: newPassword } : acc,
      ),
    );
    setResetTargetAccount(null);
    setAuthView("login");
    showToast("Sandi berhasil diperbarui! Silakan login kembali.");
  };

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      const parsed = saved !== null ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
      const now = Date.now();

      return parsed.filter(
        (t) =>
          !t.deletedAt ||
          now - new Date(t.deletedAt).getTime() <= THIRTY_DAYS_MS,
      );
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  });

  const [receiptCounter, setReceiptCounter] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECEIPT_COUNTER);
      return saved !== null ? Number(saved) : INITIAL_TRANSACTIONS.length + 1;
    } catch {
      return INITIAL_TRANSACTIONS.length + 1;
    }
  });

  const [editingTransaction, setEditingTransaction] = useState(null);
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

  const [accountModal, setAccountModal] = useState({
    isOpen: false,
    account: null,
  });
  const [deletingAccount, setDeletingAccount] = useState(null);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.AUTH);
      }
    } catch {
      // Abaikan jika storage penuh
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.TRANSACTIONS,
        JSON.stringify(transactions),
      );
    } catch {
      // Abaikan jika storage penuh
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.RECEIPT_COUNTER,
        String(receiptCounter),
      );
    } catch {
      // Abaikan jika storage penuh
    }
  }, [receiptCounter]);

  const activeTransactions = useMemo(
    () => transactions.filter((t) => !t.deletedAt),
    [transactions],
  );

  const deletedTransactions = useMemo(
    () => transactions.filter((t) => Boolean(t.deletedAt)),
    [transactions],
  );

  const showToast = (message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Auth Handlers
  const handleLoginSuccess = (account) => {
    setCurrentUser(account);
    setActiveTab("dashboard");
    showToast(`Selamat datang, ${account.username}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSidebarOpen(false);
    showToast("Anda telah keluar dari sistem.");
  };

  // Account Handlers
  const handleSaveAccount = (savedAccount) => {
    const exists = accounts.some((acc) => acc.id === savedAccount.id);

    if (exists) {
      const adminCount = accounts.filter((acc) => acc.role === "admin").length;
      const prevAcc = accounts.find((acc) => acc.id === savedAccount.id);
      if (
        prevAcc?.role === "admin" &&
        savedAccount.role !== "admin" &&
        adminCount <= 1
      ) {
        showToast("Minimal harus tersisa 1 akun Admin!", "error");
        return;
      }

      setAccounts((prev) =>
        prev.map((acc) => (acc.id === savedAccount.id ? savedAccount : acc)),
      );
      if (currentUser?.id === savedAccount.id) {
        setCurrentUser(savedAccount);
      }
      showToast("Data akun berhasil diperbarui!");
    } else {
      setAccounts((prev) => [...prev, savedAccount]);
      showToast("Akun baru berhasil ditambahkan!");
    }

    setAccountModal({ isOpen: false, account: null });
  };

  const handleConfirmDeleteAccount = () => {
    if (!deletingAccount) return;

    if (deletingAccount.id === currentUser?.id) {
      showToast("Tidak dapat menghapus akun yang sedang aktif login!", "error");
      setDeletingAccount(null);
      return;
    }

    const adminCount = accounts.filter((acc) => acc.role === "admin").length;
    if (deletingAccount.role === "admin" && adminCount <= 1) {
      showToast("Minimal harus tersisa 1 akun Admin!", "error");
      setDeletingAccount(null);
      return;
    }

    setAccounts((prev) => prev.filter((acc) => acc.id !== deletingAccount.id));
    setDeletingAccount(null);
    showToast("Akun berhasil dihapus.");
  };

  // Transaction Handlers
  const handleCreatePayment = (payload) => {
    const newTrx = {
      id: "trx-" + Date.now(),
      receiptNo: `KW-2026-${String(receiptCounter).padStart(4, "0")}`,
      ...payload,
      deletedAt: null,
    };
    setReceiptCounter((c) => c + 1);
    setTransactions((prev) => [...prev, newTrx]);
    showToast(`Pembayaran ${payload.category} berhasil dicatat!`);
  };

  const handleSaveEdit = (updatedTrx) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === updatedTrx.id ? updatedTrx : t)),
    );
    setEditingTransaction(null);
    showToast("Perubahan transaksi berhasil disimpan!");
  };

  const openSoftDeleteModal = (trx) => {
    setDeleteModal({
      isOpen: true,
      transaction: trx,
      bulkCount: 0,
      isPermanent: false,
    });
  };

  const openPermanentDeleteModal = (trx) => {
    setDeleteModal({
      isOpen: true,
      transaction: trx,
      bulkCount: 0,
      isPermanent: true,
    });
  };

  const openEmptyHistoryModal = () => {
    setDeleteModal({
      isOpen: true,
      transaction: null,
      bulkCount: deletedTransactions.length,
      isPermanent: true,
    });
  };

  const closeDeleteModal = () => {
    setDeleteModal((prev) => ({ ...prev, isOpen: false }));
  };

  const handleConfirmDelete = () => {
    const { transaction, bulkCount, isPermanent } = deleteModal;

    if (isPermanent) {
      if (bulkCount > 0 && !transaction) {
        setTransactions((prev) => prev.filter((t) => !t.deletedAt));
        showToast("Semua riwayat terhapus telah dikosongkan.");
      } else if (transaction) {
        setTransactions((prev) => prev.filter((t) => t.id !== transaction.id));
        showToast("Transaksi dihapus secara permanen.");
      }
    } else if (transaction) {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === transaction.id
            ? { ...t, deletedAt: new Date().toISOString() }
            : t,
        ),
      );
      showToast("Transaksi dipindahkan ke Riwayat Terhapus.");
    }

    closeDeleteModal();
  };

  const openRestoreModal = (trx) => {
    setRestoreModal({
      isOpen: true,
      transaction: trx,
      bulkCount: 0,
    });
  };

  const openRestoreAllModal = () => {
    setRestoreModal({
      isOpen: true,
      transaction: null,
      bulkCount: deletedTransactions.length,
    });
  };

  const closeRestoreModal = () => {
    setRestoreModal((prev) => ({ ...prev, isOpen: false }));
  };

  const handleConfirmRestore = () => {
    const { transaction, bulkCount } = restoreModal;

    if (bulkCount > 0 && !transaction) {
      setTransactions((prev) => prev.map((t) => ({ ...t, deletedAt: null })));
      showToast("Semua transaksi berhasil dipulihkan!");
    } else if (transaction) {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === transaction.id ? { ...t, deletedAt: null } : t,
        ),
      );
      showToast(`Transaksi ${transaction.studentName} berhasil dipulihkan!`);
    }

    closeRestoreModal();
  };

  if (!currentUser) {
    return (
      <>
        <ToastContainer toasts={toasts} />
        {authView === "verify-email" && (
          <VerifyEmailPage
            accounts={accounts}
            onVerified={(acc) => {
              setResetTargetAccount(acc);
              setAuthView("reset-password");
            }}
            onBackToLogin={() => setAuthView("login")}
            showToast={showToast}
          />
        )}

        {authView === "reset-password" && (
          <ResetPasswordPage
            account={resetTargetAccount}
            onSavePassword={handleResetPassword}
            onBackToLogin={() => {
              setResetTargetAccount(null);
              setAuthView("login");
            }}
            showToast={showToast}
          />
        )}

        {authView === "login" && (
          <LoginPage
            accounts={accounts}
            onLoginSuccess={handleLoginSuccess}
            onForgotPassword={() => setAuthView("verify-email")}
            showToast={showToast}
          />
        )}
      </>
    );
  }

  if (currentUser.role === "guru") {
    return (
      <>
        <ToastContainer toasts={toasts} />
        <GuruPage
          currentUser={currentUser}
          accounts={accounts}
          transactions={activeTransactions}
          onUpdateAccount={handleSaveAccount}
          onLogout={handleLogout}
          showToast={showToast}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink-primary flex flex-col lg:flex-row">
      <ToastContainer toasts={toasts} />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        deletedCount={deletedTransactions.length}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        {activeTab === "dashboard" && (
          <DashboardPage transactions={activeTransactions} />
        )}

        {activeTab === "transaksi" && (
          <PaymentFormPage
            onSubmitPayment={handleCreatePayment}
            showToast={showToast}
          />
        )}

        {activeTab === "laporan" && (
          <ReportPage
            transactions={activeTransactions}
            onEditTransaction={setEditingTransaction}
            onDeleteTransaction={openSoftDeleteModal}
            showToast={showToast}
          />
        )}

        {activeTab === "history" && (
          <HistoryPage
            deletedTransactions={deletedTransactions}
            onRestoreTransaction={openRestoreModal}
            onPermanentDeleteTransaction={openPermanentDeleteModal}
            onRestoreAll={openRestoreAllModal}
            onEmptyHistory={openEmptyHistoryModal}
          />
        )}

        {activeTab === "akun" && currentUser.role === "admin" && (
          <ManageAccountsPage
            accounts={accounts}
            onOpenAdd={() => setAccountModal({ isOpen: true, account: null })}
            onOpenEdit={(acc) =>
              setAccountModal({ isOpen: true, account: acc })
            }
            onOpenDelete={setDeletingAccount}
          />
        )}
      </main>

      <EditTransactionModal
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleSaveEdit}
        showToast={showToast}
      />

      <HapusTransactionModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        transaction={deleteModal.transaction}
        bulkCount={deleteModal.bulkCount}
        isPermanent={deleteModal.isPermanent}
      />

      <PemulihanTransactionModal
        isOpen={restoreModal.isOpen}
        onClose={closeRestoreModal}
        onConfirm={handleConfirmRestore}
        transaction={restoreModal.transaction}
        bulkCount={restoreModal.bulkCount}
      />

      <AccountFormModal
        isOpen={accountModal.isOpen}
        account={accountModal.account}
        accounts={accounts}
        onClose={() => setAccountModal({ isOpen: false, account: null })}
        onSave={handleSaveAccount}
        showToast={showToast}
      />

      <DeleteAccountModal
        account={deletingAccount}
        onClose={() => setDeletingAccount(null)}
        onConfirm={handleConfirmDeleteAccount}
      />
    </div>
  );
}
