import { useState } from "react";
import { Outlet } from "react-router-dom";
import { LuMenu } from "react-icons/lu";
import Sidebar from "../Sidebar";

export default function AuthenticatedLayout({ currentUser, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deletedCount, setDeletedCount] = useState(0);

  return (
    <div className="min-h-screen bg-canvas flex">
      <Sidebar
        currentUser={currentUser}
        deletedCount={deletedCount}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onLogout={onLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-20 bg-surface/90 backdrop-blur-md border-b border-line px-4 py-3 flex items-center justify-between print:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl border border-line text-ink-secondary hover:bg-surface-subtle"
          >
            <LuMenu className="w-5 h-5" />
          </button>
          <span className="flex items-center gap-2 font-extrabold text-sm text-ink-primary">
            <img
              src="/logo.png"
              alt=""
              className="w-7 h-7 object-contain"
            />
            SIMKEU MI & TK
          </span>
          <div className="w-9" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet context={{ setDeletedCount }} />
        </main>
      </div>
    </div>
  );
}
