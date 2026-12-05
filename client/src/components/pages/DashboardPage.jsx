import { useMemo } from "react";
import SummaryCards from "../SummaryCards";
import UnitBreakdown from "../UnitBreakdown";
import PageHeader from "../PageHeader";

export default function DashboardPage({ transactions = [] }) {
  const stats = useMemo(() => {
    const totalAll = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const totalMI = transactions
      .filter((t) => t.unit === "MI")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalTK = transactions
      .filter((t) => t.unit === "TK")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return { totalAll, totalMI, totalTK };
  }, [transactions]);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Ringkasan Keuangan Sekolah"
        subtitle="Pantau arus kas masuk unit Madrasah Ibtidaiyah (MI) dan Taman Kanak-Kanak (TK)."
      />
      <SummaryCards stats={stats} transactionCount={transactions.length} />
      <UnitBreakdown stats={stats} transactions={transactions} />
    </section>
  );
}
