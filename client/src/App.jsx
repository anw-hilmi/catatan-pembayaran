import { useState, useEffect, useCallback } from "react";
import { LuMenu } from "react-icons/lu";
import {
  getAuthSession,
  setAuthSession,
  authApi,
  transactionApi,
  adminApi,
  userApi,
} from "./utils/api";
import Sidebar from "./components/Sidebar";
import ToastContainer from "./components/ToastContainer";
import LoginPage from "./components/pages/LoginPage";
import VerifyEmailPage from "./components/pages/VerifyEmailPage";
import ResetPasswordPage from "./components/pages/ResetPasswordPage";
import DashboardPage from "./components/pages/DashboardPage";
import InputPage from "./components/pages/PaymentFormPage";
import ReportPage from "./components/pages/ReportPage";
import HistoryPage from "./components/pages/HistoryPage";
import ManageAccountsPage from "./components/pages/ManageAccountsPage";
import GuruPage from "./components/pages/GuruPage";
import EditTransactionModal from "./components/modals/EditTransactionModal";
import HapusTransactionModal from "./components/modals/HapusTransactionModal";
import RestoreTransactionModal from "./components/modals/PemulihanTransactionModal";
import ManageAccountModal from "./components/modals/AccountFormModal";
import DeleteAccountModal from "./components/modals/DeleteAccountModal";

export default function App() {
  const [session, setSession] = useState(() => getAuthSession());
  const currentUser = session?.user || null;

  const [accounts, setAccounts] = useState([]);
  const [authView, setAuthView] = useState("login"); // "login" | "verify-email" | "reset-password"
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeTransactions, setActiveTransactions] = useState([]);
  const [deletedTransactions, setDeletedTransactions] = useState([]);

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

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const fetchAllData = useCallback(async () => {
    if (!currentUser) return;
    try {
      const activeData = await transactionApi.getActive();
      setActiveTransactions(activeData || []);

      if (currentUser.role !== "guru") {
        const trashData = await transactionApi.getDeleted();
        setDeletedTransactions(trashData || []);
      }

      if (currentUser.role === "admin") {
        const accData = await adminApi.getAccounts();
        setAccounts(accData || []);
      }
    } catch (error) {
      showToast(error.message, "error");
    }
  }, [currentUser, showToast]);

  useEffect(() => {
    if (!currentUser) return;

    let isMounted = true;

    const loadInitialData = async () => {
      try {
        const activeData = await transactionApi.getActive();
        if (isMounted) setActiveTransactions(activeData || []);

        if (currentUser.role !== "guru") {
          const trashData = await transactionApi.getDeleted();
          if (isMounted) setDeletedTransactions(trashData || []);
        }

        if (currentUser.role === "admin") {
          const accData = await adminApi.getAccounts();
          if (isMounted) setAccounts(accData || []);
        }
      } catch (error) {
        if (isMounted) showToast(error.message, "error");
      }
    };

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, [currentUser, showToast]);

  // Auth Handlers
  const handleLoginSuccess = (authData) => {
    setAuthSession(authData);
    setSession(authData);
    setActiveTab("dashboard");
    showToast(`Selamat datang, ${authData.user.username}!`);
  };

  const handleLogout = async () => {
    try {
      if (session?.refreshToken) {
        await authApi.logout(session.refreshToken);
      }
    } catch {
      // Abaikan jika token sudah kedaluwarsa
    } finally {
      setAuthSession(null);
      setSession(null);
      setAccounts([]);
      setActiveTransactions([]);
      setDeletedTransactions([]);
      setSidebarOpen(false);
      showToast("Anda telah keluar dari sistem.");
    }
  };

  // Account Handlers (Admin & Profil Sendiri)
  const handleSaveAccount = async (savedAccount) => {
    try {
      const isEdit = Boolean(savedAccount.id);

      if (currentUser.role !== "admin" && savedAccount.id === currentUser.id) {
        const updatedUser = await userApi.updateMe({
          email: savedAccount.email,
          username: savedAccount.username,
          password: savedAccount.password || "",
        });
        const nextSession = { ...session, user: updatedUser };
        setAuthSession(nextSession);
        setSession(nextSession);
        showToast("Profil berhasil diperbarui!");
        return;
      }

      if (isEdit) {
        const adminCount = accounts.filter(
          (acc) => acc.role === "admin",
        ).length;
        const prevAcc = accounts.find((acc) => acc.id === savedAccount.id);
        if (
          prevAcc?.role === "admin" &&
          savedAccount.role !== "admin" &&
          adminCount <= 1
        ) {
          showToast("Minimal harus tersisa 1 akun Admin!", "error");
          return;
        }

        const updated = await adminApi.updateAccount(savedAccount.id, {
          role: savedAccount.role,
          email: savedAccount.email,
          username: savedAccount.username,
          password: savedAccount.password || "",
        });
        setAccounts((prev) =>
          prev.map((acc) => (acc.id === updated.id ? updated : acc)),
        );
        if (currentUser?.id === updated.id) {
          const nextSession = { ...session, user: updated };
          setAuthSession(nextSession);
          setSession(nextSession);
        }
        showToast("Data akun berhasil diperbarui!");
      } else {
        const created = await adminApi.createAccount({
          role: savedAccount.role,
          email: savedAccount.email,
          username: savedAccount.username,
          password: savedAccount.password,
        });
        setAccounts((prev) => [...prev, created]);
        showToast("Akun baru berhasil ditambahkan!");
      }

      setAccountModal({ isOpen: false, account: null });
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const handleConfirmDeleteAccount = async () => {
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

    try {
      await adminApi.deleteAccount(deletingAccount.id);
      setAccounts((prev) =>
        prev.filter((acc) => acc.id !== deletingAccount.id),
      );
      showToast("Akun berhasil dihapus.");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setDeletingAccount(null);
    }
  };

  // Transaction Handlers
  const handleCreatePayment = async (payload) => {
    try {
      const created = await transactionApi.create(payload);
      setActiveTransactions((prev) => [created, ...prev]);
      showToast(`Pembayaran ${payload.category} berhasil dicatat!`);
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const handleSaveEdit = async (updatedTrx) => {
    try {
      const body = {
        academicYear: updatedTrx.academicYear,
        unit: updatedTrx.unit,
        studentName: updatedTrx.studentName,
        studentClass: updatedTrx.studentClass,
        payerName: updatedTrx.payerName,
        category: updatedTrx.category,
        amount: updatedTrx.amount,
        date: updatedTrx.date,
        note: updatedTrx.note,
      };
      const updated = await transactionApi.update(updatedTrx.id, body);
      setActiveTransactions((prev) =>
        prev.map((t) => (t.id === updatedTrx.id ? updated : t)),
      );
      setEditingTransaction(null);
      showToast("Perubahan transaksi berhasil disimpan!");
    } catch (error) {
      showToast(error.message, "error");
    }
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

  const handleConfirmDelete = async () => {
    const { transaction, bulkCount, isPermanent } = deleteModal;
    try {
      if (isPermanent) {
        if (bulkCount > 0 && !transaction) {
          await transactionApi.emptyTrash();
          setDeletedTransactions([]);
          showToast("Semua riwayat terhapus telah dikosongkan.");
        } else if (transaction) {
          await transactionApi.permanentDelete(transaction.id);
          setDeletedTransactions((prev) =>
            prev.filter((t) => t.id !== transaction.id),
          );
          showToast("Transaksi dihapus secara permanen.");
        }
      } else if (transaction) {
        const deleted = await transactionApi.softDelete(transaction.id);
        setActiveTransactions((prev) =>
          prev.filter((t) => t.id !== transaction.id),
        );
        setDeletedTransactions((prev) => [deleted, ...prev]);
        showToast("Transaksi dipindahkan ke Riwayat Terhapus.");
      }
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      closeDeleteModal();
    }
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

  const handleConfirmRestore = async () => {
    const { transaction, bulkCount } = restoreModal;
    try {
      if (bulkCount > 0 && !transaction) {
        await transactionApi.restoreAll();
        await fetchAllData();
        showToast("Semua transaksi berhasil dipulihkan!");
      } else if (transaction) {
        const restored = await transactionApi.restore(transaction.id);
        setDeletedTransactions((prev) =>
          prev.filter((t) => t.id !== transaction.id),
        );
        setActiveTransactions((prev) => [restored, ...prev]);
        showToast(`Transaksi ${transaction.studentName} berhasil dipulihkan!`);
      }
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      closeRestoreModal();
    }
  };

  if (!currentUser) {
    return (
      <>
        <ToastContainer toasts={toasts} />
        {authView === "verify-email" && (
          <VerifyEmailPage
            onVerified={({ email, otp }) => {
              setResetEmail(email);
              setResetOtp(otp);
              setAuthView("reset-password");
            }}
            onBackToLogin={() => setAuthView("login")}
            showToast={showToast}
          />
        )}

        {authView === "reset-password" && (
          <ResetPasswordPage
            email={resetEmail}
            otp={resetOtp}
            onSuccessReset={() => {
              setResetEmail("");
              setResetOtp("");
              setAuthView("login");
              showToast("Sandi berhasil diperbarui! Silakan login kembali.");
            }}
            onBackToLogin={() => {
              setResetEmail("");
              setResetOtp("");
              setAuthView("login");
            }}
            showToast={showToast}
          />
        )}

        {authView === "login" && (
          <LoginPage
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
          transactions={activeTransactions}
          onUpdateAccount={handleSaveAccount}
          onLogout={handleLogout}
          showToast={showToast}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex">
      <ToastContainer toasts={toasts} />

      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        deletedCount={deletedTransactions.length}
        currentUser={currentUser}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-20 bg-surface/90 backdrop-blur-md border-b border-line px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl border border-line text-ink-secondary hover:bg-surface-subtle"
          >
            <LuMenu className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-sm text-ink-primary">
            SIMKEU MI & TK
          </span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "dashboard" && (
            <DashboardPage
              transactions={activeTransactions}
              onNavigateInput={() => setActiveTab("input")}
            />
          )}

          {activeTab === "input" && (
            <InputPage
              transactions={activeTransactions}
              onCreatePayment={handleCreatePayment}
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
              onRestoreAll={openRestoreAllModal}
              onPermanentDeleteTransaction={openPermanentDeleteModal}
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
      </div>

      <EditTransactionModal
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleSaveEdit}
      />

      <HapusTransactionModal
        isOpen={deleteModal.isOpen}
        transaction={deleteModal.transaction}
        bulkCount={deleteModal.bulkCount}
        isPermanent={deleteModal.isPermanent}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
      />

      <RestoreTransactionModal
        isOpen={restoreModal.isOpen}
        transaction={restoreModal.transaction}
        bulkCount={restoreModal.bulkCount}
        onClose={closeRestoreModal}
        onConfirm={handleConfirmRestore}
      />

      {currentUser.role === "admin" && (
        <>
          <ManageAccountModal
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
        </>
      )}
    </div>
  );
}
