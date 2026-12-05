import { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa6";

export function Td({ children, className = "" }) {
  return (
    <td className={`py-3.5 px-4 whitespace-nowrap ${className}`}>{children}</td>
  );
}

function MobileAccordionCard({ card, isOpen, onToggle }) {
  const { topLeft, topRight, bottomLeft, details = [] } = card;

  return (
    <div className="bg-surface rounded-2xl border border-line shadow-2xs overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 flex items-center justify-between gap-3 text-left"
      >
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 flex-1">
          <div>
            <span className="text-[11px] text-ink-muted block">
              {topLeft.label}
            </span>
            <div className="text-sm font-bold text-ink-primary">
              {topLeft.value}
            </div>
          </div>

          {topRight && (
            <div>
              <span className="text-[11px] text-ink-muted block">
                {topRight.label}
              </span>
              <div className="mt-0.5">{topRight.value}</div>
            </div>
          )}

          {bottomLeft && (
            <div className="col-span-2">
              <span className="text-[11px] text-ink-muted block">
                {bottomLeft.label}
              </span>
              <div
                className={`text-sm font-bold ${
                  bottomLeft.valueClass || "text-ink-primary"
                }`}
              >
                {bottomLeft.value}
              </div>
            </div>
          )}
        </div>

        {isOpen ? (
          <FaChevronUp className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
        ) : (
          <FaChevronDown className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
        )}
      </button>

      {isOpen && details.length > 0 && (
        <div className="px-4 pb-4 pt-3 border-t border-line-subtle space-y-3">
          {details.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-2 items-center gap-4"
            >
              <span className="text-xs text-ink-secondary">{row.label}</span>
              <div className="text-xs font-semibold text-ink-primary">
                {row.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Tabel({
  headers = [],
  data = [],
  renderRow,
  mobileCard,
  getRowKey = (item, idx) => item.id ?? idx,
  emptyMessage = "Tidak ada data.",
  align = "center",
  rightAlignLast = false,
  fixed = false,
  itemsPerPage = 10,
}) {
  const [openRows, setOpenRows] = useState({});
  const [currentPage, setCurrentPage] = useState(1);

  const toggleRow = (key) => {
    setOpenRows((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const showPagination = data.length > itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedData = data.slice(startIndex, startIndex + itemsPerPage);

  const alignStyles = {
    left: "text-left",
    center: "text-center [&_th]:text-center [&_td]:text-center",
    between:
      "text-left [&_th:not(:first-child):not(:last-child)]:text-center [&_td:not(:first-child):not(:last-child)]:text-center [&_th:last-child]:text-right [&_td:last-child]:text-right",
  };

  const tableLayout = fixed ? "table-fixed" : "table-auto";

  return (
    <div>
      {mobileCard && (
        <div className="space-y-3 lg:hidden">
          {paginatedData.length === 0 ? (
            <div className="bg-surface rounded-2xl border border-line p-6 text-center text-xs text-ink-muted">
              {emptyMessage}
            </div>
          ) : (
            paginatedData.map((item, idx) => {
              const key = getRowKey(item, startIndex + idx);
              return (
                <MobileAccordionCard
                  key={key}
                  card={mobileCard(item)}
                  isOpen={!!openRows[key]}
                  onToggle={() => toggleRow(key)}
                />
              );
            })
          )}
        </div>
      )}

      <div
        className={`${mobileCard ? "hidden lg:block" : "block"} ${
          showPagination ? "rounded-t-2xl" : "rounded-2xl"
        } bg-surface border border-line shadow-2xs overflow-hidden`}
      >
        <div className="overflow-x-auto">
          <table
            className={`w-full border-collapse [&_tr]:divide-x [&_tr]:divide-line ${tableLayout} ${alignStyles[align] || alignStyles.center}`}
          >
            <thead>
              <tr className="border-b border-line bg-surface-subtle text-ink-secondary text-[11px] font-semibold uppercase tracking-wider">
                {headers.map((header, idx) => {
                  const isLast = idx === headers.length - 1;
                  const lastRightClass =
                    isLast && rightAlignLast && align !== "between"
                      ? "text-right"
                      : "";

                  return (
                    <th
                      key={`${header}-${idx}`}
                      className={`py-3.5 px-4 ${lastRightClass}`}
                    >
                      {header}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {paginatedData.length === 0 ? (
                <tr>
                  <td
                    colSpan={headers.length}
                    className="py-8 text-center text-sm text-ink-muted"
                  >
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, idx) =>
                  renderRow(item, startIndex + idx),
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showPagination && (
        <div className="mt-3 lg:mt-0 px-5 py-3 bg-surface-subtle border border-line lg:border-t-0 rounded-2xl lg:rounded-t-none flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="text-xs text-ink-secondary">
            Menampilkan <strong>{startIndex + 1}</strong> -{" "}
            <strong>{Math.min(startIndex + itemsPerPage, data.length)}</strong>{" "}
            dari <strong>{data.length}</strong> data
          </span>

          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={safePage === 1}
              className="px-3 py-1.5 rounded-lg border border-line bg-surface text-ink-primary disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-hover transition-all font-medium"
            >
              Prev
            </button>
            <span className="text-xs font-semibold text-brand px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={safePage === totalPages}
              className="px-3 py-1.5 rounded-lg border border-line bg-surface text-ink-primary disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-hover transition-all font-medium"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
