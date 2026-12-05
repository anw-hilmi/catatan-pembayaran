import { FaWallet, FaBookOpen, FaShapes } from "react-icons/fa6";
import { formatRupiah } from "../utils/formatters";

const VARIANTS = {
  neutral: {
    border: "border-line",
    iconBg: "bg-surface-subtle text-ink-primary",
    valueText: "text-ink-primary",
    badge: null,
  },
  mi: {
    border: "border-mi-border",
    iconBg: "bg-mi-soft text-mi",
    valueText: "text-mi-ink",
    badge: "bg-mi-soft text-mi-ink",
  },
  tk: {
    border: "border-tk-border",
    iconBg: "bg-tk-soft text-tk",
    valueText: "text-tk-ink",
    badge: "bg-tk-soft text-tk-ink",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "neutral",
}) {
  const style = VARIANTS[variant] || VARIANTS.neutral;

  return (
    <div
      className={`bg-surface rounded-2xl p-5 border ${style.border} shadow-2xs relative overflow-hidden`}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          {style.badge ? (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${style.badge}`}
            >
              {title}
            </span>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {title}
            </span>
          )}

          {Icon && (
            <div
              className={`w-9 h-9 rounded-xl ${style.iconBg} flex items-center justify-center`}
            >
              <Icon />
            </div>
          )}
        </div>

        <p className={`text-2xl font-extrabold ${style.valueText}`}>{value}</p>
        {subtitle && (
          <p className="text-xs text-ink-secondary mt-1.5 font-medium">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

export default function SummaryCards({ stats, transactionCount = 0 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <StatCard
        title="Total Kas Masuk"
        value={formatRupiah(stats.totalAll)}
        subtitle={`${transactionCount} transaksi tercatat`}
        icon={FaWallet}
        variant="neutral"
      />
      <StatCard
        title="MI"
        value={formatRupiah(stats.totalMI)}
        subtitle="LKS & Infaq Siswa MI"
        icon={FaBookOpen}
        variant="mi"
      />
      <StatCard
        title="TK"
        value={formatRupiah(stats.totalTK)}
        subtitle="Tabungan, SPP & Pembayaran"
        icon={FaShapes}
        variant="tk"
      />
    </div>
  );
}
