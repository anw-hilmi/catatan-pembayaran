import { useState, useMemo } from "react";
import { UNIT_CATEGORIES } from "../constants/schoolConfig";
import { formatRupiah } from "../utils/formatters";

const UNIT_STYLES = {
  MI: {
    dot: "bg-mi",
    badge: "text-mi-ink bg-mi-soft",
    amountText: "text-mi-ink",
    bar: "bg-mi/85 border-mi",
    legendBox: "bg-mi border-white",
  },
  TK: {
    dot: "bg-tk",
    badge: "text-tk-ink bg-tk-soft",
    amountText: "text-tk-ink",
    bar: "bg-tk/85 border-tk",
    legendBox: "bg-tk border-white",
  },
};

const ACADEMIC_MONTHS = [
  { month: "07", fullName: "Juli" },
  { month: "08", fullName: "Agustus" },
  { month: "09", fullName: "September" },
  { month: "10", fullName: "Oktober" },
  { month: "11", fullName: "November" },
  { month: "12", fullName: "Desember" },
  { month: "01", fullName: "Januari" },
  { month: "02", fullName: "Februari" },
  { month: "03", fullName: "Maret" },
  { month: "04", fullName: "April" },
  { month: "05", fullName: "Mei" },
  { month: "06", fullName: "Juni" },
];

const formatShortRupiah = (amount) => {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace(/\.0$/, "")}jt`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}rb`;
  }
  return amount > 0 ? String(amount) : "0";
};

export function UnitCategoryCard({
  unit,
  title,
  totalUnit,
  transactions = [],
}) {
  const [hoveredCat, setHoveredCat] = useState(null);
  const style = UNIT_STYLES[unit] || UNIT_STYLES.MI;
  const categories = UNIT_CATEGORIES[unit] || [];

  const chartData = useMemo(() => {
    return categories.map((cat) => {
      const items = transactions.filter(
        (t) => t.unit === unit && t.category === cat,
      );
      const sumCat = items.reduce((acc, t) => acc + Number(t.amount), 0);
      const pct = totalUnit > 0 ? Math.round((sumCat / totalUnit) * 100) : 0;

      return {
        cat,
        count: items.length,
        sumCat,
        pct,
      };
    });
  }, [categories, transactions, unit, totalUnit]);

  const maxAmount = Math.max(...chartData.map((d) => d.sumCat), 1);

  return (
    <div className="bg-surface rounded-2xl border border-line p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <div className="flex items-center gap-2.5">
          <span className={`w-3 h-3 rounded-full ${style.dot}`} />
          <h3 className="font-bold text-ink-primary text-base">{title}</h3>
        </div>
        <span
          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${style.badge}`}
        >
          Total: {formatRupiah(totalUnit)}
        </span>
      </div>

      {/* Area Grafik Batang Vertikal */}
      <div className="relative h-56 pt-8 pb-0 px-3 border-b border-line flex items-end justify-around gap-4">
        <div className="absolute inset-x-0 top-8 bottom-0 flex flex-col justify-between pointer-events-none">
          <div className="border-b border-line-subtle w-full" />
          <div className="border-b border-line-subtle w-full" />
          <div className="border-b border-line-subtle w-full" />
          <div className="w-full" />
        </div>

        {chartData.map(({ cat, sumCat, pct, count }, idx) => {
          const heightPct =
            sumCat > 0
              ? Math.max(Math.round((sumCat / maxAmount) * 100), 8)
              : 0;
          const isHovered = hoveredCat === cat;
          const isRightEdge =
            idx === chartData.length - 1 && chartData.length > 1;

          return (
            <div
              key={cat}
              onMouseEnter={() => setHoveredCat(cat)}
              onMouseLeave={() => setHoveredCat(null)}
              onClick={() =>
                setHoveredCat((prev) => (prev === cat ? null : cat))
              }
              className={`relative ${
                isHovered ? "z-30" : "z-10"
              } flex-1 max-w-[110px] h-full flex flex-col items-center justify-end cursor-pointer group`}
            >
              {/* Tooltip Melayang */}
              {isHovered && (
                <div
                  className={`absolute top-1/3 -translate-y-1/2 ${
                    isRightEdge ? "right-full mr-2.5" : "left-full ml-2.5"
                  } z-40 pointer-events-none w-max rounded-lg bg-neutral-800/85 backdrop-blur-xs text-white px-3 py-2 shadow-lg`}
                >
                  <span
                    className={`absolute top-1/2 -translate-y-1/2 ${
                      isRightEdge
                        ? "-right-1.5 border-l-neutral-800/85 border-l-6 border-y-transparent border-y-6 border-r-0"
                        : "-left-1.5 border-r-neutral-800/85 border-r-6 border-y-transparent border-y-6 border-l-0"
                    } w-0 h-0`}
                  />
                  <p className="text-xs font-extrabold text-white mb-1">
                    {cat}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-neutral-100">
                    <span
                      className={`w-3 h-3 border shrink-0 ${style.legendBox}`}
                    />
                    <span>
                      Unit {unit}:{" "}
                      <strong className="text-white">
                        {formatRupiah(sumCat)}
                      </strong>{" "}
                      ({pct}% • {count} transaksi)
                    </span>
                  </div>
                </div>
              )}

              {/* Label Nominal Uang di Atas Batang */}
              <div className="text-center mb-1.5">
                <span
                  className={`block text-xs font-extrabold leading-tight ${style.amountText}`}
                >
                  {formatRupiah(sumCat)}
                </span>
                <span className="text-[10px] font-semibold text-ink-muted">
                  {pct}% • {count} transaksi
                </span>
              </div>

              {/* Batang Chart */}
              <div className="w-12 sm:w-14 flex-1 flex items-end justify-center">
                <div
                  className={`w-full ${
                    sumCat > 0
                      ? `${style.bar} border-2 border-b-0`
                      : "bg-transparent"
                  } transition-all duration-300 group-hover:opacity-90`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Label Kategori (Sumbu X) */}
      <div className="pt-3 px-3 flex items-start justify-around gap-4">
        {chartData.map(({ cat }) => (
          <div key={cat} className="flex-1 max-w-[110px] text-center">
            <span className="text-xs font-bold text-ink-primary">{cat}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MonthlyComparisonChart({
  totalMI,
  totalTK,
  transactions = [],
}) {
  const [hoveredMonth, setHoveredMonth] = useState(null);

  const { monthlyData, maxAmount } = useMemo(() => {
    const miTrx = transactions.filter((t) => t.unit === "MI");
    const tkTrx = transactions.filter((t) => t.unit === "TK");

    const rows = ACADEMIC_MONTHS.map(({ month, fullName }) => {
      const miItems = miTrx.filter((t) => (t.date || "").slice(5, 7) === month);
      const tkItems = tkTrx.filter((t) => (t.date || "").slice(5, 7) === month);

      const amountMI = miItems.reduce((acc, t) => acc + Number(t.amount), 0);
      const amountTK = tkItems.reduce((acc, t) => acc + Number(t.amount), 0);

      const pctMI = totalMI > 0 ? Math.round((amountMI / totalMI) * 100) : 0;
      const pctTK = totalTK > 0 ? Math.round((amountTK / totalTK) * 100) : 0;

      return {
        month,
        fullName,
        amountMI,
        amountTK,
        pctMI,
        pctTK,
        countMI: miItems.length,
        countTK: tkItems.length,
      };
    });

    const highest = Math.max(
      ...rows.flatMap((r) => [r.amountMI, r.amountTK]),
      1,
    );

    return {
      monthlyData: rows,
      maxAmount: highest,
    };
  }, [transactions, totalMI, totalTK]);

  return (
    <div className="bg-surface rounded-2xl border border-line p-4 sm:p-6 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-bold text-ink-primary text-base">
            Rasio Pemasukan Per Bulan (MI & TK)
          </h3>
          <p className="text-xs text-ink-secondary mt-0.5">
            Arahkan kursor ke batang bulan untuk melihat rincian nominal
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-bold">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-mi-soft text-mi-ink">
            <span className="w-2.5 h-2.5 rounded-full bg-mi" />
            <span>Unit MI ({formatRupiah(totalMI)})</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-tk-soft text-tk-ink">
            <span className="w-2.5 h-2.5 rounded-full bg-tk" />
            <span>Unit TK ({formatRupiah(totalTK)})</span>
          </div>
        </div>
      </div>

      {/* Tampilan HP (< 768px) */}
      <div className="space-y-3 md:hidden">
        {monthlyData.map((row) => {
          const widthMI =
            row.amountMI > 0
              ? Math.max(Math.round((row.amountMI / maxAmount) * 100), 4)
              : 0;
          const widthTK =
            row.amountTK > 0
              ? Math.max(Math.round((row.amountTK / maxAmount) * 100), 4)
              : 0;

          return (
            <div
              key={row.month}
              className="p-3 rounded-xl bg-surface-subtle/60 border border-line-subtle space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-ink-primary">
                  {row.fullName}
                </span>
                <span className="text-[11px] font-semibold text-ink-muted">
                  {row.countMI + row.countTK} transaksi
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-bold text-mi-ink shrink-0">
                    MI
                  </span>
                  <div className="flex-1 h-2.5 bg-surface rounded-full overflow-hidden border border-line-subtle">
                    <div
                      className="h-full bg-mi rounded-full transition-all duration-300"
                      style={{ width: `${widthMI}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-ink-primary text-right shrink-0">
                    {formatShortRupiah(row.amountMI)} ({row.pctMI}%)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-7 text-[11px] font-bold text-tk-ink shrink-0">
                    TK
                  </span>
                  <div className="flex-1 h-2.5 bg-surface rounded-full overflow-hidden border border-line-subtle">
                    <div
                      className="h-full bg-tk rounded-full transition-all duration-300"
                      style={{ width: `${widthTK}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-ink-primary text-right shrink-0">
                    {formatShortRupiah(row.amountTK)} ({row.pctTK}%)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tampilan Desktop (>= 768px) */}
      <div className="hidden md:block pt-4 pb-6">
        <div className="relative h-64 pt-6 pb-0 px-2 border-b border-line flex items-end justify-between divide-x divide-line-subtle">
          <div className="absolute inset-x-0 top-6 bottom-0 flex flex-col justify-between pointer-events-none">
            <div className="border-b border-line-subtle w-full" />
            <div className="border-b border-line-subtle w-full" />
            <div className="border-b border-line-subtle w-full" />
            <div className="w-full" />
          </div>

          {monthlyData.map((row, idx) => {
            const {
              month,
              fullName,
              amountMI,
              amountTK,
              pctMI,
              pctTK,
              countMI,
              countTK,
            } = row;

            const heightMI =
              amountMI > 0
                ? Math.max(Math.round((amountMI / maxAmount) * 100), 6)
                : 0;
            const heightTK =
              amountTK > 0
                ? Math.max(Math.round((amountTK / maxAmount) * 100), 6)
                : 0;

            const isHovered = hoveredMonth === month;
            const isRightSide = idx >= monthlyData.length - 4;

            return (
              <div
                key={month}
                onMouseEnter={() => setHoveredMonth(month)}
                onMouseLeave={() => setHoveredMonth(null)}
                className={`relative ${
                  isHovered ? "z-30" : "z-10"
                } flex-1 h-full flex items-end justify-center gap-1 cursor-pointer hover:bg-surface-subtle/50 transition-colors px-1`}
              >
                {/* Tooltip Melayang */}
                {isHovered && (
                  <div
                    className={`absolute top-1/3 -translate-y-1/2 ${
                      isRightSide ? "right-full mr-2.5" : "left-full ml-2.5"
                    } z-40 pointer-events-none w-max rounded-lg bg-neutral-800/85 backdrop-blur-xs text-white px-3.5 py-2.5 shadow-lg`}
                  >
                    <span
                      className={`absolute top-1/2 -translate-y-1/2 ${
                        isRightSide
                          ? "-right-1.5 border-l-neutral-800/85 border-l-6 border-y-transparent border-y-6 border-r-0"
                          : "-left-1.5 border-r-neutral-800/85 border-r-6 border-y-transparent border-y-6 border-l-0"
                      } w-0 h-0`}
                    />
                    <p className="text-xs font-extrabold text-white mb-1.5">
                      {fullName}
                    </p>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-mi border border-white shrink-0" />
                        <span className="text-neutral-100">
                          Unit MI:{" "}
                          <strong className="text-white">
                            {formatRupiah(amountMI)}
                          </strong>{" "}
                          ({pctMI}% • {countMI} transaksi)
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 bg-tk border border-white shrink-0" />
                        <span className="text-neutral-100">
                          Unit TK:{" "}
                          <strong className="text-white">
                            {formatRupiah(amountTK)}
                          </strong>{" "}
                          ({pctTK}% • {countTK} transaksi)
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Batang Hijau (MI) */}
                <div className="h-full flex flex-col items-center justify-end">
                  <span className="block text-[9px] font-extrabold text-mi-ink mb-1">
                    {pctMI}%
                  </span>
                  <div className="w-3.5 lg:w-4 flex-1 flex items-end justify-center">
                    <div
                      className={`w-full ${
                        amountMI > 0
                          ? "bg-mi/85 border-2 border-b-0 border-mi"
                          : "bg-transparent"
                      } transition-all duration-300`}
                      style={{ height: `${heightMI}%` }}
                    />
                  </div>
                </div>

                {/* Batang Biru (TK) */}
                <div className="h-full flex flex-col items-center justify-end">
                  <span className="block text-[9px] font-extrabold text-tk-ink mb-1">
                    {pctTK}%
                  </span>
                  <div className="w-3.5 lg:w-4 flex-1 flex items-end justify-center">
                    <div
                      className={`w-full ${
                        amountTK > 0
                          ? "bg-tk/85 border-2 border-b-0 border-tk"
                          : "bg-transparent"
                      } transition-all duration-300`}
                      style={{ height: `${heightTK}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Label Nama Bulan Penuh Miring */}
        <div className="pt-3 px-2 flex items-start justify-between">
          {monthlyData.map(({ month, fullName }) => (
            <div key={month} className="flex-1 flex justify-center h-10">
              <span
                className={`inline-block origin-top-right -rotate-35 translate-y-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  hoveredMonth === month
                    ? "text-ink-primary font-bold"
                    : "text-ink-secondary"
                }`}
              >
                {fullName}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function UnitBreakdown({ stats, transactions = [] }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UnitCategoryCard
          unit="MI"
          title="Rincian Pemasukan MI"
          totalUnit={stats.totalMI}
          transactions={transactions}
        />
        <UnitCategoryCard
          unit="TK"
          title="Rincian Pemasukan TK"
          totalUnit={stats.totalTK}
          transactions={transactions}
        />
      </div>

      <MonthlyComparisonChart
        totalMI={stats.totalMI}
        totalTK={stats.totalTK}
        transactions={transactions}
      />
    </div>
  );
}
