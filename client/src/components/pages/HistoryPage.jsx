import { useMemo, useEffect } from "react";
import { FaRotateLeft, FaTrashCan } from "react-icons/fa6";
import { ACADEMIC_YEARS } from "../../constants/schoolConfig";
import { formatRupiah, formatTanggalIndo } from "../../utils/formatters";
import PageHeader from "../PageHeader";
import FilterBar from "../FilterBar";
import Tabel, { Td } from "../Tabel";
import useUrlFilters from "../../hooks/useUrlFilters";

export default function HistoryPage({
  deletedTransactions = [],
  currentUser,
  onRestoreTransaction,
  onPermanentDeleteTransaction,
  onRestoreAll,
  onEmptyHistory,
}) {
  const { searchParams, updateFilters } = useUrlFilters();
  const yearFilter = searchParams.get("tahun") || "ALL";
  const unitFilter = searchParams.get("unit") || "ALL";
  const search = searchParams.get("search") || "";
  const canManageTransaction = (transaction) =>
    transaction.createdByUserId === currentUser?.id;
  const ownedDeletedCount =
    deletedTransactions.filter(canManageTransaction).length;

  useEffect(() => {
    if (searchParams.get("status") === "deleted") return;
    updateFilters({ status: "deleted" });
  }, [searchParams, updateFilters]);

  const filteredDeleted = useMemo(() => {
    const q = search.toLowerCase();
    return deletedTransactions.filter((t) => {
      const matchYear = yearFilter === "ALL" || t.academicYear === yearFilter;
      const matchUnit = unitFilter === "ALL" || t.unit === unitFilter;
      const matchQuery =
        (t.studentName || "").toLowerCase().includes(q) ||
        (t.studentClass || "").toLowerCase().includes(q) ||
        (t.month || "").toLowerCase().includes(q) ||
        (t.week || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q) ||
        (t.note || "").toLowerCase().includes(q);
      return matchYear && matchUnit && matchQuery;
    });
  }, [deletedTransactions, yearFilter, unitFilter, search]);

  const showWeekColumn =
    (unitFilter === "TK" || unitFilter === "ALL") &&
    filteredDeleted.some(
      (transaction) =>
        transaction.unit === "TK" && transaction.category === "Tabungan",
    );

  const hasItems = ownedDeletedCount > 0;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Riwayat Transaksi Terhapus"
        subtitle="Anda dapat memulihkan atau menghapus permanen transaksi yang Anda catat."
        secondaryAction={
          hasItems
            ? {
                label: "Pulihkan Semua",
                icon: FaRotateLeft,
                onClick: () => onRestoreAll(ownedDeletedCount),
              }
            : null
        }
        actionLabel={hasItems ? "Hapus Semua Permanen" : null}
        actionIcon={FaTrashCan}
        onAction={() => onEmptyHistory(ownedDeletedCount)}
        actionVariant="danger"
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
            onChange: (value) => updateFilters({ unit: value }),
            options: [
              { value: "ALL", label: "Semua Unit (MI & TK)" },
              { value: "MI", label: "MI" },
              { value: "TK", label: "TK" },
            ],
          },
        ]}
        search={search}
        onSearchChange={(value) => updateFilters({ search: value })}
        searchPlaceholder="Cari transaksi terhapus..."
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
        data={filteredDeleted}
        emptyMessage="Tidak ada transaksi di riwayat terhapus."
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
              valueClass: "text-ink-primary",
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
                      <>
                        <button
                          type="button"
                          onClick={() => onRestoreTransaction(trx)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-soft hover:bg-brand text-brand-ink hover:text-surface text-xs font-semibold transition"
                        >
                          <FaRotateLeft />
                          <span>Pulihkan</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onPermanentDeleteTransaction(trx)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-danger-soft hover:bg-danger text-danger-ink hover:text-surface text-xs font-semibold transition"
                        >
                          <FaTrashCan />
                          <span>Permanen</span>
                        </button>
                      </>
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
                    <>
                      <button
                        type="button"
                        onClick={() => onRestoreTransaction(trx)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-soft hover:bg-brand text-brand-ink hover:text-surface text-xs font-semibold transition"
                        title="Pulihkan Transaksi"
                      >
                        <FaRotateLeft />
                        <span>Pulihkan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onPermanentDeleteTransaction(trx)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger-soft hover:bg-danger text-danger-ink hover:text-surface text-xs font-semibold transition"
                        title="Hapus Permanen"
                      >
                        <FaTrashCan />
                        <span>Hapus</span>
                      </button>
                    </>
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
