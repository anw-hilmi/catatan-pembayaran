import { useMemo } from "react";
import { FaFileCsv, FaPenToSquare, FaTrashCan } from "react-icons/fa6";
import { UNIT_CATEGORIES, ACADEMIC_YEARS } from "../../constants/schoolConfig";
import { formatRupiah, formatTanggalIndo } from "../../utils/formatters";
import PageHeader from "../PageHeader";
import FilterBar from "../FilterBar";
import Tabel, { Td } from "../Tabel";
import useUrlFilters from "../../hooks/useUrlFilters";

export default function ReportPage({
  transactions = [],
  currentUser,
  onEditTransaction,
  onDeleteTransaction,
  showToast,
}) {
  const { searchParams, updateFilters } = useUrlFilters();
  const yearFilter = searchParams.get("tahun") || "ALL";
  const unitFilter = searchParams.get("unit") || "ALL";
  const categoryFilter = searchParams.get("kategori") || "ALL";
  const search = searchParams.get("search") || "";
  const canManageTransaction = (transaction) =>
    transaction.createdByUserId === currentUser?.id;

  const handleUnitChange = (val) => {
    updateFilters({ unit: val, kategori: "ALL" });
  };

  const availableCategories = useMemo(() => {
    if (unitFilter === "MI") return UNIT_CATEGORIES.MI;
    if (unitFilter === "TK") return UNIT_CATEGORIES.TK;
    return [...UNIT_CATEGORIES.MI, ...UNIT_CATEGORIES.TK];
  }, [unitFilter]);

  const filteredTransactions = useMemo(() => {
    const q = search.toLowerCase();
    return transactions.filter((t) => {
      const studentName = t.studentName || "";
      const studentClass = t.studentClass || "";
      const month = t.month || "";
      const week = t.week || "";
      const category = t.category || "";
      const note = t.note || "";

      const matchYear = yearFilter === "ALL" || t.academicYear === yearFilter;
      const matchUnit = unitFilter === "ALL" || t.unit === unitFilter;
      const matchCat =
        categoryFilter === "ALL" || t.category === categoryFilter;
      const matchQuery =
        studentName.toLowerCase().includes(q) ||
        studentClass.toLowerCase().includes(q) ||
        month.toLowerCase().includes(q) ||
        week.toLowerCase().includes(q) ||
        category.toLowerCase().includes(q) ||
        note.toLowerCase().includes(q);

      return matchYear && matchUnit && matchCat && matchQuery;
    });
  }, [transactions, yearFilter, unitFilter, categoryFilter, search]);

  const showWeekColumn =
    (unitFilter === "TK" || unitFilter === "ALL") &&
    filteredTransactions.some(
      (transaction) =>
        transaction.unit === "TK" && transaction.category === "Tabungan",
    );

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      showToast("Tidak ada data untuk diunduh.", "error");
      return;
    }

    const headers = [
      "Tanggal",
      "Tahun Ajaran",
      "Unit",
      "Nama Siswa",
      "Kelas",
      "Bulan",
      ...(showWeekColumn ? ["Pekan"] : []),
      "Kategori",
      "Nominal",
      "Pencatat",
      "Keterangan",
    ];
    const rows = filteredTransactions.map((t) =>
      [
        t.date,
        `"${t.academicYear || "-"}"`,
        t.unit,
        `"${t.studentName || "-"}"`,
        `"${t.studentClass || "-"}"`,
        `"${t.month || "-"}"`,
        ...(showWeekColumn
          ? [
              `"${t.unit === "TK" && t.category === "Tabungan" ? t.week || "-" : "-"}"`,
            ]
          : []),
        `"${t.category}"`,
        t.amount,
        `"${t.createdByUsername || "Tidak diketahui"}"`,
        `"${t.note || ""}"`,
      ].join(","),
    );

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute(
      "download",
      `Laporan_Keuangan_MI_TK_${new Date().toISOString().split("T")[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("File CSV laporan berhasil diunduh!");
  };

  return (
    <section className="space-y-6">
      <PageHeader
        title="Catatan Pembayaran"
        subtitle="Filter transaksi berdasarkan tahun ajaran, unit, kategori, atau unduh laporan CSV."
        actionLabel="Unduh Laporan (CSV)"
        actionIcon={FaFileCsv}
        onAction={handleExportCSV}
        actionVariant="dark"
      />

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
            label: "Unit Sekolah",
            value: unitFilter,
            onChange: handleUnitChange,
            options: [
              { value: "ALL", label: "Semua Unit (MI & TK)" },
              { value: "MI", label: "MI" },
              { value: "TK", label: "TK" },
            ],
          },
          {
            label: "Kategori Pembayaran",
            value: categoryFilter,
            onChange: (value) => updateFilters({ kategori: value }),
            options: [
              { value: "ALL", label: "Semua Kategori" },
              ...availableCategories.map((cat) => ({ value: cat, label: cat })),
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
          "Unit",
          "Siswa",
          "Kelas",
          "Bulan",
          ...(showWeekColumn ? ["Pekan"] : []),
          "Kategori",
          "Keterangan",
          "Nominal",
          "Pencatat",
          "Aksi",
        ]}
        data={filteredTransactions}
        emptyMessage="Tidak ada transaksi yang sesuai dengan filter."
        mobileCard={(trx) => {
          const isMI = trx.unit === "MI";
          return {
            topLeft: { label: "Siswa", value: trx.studentName || "-" },
            topRight: {
              label: "Unit",
              value: (
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                    isMI ? "bg-mi-soft text-mi-ink" : "bg-tk-soft text-tk-ink"
                  }`}
                >
                  {trx.unit}
                </span>
              ),
            },
            bottomLeft: {
              label: `${trx.category} • ${trx.academicYear || "-"}`,
              value: formatRupiah(trx.amount),
              valueClass: "text-brand-ink",
            },
            details: [
              { label: "Tanggal", value: formatTanggalIndo(trx.date) },
              { label: "Tahun Ajaran", value: trx.academicYear || "-" },
              { label: "Kelas", value: trx.studentClass || "-" },
              { label: "Bulan", value: trx.month || "-" },
              ...(trx.unit === "TK" && trx.category === "Tabungan"
                ? [{ label: "Pekan", value: trx.week || "-" }]
                : []),
              { label: "Keterangan", value: trx.note || "-" },
              {
                label: "Pencatat",
                value: trx.createdByUsername || "Tidak diketahui",
              },
              {
                label: "Aksi",
                value: (
                  <div className="inline-flex items-center gap-1.5">
                    {canManageTransaction(trx) && (
                      <button
                        type="button"
                        onClick={() => onEditTransaction?.(trx)}
                        className="p-2 rounded-lg bg-surface-subtle hover:bg-warning-soft text-ink-primary hover:text-warning-ink text-xs transition"
                        aria-label="Edit Transaksi"
                      >
                        <FaPenToSquare />
                      </button>
                    )}
                    {canManageTransaction(trx) && (
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(trx)}
                        className="p-2 rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger-ink text-xs transition"
                        aria-label="Hapus Transaksi"
                      >
                        <FaTrashCan />
                      </button>
                    )}
                  </div>
                ),
              },
            ],
          };
        }}
        renderRow={(trx) => {
          const isMI = trx.unit === "MI";
          return (
            <tr key={trx.id} className="hover:bg-surface-subtle/70 transition">
              <Td className="text-xs text-ink-secondary">
                {formatTanggalIndo(trx.date)}
              </Td>
              <Td className="text-xs font-semibold text-ink-secondary">
                {trx.academicYear || "-"}
              </Td>
              <Td>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                    isMI ? "bg-mi-soft text-mi-ink" : "bg-tk-soft text-tk-ink"
                  }`}
                >
                  {trx.unit}
                </span>
              </Td>
              <Td className="font-bold text-ink-primary">
                {trx.studentName || "-"}
              </Td>
              <Td className="font-medium text-ink-secondary">
                {trx.studentClass || "-"}
              </Td>
              <Td className="text-ink-secondary">{trx.month || "-"}</Td>
              {showWeekColumn && (
                <Td className="text-ink-secondary">
                  {trx.unit === "TK" && trx.category === "Tabungan"
                    ? trx.week || "-"
                    : "-"}
                </Td>
              )}
              <Td className="font-semibold text-ink-primary">{trx.category}</Td>
              <Td className="text-xs text-ink-muted truncate max-w-[200px]">
                {trx.note || "-"}
              </Td>
              <Td className="font-extrabold text-ink-primary">
                {formatRupiah(trx.amount)}
              </Td>
              <Td className="text-ink-secondary">
                {trx.createdByUsername || "Tidak diketahui"}
              </Td>
              <Td className="text-right">
                <div className="inline-flex items-center gap-1.5">
                  {canManageTransaction(trx) && (
                    <button
                      type="button"
                      onClick={() => onEditTransaction?.(trx)}
                      className="p-2 rounded-lg bg-surface-subtle hover:bg-warning-soft text-ink-primary hover:text-warning-ink text-xs transition"
                      title="Edit Transaksi"
                    >
                      <FaPenToSquare />
                    </button>
                  )}
                  {canManageTransaction(trx) && (
                    <button
                      type="button"
                      onClick={() => onDeleteTransaction(trx)}
                      className="p-2 rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger-ink text-xs transition"
                      title="Hapus Transaksi"
                    >
                      <FaTrashCan />
                    </button>
                  )}
                </div>
              </Td>
            </tr>
          );
        }}
      />
    </section>
  );
}
