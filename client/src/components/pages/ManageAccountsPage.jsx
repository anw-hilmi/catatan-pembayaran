import { useState, useMemo } from "react";
import {
  FaUserPlus,
  FaPenToSquare,
  FaTrashCan,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa6";
import PageHeader from "../PageHeader";
import FilterBar from "../FilterBar";
import Tabel, { Td } from "../Tabel";

export default function ManageAccountsPage({
  accounts = [],
  onOpenAdd,
  onOpenEdit,
  onOpenDelete,
}) {
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [visiblePasswords, setVisiblePasswords] = useState({});

  const togglePassword = (id) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredAccounts = useMemo(() => {
    const q = search.toLowerCase();
    return accounts.filter((acc) => {
      const matchRole = roleFilter === "ALL" || acc.role === roleFilter;
      const matchQuery =
        acc.username.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.role.toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [accounts, roleFilter, search]);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Kelola Akun Pengguna"
        subtitle="Lihat, tambah, ubah, atau hapus akun akses Admin dan Guru."
        actionLabel="Tambah Akun"
        actionIcon={FaUserPlus}
        onAction={onOpenAdd}
        actionVariant="brand"
      />

      <FilterBar
        selects={[
          {
            label: "Peran Akun",
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { value: "ALL", label: "Semua Akun" },
              { value: "admin", label: "Admin" },
              { value: "guru", label: "Guru" },
            ],
          },
        ]}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari email atau username..."
      />

      <Tabel
        headers={["Peran", "Email", "Username", "Sandi", "Aksi"]}
        data={filteredAccounts}
        emptyMessage="Tidak ada akun yang sesuai dengan filter."
        mobileCard={(acc) => {
          const isAdmin = acc.role === "admin";
          const isShown = !!visiblePasswords[acc.id];
          return {
            topLeft: { label: "Username", value: acc.username },
            topRight: {
              label: "Peran",
              value: (
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase ${
                    isAdmin
                      ? "bg-mi-soft text-mi-ink"
                      : "bg-tk-soft text-tk-ink"
                  }`}
                >
                  {acc.role}
                </span>
              ),
            },
            bottomLeft: {
              label: "Email",
              value: acc.email,
              valueClass: "text-ink-primary font-semibold",
            },
            details: [
              {
                label: "Sandi",
                value: (
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono">
                      {isShown ? acc.password : "••••••"}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePassword(acc.id)}
                      className="text-ink-muted hover:text-ink-primary"
                    >
                      {isShown ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                ),
              },
              {
                label: "Aksi",
                value: (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(acc)}
                      className="p-2 rounded-lg bg-surface-subtle hover:bg-warning-soft text-ink-primary hover:text-warning-ink text-xs transition"
                    >
                      <FaPenToSquare />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDelete(acc)}
                      className="p-2 rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger-ink text-xs transition"
                    >
                      <FaTrashCan />
                    </button>
                  </div>
                ),
              },
            ],
          };
        }}
        renderRow={(acc) => {
          const isAdmin = acc.role === "admin";
          const isShown = !!visiblePasswords[acc.id];
          return (
            <tr key={acc.id} className="hover:bg-surface-subtle/70 transition">
              <Td>
                <span
                  className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase ${
                    isAdmin
                      ? "bg-mi-soft text-mi-ink"
                      : "bg-tk-soft text-tk-ink"
                  }`}
                >
                  {acc.role}
                </span>
              </Td>
              <Td className="font-medium text-ink-primary">{acc.email}</Td>
              <Td className="font-bold text-ink-primary">{acc.username}</Td>
              <Td>
                <div className="inline-flex items-center gap-2">
                  <span className="font-mono text-xs text-ink-secondary">
                    {isShown ? acc.password : "••••••"}
                  </span>
                  <button
                    type="button"
                    onClick={() => togglePassword(acc.id)}
                    className="p-1 rounded text-ink-muted hover:text-ink-primary transition"
                    title={isShown ? "Sembunyikan sandi" : "Lihat sandi"}
                  >
                    {isShown ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </Td>
              <Td className="text-right">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenEdit(acc)}
                    className="p-2 rounded-lg bg-surface-subtle hover:bg-warning-soft text-ink-primary hover:text-warning-ink text-xs transition"
                    title="Edit Akun"
                  >
                    <FaPenToSquare />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenDelete(acc)}
                    className="p-2 rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger-ink text-xs transition"
                    title="Hapus Akun"
                  >
                    <FaTrashCan />
                  </button>
                </div>
              </Td>
            </tr>
          );
        }}
      />
    </section>
  );
}
