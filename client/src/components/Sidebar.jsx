import {
  FaSchoolFlag,
  FaChartPie,
  FaCashRegister,
  FaFileInvoiceDollar,
  FaClockRotateLeft,
  FaUsers,
  FaXmark,
  FaBars,
  FaRightFromBracket,
} from "react-icons/fa6";

export default function Sidebar({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen,
  deletedCount = 0,
  onLogout,
  currentUser,
}) {
  const navItems = [
    { id: "dashboard", label: "Dashboard Keuangan", icon: FaChartPie },
    { id: "transaksi", label: "Input Pembayaran", icon: FaCashRegister },
    { id: "laporan", label: "Riwayat & Laporan", icon: FaFileInvoiceDollar },
    {
      id: "history",
      label: "Riwayat Terhapus",
      icon: FaClockRotateLeft,
      badge: deletedCount,
    },
    { id: "akun", label: "Kelola Akun", icon: FaUsers },
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  const visibleMenus = navItems.filter(
    (item) => item.id !== "akun" || currentUser?.role === "admin",
  );

  return (
    <>
      <header className="lg:hidden bg-surface border-b border-line px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand text-surface flex items-center justify-center shadow-xs">
            <FaSchoolFlag className="text-sm" />
          </div>
          <div>
            <h1 className="font-bold text-ink-primary text-base leading-tight">
              SIMKEU Terpadu
            </h1>
            <p className="text-[11px] text-ink-secondary font-medium">
              Administrasi MI & TK
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="p-2.5 rounded-xl bg-surface-subtle text-ink-primary hover:bg-surface-hover transition active:scale-95"
          aria-label="Buka Menu"
        >
          <FaBars className="text-lg" />
        </button>
      </header>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-overlay backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-surface border-r border-line flex flex-col justify-between transform transition-transform duration-200 ease-in-out overflow-y-auto ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="p-6 border-b border-line-subtle flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-brand text-surface flex items-center justify-center shadow-sm">
                <FaSchoolFlag className="text-lg" />
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-brand block">
                  Satu Portal
                </span>
                <h1 className="font-extrabold text-ink-primary text-lg leading-tight">
                  SIMKEU MI & TK
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-2 rounded-lg text-ink-muted hover:text-ink-primary"
              aria-label="Tutup Menu"
            >
              <FaXmark className="text-lg" />
            </button>
          </div>

          <nav className="p-4 space-y-1.5 mt-1">
            {visibleMenus.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                    isActive
                      ? "bg-brand-soft text-brand-ink font-semibold shadow-2xs"
                      : "text-ink-secondary font-medium hover:bg-surface-subtle hover:text-ink-primary"
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>

                  {item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        isActive
                          ? "bg-brand text-surface"
                          : "bg-danger-soft text-danger-ink"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 rounded-2xl  border-line space-y-2.5">
          <button
            type="button"
            onClick={onLogout}
            className="group w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-surface border border-danger-border/70 hover:bg-danger hover:border-danger text-danger-ink hover:text-surface text-xs font-bold shadow-2xs transition-all active:scale-95"
          >
            <FaRightFromBracket className="transition-transform group-hover:-translate-x-0.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
