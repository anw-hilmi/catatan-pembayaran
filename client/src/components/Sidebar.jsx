import {
  FaChartPie,
  FaCashRegister,
  FaFileInvoiceDollar,
  FaClockRotateLeft,
  FaUsers,
  FaXmark,
  FaRightFromBracket,
} from "react-icons/fa6";
import { NavLink } from "react-router-dom";

export default function Sidebar({
  isOpen,
  setIsOpen,
  deletedCount = 0,
  onLogout,
  currentUser,
}) {
  const navItems = [
    {
      to: "/dashboard",
      label: "Dashboard Keuangan",
      icon: FaChartPie,
      end: true,
    },
    { to: "/input", label: "Input Pembayaran", icon: FaCashRegister },
    { to: "/catatan", label: "Catatan Pembayaran", icon: FaFileInvoiceDollar },
    {
      to: "/riwayat?status=deleted",
      label: "Riwayat Terhapus",
      icon: FaClockRotateLeft,
      badge: deletedCount,
    },
    { to: "/akun", label: "Kelola Akun", icon: FaUsers },
  ];

  const handleSelectTab = () => {
    setIsOpen(false);
  };

  const visibleMenus = navItems.filter(
    (item) => item.to !== "/akun" || currentUser?.role === "admin",
  );

  return (
    <>
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-overlay backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-dvh w-72 max-w-[85vw] bg-surface border-r border-line flex flex-col transform transition-transform duration-200 ease-in-out print:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 sm:p-6  flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center ">
              <img
                src="/logo.png"
                alt="Logo Yayasan Pendidikan Islam Nur Nabawiy"
                className="w-full h-full object-contain p-1.5"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brand block truncate">
                Satu Portal
              </span>
              <h1 className="font-extrabold text-ink-primary text-base sm:text-lg leading-tight truncate">
                SIMKEU MI & TK
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-2 shrink-0 rounded-lg text-ink-muted hover:text-ink-primary"
            aria-label="Tutup Menu"
          >
            <FaXmark className="text-lg" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
          {visibleMenus.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={handleSelectTab}
                className={({ isActive }) =>
                  `w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                    isActive
                      ? "bg-brand-soft text-brand-ink font-semibold shadow-2xs"
                      : "text-ink-secondary font-medium hover:bg-surface-subtle hover:text-ink-primary"
                  }`
                }
              >
                <span className="flex items-center gap-3.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.badge > 0 && (
                  <span className="px-2 py-0.5 shrink-0 rounded-full text-[11px] font-bold bg-danger-soft text-danger-ink">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-line-subtle shrink-0">
          <button
            type="button"
            onClick={onLogout}
            className="group w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-surface border border-danger-border/70 hover:bg-danger hover:border-danger text-danger-ink hover:text-surface text-xs font-bold shadow-2xs transition-all active:scale-95"
          >
            <FaRightFromBracket className="shrink-0 transition-transform group-hover:-translate-x-0.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
