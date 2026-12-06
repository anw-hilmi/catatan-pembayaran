import { useCallback, useEffect, useRef, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import { authApi, getAuthSession, setAuthSession, userApi } from "./utils/api";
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
import AuthenticatedLayout from "./components/layouts/AuthenticatedLayout";
import DashboardLayout from "./components/layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { clearCachedData } from "./utils/dataCache";

function ResetPasswordRoute({ showToast, onSuccessReset }) {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state?.email || !state?.otp) {
    return <Navigate to="/forgot-password" replace />;
  }

  return (
    <ResetPasswordPage
      email={state.email}
      otp={state.otp}
      onSuccessReset={onSuccessReset}
      onBackToLogin={() => navigate("/login")}
      showToast={showToast}
    />
  );
}

function DashboardRoute() {
  const { transactions } = useOutletContext();
  return <DashboardPage transactions={transactions} />;
}

function InputRoute() {
  const navigate = useNavigate();
  const { transactions, createPayment, showToast } = useOutletContext();

  const handleCreatePayment = async (payload) => {
    const created = await createPayment(payload);
    if (created) navigate("/dashboard");
  };

  return (
    <InputPage
      transactions={transactions}
      onCreatePayment={handleCreatePayment}
      showToast={showToast}
    />
  );
}

function ReportRoute({ currentUser }) {
  const { transactionId } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  const {
    transactions,
    isDataLoaded,
    updateTransaction,
    openDeleteModal,
    showToast,
  } = useOutletContext();
  const transaction = transactions.find(
    (item) => String(item.id) === transactionId,
  );
  const isEditing = Boolean(transactionId);

  if (isEditing && !transaction && isDataLoaded) {
    return <Navigate to="/catatan" replace />;
  }
  if (
    isEditing &&
    transaction &&
    transaction.createdByUserId !== currentUser.id
  ) {
    return <Navigate to={`/catatan${search}`} replace />;
  }

  const handleSaveEdit = async (updatedTransaction) => {
    const saved = await updateTransaction(updatedTransaction);
    if (saved) navigate(`/catatan${search}`);
  };

  return (
    <>
      <ReportPage
        transactions={transactions}
        currentUser={currentUser}
        onViewTransaction={(item) =>
          navigate(`/transaksi/${encodeURIComponent(item.id)}${search}`)
        }
        onEditTransaction={(item) =>
          navigate(`/catatan/${encodeURIComponent(item.id)}/edit${search}`)
        }
        onDeleteTransaction={openDeleteModal}
        showToast={showToast}
      />
      {isEditing && transaction && (
        <EditTransactionModal
          transaction={transaction}
          onClose={() => navigate(`/catatan${search}`)}
          onSave={handleSaveEdit}
          showToast={showToast}
        />
      )}
    </>
  );
}

function HistoryRoute({ currentUser }) {
  const {
    deletedTransactions,
    openRestoreModal,
    openRestoreAllModal,
    openPermanentDeleteModal,
    openEmptyHistoryModal,
  } = useOutletContext();

  return (
    <HistoryPage
      deletedTransactions={deletedTransactions}
      currentUser={currentUser}
      onRestoreTransaction={openRestoreModal}
      onRestoreAll={openRestoreAllModal}
      onPermanentDeleteTransaction={openPermanentDeleteModal}
      onEmptyHistory={openEmptyHistoryModal}
    />
  );
}

export default function App() {
  const navigate = useNavigate();
  const [auth, setAuth] = useState(() => {
    const session = getAuthSession();
    return { session, isLoading: Boolean(session) };
  });
  const currentUser = auth.session?.user || null;
  const [toasts, setToasts] = useState([]);
  const sessionVerification = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    const handleSessionUpdated = (event) => {
      setAuth((current) =>
        current.session ? { session: event.detail, isLoading: false } : current,
      );
    };
    const handleSessionExpired = () => {
      clearCachedData();
      setAuthSession(null);
      setAuth({ session: null, isLoading: false });
      navigate("/login", { replace: true });
    };

    window.addEventListener("auth:session-updated", handleSessionUpdated);
    window.addEventListener("auth:session-expired", handleSessionExpired);
    return () => {
      window.removeEventListener("auth:session-updated", handleSessionUpdated);
      window.removeEventListener("auth:session-expired", handleSessionExpired);
    };
  }, [navigate]);

  useEffect(() => {
    const savedSession = getAuthSession();
    if (!savedSession) return undefined;

    let isMounted = true;
    if (!sessionVerification.current) {
      sessionVerification.current = userApi.getProfile();
    }

    const verifySession = async () => {
      try {
        const user = await sessionVerification.current;
        if (!isMounted) return;

        const verifiedSession = { ...(getAuthSession() || savedSession), user };
        setAuthSession(verifiedSession);
        setAuth({ session: verifiedSession, isLoading: false });
      } catch (error) {
        if (!isMounted) return;

        clearCachedData();
        setAuthSession(null);
        setAuth({ session: null, isLoading: false });
        showToast(error.message, "error");
      }
    };

    verifySession();
    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const handleLoginSuccess = (session) => {
    clearCachedData();
    setAuthSession(session);
    setAuth({ session, isLoading: false });
    navigate("/");
    showToast(`Selamat datang, ${session.user.username}!`);
  };

  const updateSessionUser = (user) => {
    const session = getAuthSession() || auth.session;
    if (
      session?.user?.id !== user.id ||
      session?.user?.role !== user.role ||
      session?.user?.username !== user.username
    ) {
      clearCachedData();
    }
    const updatedSession = { ...session, user };
    setAuthSession(updatedSession);
    setAuth({ session: updatedSession, isLoading: false });
  };

  const handleUpdateProfile = async (payload) => {
    try {
      const user = await userApi.updateMe({
        email: payload.email,
        username: payload.username,
        password: payload.password || "",
      });
      updateSessionUser(user);
      showToast("Profil berhasil diperbarui!");
      return true;
    } catch (error) {
      showToast(error.message, "error");
      return false;
    }
  };

  const handleLogout = async () => {
    try {
      const session = getAuthSession() || auth.session;
      if (session?.refreshToken) {
        await authApi.logout(session.refreshToken);
      }
    } catch {
      // Abaikan jika token sudah kedaluwarsa.
    } finally {
      clearCachedData();
      setAuthSession(null);
      setAuth({ session: null, isLoading: false });
      navigate("/login");
      showToast("Anda telah keluar dari sistem.");
    }
  };

  if (auth.isLoading) {
    return (
      <>
        <ToastContainer toasts={toasts} />
        <div className="min-h-screen bg-canvas flex items-center justify-center text-sm text-ink-secondary">
          Memeriksa sesi login...
        </div>
      </>
    );
  }

  if (!currentUser) {
    return (
      <>
        <ToastContainer toasts={toasts} />
        <Routes>
          <Route
            path="/login"
            element={
              <LoginPage
                onLoginSuccess={handleLoginSuccess}
                onForgotPassword={() => navigate("/forgot-password")}
                showToast={showToast}
              />
            }
          />
          <Route
            path="/forgot-password"
            element={
              <VerifyEmailPage
                onVerified={({ email, otp }) =>
                  navigate("/reset-password", { state: { email, otp } })
                }
                onBackToLogin={() => navigate("/login")}
                showToast={showToast}
              />
            }
          />
          <Route
            path="/reset-password"
            element={
              <ResetPasswordRoute
                showToast={showToast}
                onSuccessReset={() => {
                  navigate("/login", { replace: true });
                  showToast(
                    "Sandi berhasil diperbarui! Silakan login kembali.",
                  );
                }}
              />
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </>
    );
  }

  if (currentUser.role === "guru") {
    return (
      <>
        <ToastContainer toasts={toasts} />
        <Routes>
          <Route
            element={
              <ProtectedRoute
                currentUser={currentUser}
                allowedRoles={["guru"]}
              />
            }
          >
            <Route
              path="/"
              element={
                <GuruPage
                  currentUser={currentUser}
                  onUpdateAccount={handleUpdateProfile}
                  onLogout={handleLogout}
                  showToast={showToast}
                />
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <ToastContainer toasts={toasts} />
      <Routes>
        <Route
          element={
            <ProtectedRoute
              currentUser={currentUser}
              allowedRoles={["admin", "bendahara"]}
            />
          }
        >
          <Route
            element={
              <AuthenticatedLayout
                currentUser={currentUser}
                onLogout={handleLogout}
              />
            }
          >
            <Route
              element={
                <DashboardLayout
                  currentUser={currentUser}
                  showToast={showToast}
                />
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardRoute />} />
              <Route path="input" element={<InputRoute />} />
              <Route
                path="catatan"
                element={<ReportRoute currentUser={currentUser} />}
              />
              <Route
                path="catatan/:transactionId/edit"
                element={<ReportRoute currentUser={currentUser} />}
              />
              <Route
                path="riwayat"
                element={<HistoryRoute currentUser={currentUser} />}
              />
              <Route
                path="history"
                element={<Navigate to="/riwayat?status=deleted" replace />}
              />
            </Route>
            <Route
              element={
                <ProtectedRoute
                  currentUser={currentUser}
                  allowedRoles={["admin"]}
                />
              }
            >
              <Route
                path="akun"
                element={
                  <ManageAccountsPage
                    currentUser={currentUser}
                    onCurrentUserUpdated={updateSessionUser}
                    showToast={showToast}
                  />
                }
              >
                <Route index element={null} />
                <Route path="tambah" element={null} />
                <Route path=":accountId/edit" element={null} />
              </Route>
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
