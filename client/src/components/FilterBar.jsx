import { FaMagnifyingGlass } from "react-icons/fa6";

export default function FilterBar({
  selects = [],
  search,
  onSearchChange,
  searchPlaceholder = "Cari data...",
}) {
  const gridCols =
    selects.length === 1
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div
      className={`bg-surface rounded-2xl border border-line p-4 grid ${gridCols} gap-3`}
    >
      {selects.map((sel) => (
        <div key={sel.label}>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
            {sel.label}
          </label>
          <select
            value={sel.value}
            onChange={(e) => sel.onChange(e.target.value)}
            className="w-full rounded-xl border border-line px-3 py-2 text-sm font-medium text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
          >
            {sel.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ))}

      <div className={selects.length > 0 ? "sm:col-span-2" : "col-span-full"}>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-ink-muted mb-1">
          Pencarian Cepat
        </label>
        <div className="relative">
          <FaMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted text-xs" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-line pl-9 pr-4 py-2 text-sm text-ink-primary bg-surface focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
      </div>
    </div>
  );
}
