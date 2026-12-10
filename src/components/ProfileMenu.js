
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProfileMenu({ nama, email, role }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const profileUrl =
    role === "admin" ? "/admin/profil" : "/mahasiswa/profil";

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
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-white/10"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
          {nama?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="hidden min-w-0 text-left sm:block">
          <p className="max-w-[160px] truncate text-sm font-semibold text-white">
            {nama}
          </p>

          <p className="text-xs text-slate-300">
            {role === "admin" ? "Administrator" : "Mahasiswa"}
          </p>
        </div>

        <span
          className={`text-sm text-slate-300 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          ⌄
        </span>
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Tutup menu profil"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-950/20">
            <div className="border-b border-slate-100 px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                  {nama?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {nama}
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {role === "admin" ? "Administrator" : "Mahasiswa"}
                  </p>
                </div>
              </div>

              <p className="mt-3 break-all text-xs text-slate-500">
                {email}
              </p>
            </div>

            <div className="space-y-1 p-2">
              <Link
                href={profileUrl}
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
              >
                <span>👤</span>
                Lihat Profil
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {loading ? "Sedang keluar..." : "Keluar dari akun"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
