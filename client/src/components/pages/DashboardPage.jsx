import { useMemo } from "react";
import { ACADEMIC_YEARS } from "../../constants/schoolConfig";
import PageHeader from "../PageHeader";
import SummaryCards from "../SummaryCards";
import UnitBreakdown from "../UnitBreakdown";
import useUrlFilters from "../../hooks/useUrlFilters";

export default function DashboardPage({ transactions = [] }) {
  const { searchParams, updateFilters } = useUrlFilters();
  const yearFilter = searchParams.get("tahun") || "ALL";

  const filteredTransactions = useMemo(() => {
    if (yearFilter === "ALL") return transactions;
    return transactions.filter((t) => t.academicYear === yearFilter);
  }, [transactions, yearFilter]);

  const stats = useMemo(() => {
    const totalAll = filteredTransactions.reduce(
      (sum, t) => sum + Number(t.amount),
      0,
    );
    const totalMI = filteredTransactions
      .filter((t) => t.unit === "MI")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalTK = filteredTransactions
      .filter((t) => t.unit === "TK")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return { totalAll, totalMI, totalTK };
  }, [filteredTransactions]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Dashboard Keuangan Sekolah"
          subtitle="Ringkasan pemasukan kas Unit MI dan Unit TK berdasarkan tahun ajaran."
        />

        <div className="w-full sm:w-52 shrink-0">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink-secondary mb-1.5">
            Tahun Ajaran
          </label>
          <select
            value={yearFilter}
            onChange={(e) => updateFilters({ tahun: e.target.value })}
            className="w-full rounded-xl border border-line px-3.5 py-2.5 text-sm font-semibold text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="ALL">Semua Tahun Ajaran</option>
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                TA {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      <SummaryCards
        stats={stats}
        transactionCount={filteredTransactions.length}
      />

      <UnitBreakdown stats={stats} transactions={filteredTransactions} />
    </section>
  );
}
