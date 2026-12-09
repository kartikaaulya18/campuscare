
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfileMenu({ nama, email, role }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    setLoading(true);

    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Gagal logout");
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      alert("Gagal keluar dari akun. Coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-100"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
          {nama?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="text-left">
          <p className="text-sm font-semibold text-slate-800">
            {nama}
          </p>
          <p className="text-xs text-slate-500">
            {role === "admin" ? "Administrator" : "Mahasiswa"}
          </p>
        </div>

        <span className="text-slate-500">⌄</span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
          <p className="font-semibold text-slate-800">{nama}</p>
          <p className="mt-1 break-all text-xs text-slate-500">
            {email}
          </p>

          <div className="my-3 border-t border-slate-200" />

          <button
            onClick={handleLogout}
            disabled={loading}
            className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {loading ? "Sedang keluar..." : "Keluar dari akun"}
          </button>
        </div>
      )}
    </div>
  );
}
