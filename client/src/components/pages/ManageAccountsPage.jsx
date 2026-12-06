import { useState, useMemo, useEffect } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { FaUserPlus, FaPenToSquare, FaTrashCan } from "react-icons/fa6";
import PageHeader from "../PageHeader";
import FilterBar from "../FilterBar";
import Tabel, { Td } from "../Tabel";
import { adminApi } from "../../utils/api";
import AccountFormModal from "../modals/AccountFormModal";
import DeleteAccountModal from "../modals/DeleteAccountModal";
import useUrlFilters from "../../hooks/useUrlFilters";
import {
  DATA_CACHE_KEYS,
  clearCachedData,
  fetchCachedData,
  getCachedData,
  hasCachedData,
  updateCachedData,
} from "../../utils/dataCache";

const getAccounts = () =>
  fetchCachedData(DATA_CACHE_KEYS.accounts, async () => {
    const data = await adminApi.getUsers();
    if (!Array.isArray(data)) {
      throw new Error("Data akun yang diterima tidak valid.");
    }
    return data;
  });

export default function ManageAccountsPage({
  currentUser,
  onCurrentUserUpdated,
  showToast,
}) {
  const navigate = useNavigate();
  const { pathname, search: locationSearch } = useLocation();
  const { accountId } = useParams();
  const { searchParams, updateFilters } = useUrlFilters();
  const [accounts, setAccounts] = useState(
    () => getCachedData(DATA_CACHE_KEYS.accounts) ?? [],
  );
  const [isLoading, setIsLoading] = useState(
    () => !hasCachedData(DATA_CACHE_KEYS.accounts),
  );
  const [hasLoadError, setHasLoadError] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(null);
  const account = accounts.find((item) => String(item.id) === accountId);
  const isCreating = pathname.replace(/\/+$/, "").endsWith("/tambah");
  const roleFilter = searchParams.get("role") || "ALL";
  const search = searchParams.get("search") || "";
  const accountListUrl = `/akun${locationSearch}`;

  useEffect(() => {
    let isMounted = true;

    const loadAccounts = async () => {
      try {
        const users = await getAccounts();
        if (isMounted) {
          setAccounts(getCachedData(DATA_CACHE_KEYS.accounts) ?? users);
        }
      } catch (error) {
        if (isMounted) {
          setHasLoadError(true);
          showToast(error.message, "error");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadAccounts();
    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const handleSaveAccount = async (savedAccount) => {
    try {
      if (savedAccount.id) {
        const adminCount = accounts.filter(
          (item) => item.role === "admin",
        ).length;
        const previousAccount = accounts.find(
          (item) => item.id === savedAccount.id,
        );
        if (
          previousAccount?.role === "admin" &&
          savedAccount.role !== "admin" &&
          adminCount <= 1
        ) {
          showToast("Minimal harus tersisa 1 akun Admin!", "error");
          return;
        }

        const updated = await adminApi.updateUser(savedAccount.id, {
          role: savedAccount.role,
          email: savedAccount.email,
          username: savedAccount.username,
          password: savedAccount.password || "",
        });
        if (
          previousAccount?.username !== updated.username &&
          currentUser?.id !== updated.id
        ) {
          clearCachedData();
        }
        const nextAccounts = updateCachedData(
          DATA_CACHE_KEYS.accounts,
          (current) =>
            current.map((item) => (item.id === updated.id ? updated : item)),
          accounts,
        );
        setAccounts(nextAccounts);
        if (currentUser?.id === updated.id) onCurrentUserUpdated(updated);
        showToast("Data akun berhasil diperbarui!");
      } else {
        const currentAccounts = await getAccounts();
        const created = await adminApi.createUser({
          role: savedAccount.role,
          email: savedAccount.email,
          username: savedAccount.username,
          password: savedAccount.password,
        });
        const nextAccounts = updateCachedData(
          DATA_CACHE_KEYS.accounts,
          (current) =>
            current.some((item) => item.id === created.id)
              ? current
              : [...current, created],
          currentAccounts,
        );
        setAccounts(nextAccounts);
        showToast("Akun baru berhasil ditambahkan!");
      }

      navigate(accountListUrl);
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAccount) return;

    if (deletingAccount.id === currentUser?.id) {
      showToast("Tidak dapat menghapus akun yang sedang aktif login!", "error");
      setDeletingAccount(null);
      return;
    }

    const adminCount = accounts.filter((item) => item.role === "admin").length;
    if (deletingAccount.role === "admin" && adminCount <= 1) {
      showToast("Minimal harus tersisa 1 akun Admin!", "error");
      setDeletingAccount(null);
      return;
    }

    try {
      await adminApi.deleteUser(deletingAccount.id);
      clearCachedData();
      const nextAccounts = updateCachedData(
        DATA_CACHE_KEYS.accounts,
        (current) => current.filter((item) => item.id !== deletingAccount.id),
        accounts,
      );
      setAccounts(nextAccounts);
      showToast("Akun berhasil dihapus.");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setDeletingAccount(null);
    }
  };

  const filteredAccounts = useMemo(() => {
    const q = search.toLowerCase();
    return accounts.filter((acc) => {
      const matchRole = roleFilter === "ALL" || acc.role === roleFilter;
      const matchQuery =
        acc.username.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.role.toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [accounts, roleFilter, search]);

  if (accountId && !account && !isLoading && !hasLoadError) {
    return <Navigate to={accountListUrl} replace />;
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="Kelola Akun Pengguna"
        subtitle="Lihat, tambah, ubah, atau hapus akun Admin, Bendahara, dan Guru."
        actionLabel="Tambah Akun"
        actionIcon={FaUserPlus}
        onAction={() => navigate(`/akun/tambah${locationSearch}`)}
        actionVariant="brand"
      />

      <FilterBar
        selects={[
          {
            label: "Peran Akun",
            value: roleFilter,
            onChange: (value) => updateFilters({ role: value }),
            options: [
              { value: "ALL", label: "Semua Akun" },
              { value: "admin", label: "Admin" },
              { value: "bendahara", label: "Bendahara" },
              { value: "guru", label: "Guru" },
            ],
          },
        ]}
        search={search}
        onSearchChange={(value) => updateFilters({ search: value })}
        searchPlaceholder="Cari email atau username..."
      />

      <Tabel
        headers={["Peran", "Email", "Username", "Aksi"]}
        data={filteredAccounts}
        emptyMessage={
          isLoading
            ? "Memuat daftar akun..."
            : hasLoadError
              ? "Daftar akun gagal dimuat."
              : "Tidak ada akun yang sesuai dengan filter."
        }
        mobileCard={(acc) => {
          const roleBadgeClass =
            acc.role === "admin"
              ? "bg-brand-soft text-brand-ink"
              : acc.role === "bendahara"
                ? "bg-warning-soft text-warning-ink"
                : "bg-tk-soft text-tk-ink";

          return {
            topLeft: { label: "Username", value: acc.username },
            topRight: {
              label: "Peran",
              value: (
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase ${roleBadgeClass}`}
                >
                  {acc.role}
                </span>
              ),
            },
            bottomLeft: {
              label: "Email",
              value: acc.email,
              valueClass: "text-ink-primary font-semibold",
            },
            details: [
              {
                label: "Aksi",
                value: (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Edit akun ${acc.username}`}
                      onClick={() =>
                        navigate(
                          `/akun/${encodeURIComponent(acc.id)}/edit${locationSearch}`,
                        )
                      }
                      className="p-2 rounded-lg bg-surface-subtle hover:bg-warning-soft text-ink-primary hover:text-warning-ink text-xs transition"
                    >
                      <FaPenToSquare />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus akun ${acc.username}`}
                      onClick={() => setDeletingAccount(acc)}
                      className="p-2 rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger-ink text-xs transition"
                    >
                      <FaTrashCan />
                    </button>
                  </div>
                ),
              },
            ],
          };
        }}
        renderRow={(acc) => {
          const roleBadgeClass =
            acc.role === "admin"
              ? "bg-brand-soft text-brand-ink"
              : acc.role === "bendahara"
                ? "bg-warning-soft text-warning-ink"
                : "bg-tk-soft text-tk-ink";

          return (
            <tr key={acc.id} className="hover:bg-surface-subtle/70 transition">
              <Td>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase ${roleBadgeClass}`}
                >
                  {acc.role}
                </span>
              </Td>
              <Td className="font-medium text-ink-primary">{acc.email}</Td>
              <Td className="font-bold text-ink-primary">{acc.username}</Td>
              <Td className="text-right">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Edit akun ${acc.username}`}
                    onClick={() =>
                      navigate(
                        `/akun/${encodeURIComponent(acc.id)}/edit${locationSearch}`,
                      )
                    }
                    className="p-2 rounded-lg bg-surface-subtle hover:bg-warning-soft text-ink-primary hover:text-warning-ink text-xs transition"
                    title="Edit Akun"
                  >
                    <FaPenToSquare />
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus akun ${acc.username}`}
                    onClick={() => setDeletingAccount(acc)}
                    className="p-2 rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger-ink text-xs transition"
                    title="Hapus Akun"
                  >
                    <FaTrashCan />
                  </button>
                </div>
              </Td>
            </tr>
          );
        }}
      />

      <AccountFormModal
        isOpen={isCreating || Boolean(account)}
        account={account || null}
        accounts={accounts}
        onClose={() => navigate(accountListUrl)}
        onSave={handleSaveAccount}
        showToast={showToast}
      />
      <DeleteAccountModal
        account={deletingAccount}
        onClose={() => setDeletingAccount(null)}
        onConfirm={handleConfirmDelete}
      />
      <Outlet />
    </section>
  );
}
