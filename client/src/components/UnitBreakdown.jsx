import { UNIT_CATEGORIES } from "../constants/schoolConfig";
import { formatRupiah } from "../utils/formatters";

const UNIT_STYLES = {
  MI: {
    dot: "bg-mi",
    badge: "text-mi-ink bg-mi-soft",
    amountText: "text-mi-ink",
    bar: "bg-mi",
  },
  TK: {
    dot: "bg-tk",
    badge: "text-tk-ink bg-tk-soft",
    amountText: "text-tk-ink",
    bar: "bg-tk",
  },
};

export function UnitBreakdownCard({
  unit,
  title,
  totalUnit,
  transactions = [],
}) {
  const style = UNIT_STYLES[unit] || UNIT_STYLES.MI;
  const categories = UNIT_CATEGORIES[unit] || [];

  return (
    <div className="bg-surface rounded-2xl border border-line p-6 shadow-2xs">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <span className={`w-3 h-3 rounded-full ${style.dot}`} />
          <h3 className="font-bold text-ink-primary text-base">{title}</h3>
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const items = transactions.filter(
            (t) => t.unit === unit && t.category === cat,
          );
          const sumCat = items.reduce((acc, t) => acc + Number(t.amount), 0);
          const pct =
            totalUnit > 0 ? Math.round((sumCat / totalUnit) * 100) : 0;

          return (
            <div key={cat}>
              <div className="flex justify-between items-center text-sm mb-1.5">
                <div>
                  <span className="font-bold text-ink-primary">{cat}</span>
                  <span className="text-xs text-ink-muted ml-1.5">
                    ({items.length} transaksi)
                  </span>
                </div>
                <span className={`font-extrabold ${style.amountText}`}>
                  {formatRupiah(sumCat)}
                </span>
              </div>
              <div className="w-full h-2.5 bg-surface-subtle rounded-full overflow-hidden">
                <div
                  className={`h-full ${style.bar} rounded-full transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function UnitBreakdown({ stats, transactions = [] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UnitBreakdownCard
        unit="MI"
        title="Rincian Pemasukan MI"
        totalUnit={stats.totalMI}
        transactions={transactions}
      />
      <UnitBreakdownCard
        unit="TK"
        title="Rincian Pemasukan TK"
        totalUnit={stats.totalTK}
        transactions={transactions}
      />
    </div>
  );
}
