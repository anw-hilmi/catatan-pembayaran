import { useState, useMemo, useEffect } from "react";
import {
  FaSchoolFlag,
  FaPenToSquare,
  FaRightFromBracket,
  FaWallet,
  FaBookOpen,
  FaCoins,
  FaXmark,
  FaFloppyDisk,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa6";
import { UNIT_CATEGORIES, ACADEMIC_YEARS } from "../../constants/schoolConfig";
import { formatRupiah, formatTanggalIndo } from "../../utils/formatters";
import PageHeader from "../PageHeader";
import { StatCard } from "../SummaryCards";
import FilterBar from "../FilterBar";
import Tabel, { Td } from "../Tabel";
import { transactionApi } from "../../utils/api";
import useUrlFilters from "../../hooks/useUrlFilters";
import {
  DATA_CACHE_KEYS,
  fetchCachedData,
  getCachedData,
} from "../../utils/dataCache";

function GuruAccountForm({ currentUser, onClose, onSave, showToast }) {
  const [email, setEmail] = useState(currentUser?.email || "");
  const [username, setUsername] = useState(currentUser?.username || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanUsername) {
      showToast("Email dan username wajib diisi!", "error");
      return;
    }

    if (cleanPassword && cleanPassword.length < 8) {
      showToast("Sandi baru minimal 8 karakter!", "error");
      return;
    }

    setSaving(true);
    try {
      const saved = await onSave({
        id: currentUser.id,
        email: cleanEmail,
        username: cleanUsername,
        password: cleanPassword,
      });
      if (saved) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay backdrop-blur-xs p-4">
      <div className="bg-surface rounded-2xl max-w-md w-full p-6 shadow-xl border border-line">
        <div className="flex items-center justify-between pb-4 border-b border-line-subtle">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand block">
              Pengaturan Akun Guru
            </span>
            <h3 className="font-bold text-lg text-ink-primary">
              Kelola Email, Username & Sandi
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-ink-muted hover:bg-surface-subtle hover:text-ink-primary flex items-center justify-center transition"
            aria-label="Tutup Modal"
          >
            <FaXmark />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="guru@sekolah.sch.id"
              className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
              Sandi Baru{" "}
              <span className="normal-case font-normal text-ink-muted">
                (kosongkan jika tidak diubah)
              </span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value.slice(0, 40))}
                minLength={8}
                maxLength={40}
                placeholder="Masukkan sandi baru (8–40 karakter)"
                className="w-full rounded-xl border border-line px-3.5 pr-10 py-2.5 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary text-xs transition"
                aria-label="Tampilkan atau sembunyikan sandi"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-hover text-ink-primary text-sm font-semibold transition disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-surface text-sm font-bold shadow-xs transition active:scale-95 disabled:opacity-60"
            >
              <FaFloppyDisk />
              <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function GuruPage({
  currentUser,
  onUpdateAccount,
  onLogout,
  showToast,
}) {
  const { searchParams, updateFilters } = useUrlFilters();
  const [transactions, setTransactions] = useState(
    () => getCachedData(DATA_CACHE_KEYS.guruTransactions) ?? [],
  );
  const categoryFilter = searchParams.get("kategori") || "ALL";
  const search = searchParams.get("search") || "";
  const yearFilter = searchParams.get("tahun") || "ALL";
  const isAccountModalOpen = searchParams.get("akun") === "kelola";

  useEffect(() => {
    let isMounted = true;

    const loadTransactions = async () => {
      try {
        const data = await fetchCachedData(
          DATA_CACHE_KEYS.guruTransactions,
          transactionApi.getAll,
        );
        if (isMounted) {
          setTransactions(
            getCachedData(DATA_CACHE_KEYS.guruTransactions) ?? data ?? [],
          );
        }
      } catch (error) {
        if (isMounted) showToast(error.message, "error");
      }
    };

    loadTransactions();
    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const miTransactions = useMemo(
    () =>
      transactions.filter(
        (t) =>
          t.unit === "MI" &&
          (yearFilter === "ALL" || t.academicYear === yearFilter),
      ),
    [transactions, yearFilter],
  );

  const stats = useMemo(() => {
    const totalMI = miTransactions.reduce(
      (sum, t) => sum + Number(t.amount),
      0,
    );
    const totalLKS = miTransactions
      .filter((t) => t.category === "LKS")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalInfaq = miTransactions
      .filter((t) => t.category === "Infaq")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return { totalMI, totalLKS, totalInfaq };
  }, [miTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = search.toLowerCase();
    return [...miTransactions].reverse().filter((t) => {
      const matchCat =
        categoryFilter === "ALL" || t.category === categoryFilter;
      const matchQuery =
        (t.studentName || "").toLowerCase().includes(q) ||
        (t.studentClass || "").toLowerCase().includes(q) ||
        (t.month || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q) ||
        (t.note || "").toLowerCase().includes(q);

      return matchCat && matchQuery;
    });
  }, [miTransactions, categoryFilter, search]);

  return (
    <div className="min-h-screen bg-canvas text-ink-primary flex flex-col">
      <header className="bg-surface border-b border-line sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand text-surface flex items-center justify-center shadow-xs shrink-0">
              <FaSchoolFlag className="text-base" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand block">
                Portal Guru • Unit MI
              </span>
              <h1 className="font-extrabold text-ink-primary text-base sm:text-lg leading-tight">
                SIMKEU MI
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-danger-soft hover:bg-danger text-danger-ink hover:text-surface text-xs font-bold transition active:scale-95"
            >
              <FaRightFromBracket />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 space-y-6">
        <PageHeader
          title="Data Keuangan Unit MI"
          subtitle="Pantau ringkasan kas masuk pembayaran siswa Madrasah Ibtidaiyah (MI)."
          actionLabel="Kelola Akun"
          actionIcon={FaPenToSquare}
          onAction={() => updateFilters({ akun: "kelola" })}
          actionVariant="brand"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Total Kas Masuk MI"
            value={formatRupiah(stats.totalMI)}
            subtitle={`${miTransactions.length} transaksi tercatat`}
            icon={FaWallet}
            variant="neutral"
          />
          <StatCard
            title="LKS"
            value={formatRupiah(stats.totalLKS)}
            subtitle="Total Pembayaran LKS MI"
            icon={FaBookOpen}
            variant="mi"
          />
          <StatCard
            title="Infaq"
            value={formatRupiah(stats.totalInfaq)}
            subtitle="Total Pembayaran Infaq MI"
            icon={FaCoins}
            variant="mi"
          />
        </div>

        <FilterBar
          selects={[
            {
              label: "Tahun Ajaran",
              value: yearFilter,
              onChange: (value) => updateFilters({ tahun: value }),
              options: [
                { value: "ALL", label: "Semua Tahun Ajaran" },
                ...ACADEMIC_YEARS.map((yr) => ({ value: yr, label: yr })),
              ],
            },
            {
              label: "Kategori Pembayaran",
              value: categoryFilter,
              onChange: (value) => updateFilters({ kategori: value }),
              options: [
                { value: "ALL", label: "Semua Kategori" },
                ...UNIT_CATEGORIES.MI.map((cat) => ({
                  value: cat,
                  label: cat,
                })),
              ],
            },
          ]}
          search={search}
          onSearchChange={(value) => updateFilters({ search: value })}
          searchPlaceholder="Cari nama siswa, kelas, bulan, atau keterangan..."
        />

        <Tabel
          headers={[
            "Tanggal",
            "Tahun Ajaran",
            "Siswa",
            "Kelas",
            "Bulan",
            "Kategori",
            "Keterangan",
            "Nominal",
          ]}
          data={filteredTransactions}
          emptyMessage="Tidak ada data transaksi MI yang sesuai dengan filter."
          mobileCard={(trx) => ({
            topLeft: { label: "Siswa", value: trx.studentName || "-" },
            topRight: {
              label: "Kategori",
              value: (
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-mi-soft text-mi-ink">
                  {trx.category}
                </span>
              ),
            },
            bottomLeft: {
              label: "Nominal",
              value: formatRupiah(trx.amount),
              valueClass: "text-brand-ink",
            },
            details: [
              { label: "Tanggal", value: formatTanggalIndo(trx.date) },
              { label: "Kelas", value: trx.studentClass || "-" },
              { label: "Bulan", value: trx.month || "-" },
              { label: "Keterangan", value: trx.note || "-" },
            ],
          })}
          renderRow={(trx) => (
            <tr key={trx.id} className="hover:bg-surface-subtle/70 transition">
              <Td className="text-xs text-ink-secondary">
                {formatTanggalIndo(trx.date)}
              </Td>
              <Td className="text-xs font-semibold text-ink-secondary">
                {trx.academicYear || "-"}
              </Td>
              <Td className="font-bold text-ink-primary">
                {trx.studentName || "-"}
              </Td>
              <Td className="font-medium text-ink-secondary">
                {trx.studentClass || "-"}
              </Td>
              <Td className="text-ink-secondary">{trx.month || "-"}</Td>
              <Td>
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-mi-soft text-mi-ink">
                  {trx.category}
                </span>
              </Td>
              <Td className="text-xs text-ink-muted truncate max-w-[200px]">
                {trx.note || "-"}
              </Td>
              <Td className="font-extrabold text-ink-primary">
                {formatRupiah(trx.amount)}
              </Td>
            </tr>
          )}
        />
      </main>

      {isAccountModalOpen && (
        <GuruAccountForm
          key={currentUser?.id}
          currentUser={currentUser}
          onClose={() => updateFilters({ akun: null })}
          onSave={onUpdateAccount}
          showToast={showToast}
        />
      )}
    </div>
  );
}
