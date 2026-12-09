
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function formatTanggal(tanggal) {
  return new Date(tanggal).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotifikasiMahasiswa() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [notifikasi, setNotifikasi] = useState([]);
  const [belumDibaca, setBelumDibaca] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [memproses, setMemproses] = useState(null);

  const ambilNotifikasi = useCallback(async () => {
    try {
      const response = await fetch("/api/notifikasi", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal mengambil notifikasi."
        );
      }

      setNotifikasi(result.data || []);
      setBelumDibaca(result.belumDibaca || 0);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    ambilNotifikasi();

    const interval = setInterval(() => {
      ambilNotifikasi();
    }, 30000);

    return () => clearInterval(interval);
  }, [ambilNotifikasi]);

  async function toggleNotifikasi() {
    const akanDibuka = !open;
    setOpen(akanDibuka);

    if (akanDibuka) {
      await ambilNotifikasi();
    }
  }

  async function bukaNotifikasi(item) {
    setMemproses(item.id);

    try {
      // Tandai sudah dibaca hanya jika belum dibaca
      if (!item.dibaca) {
        const response = await fetch(
          `/api/notifikasi/${item.id}`,
          {
            method: "PATCH",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Gagal memperbarui notifikasi."
          );
        }

        setNotifikasi((sebelumnya) =>
          sebelumnya.map((notif) =>
            notif.id === item.id
              ? { ...notif, dibaca: true }
              : notif
          )
        );

        setBelumDibaca((jumlah) =>
          Math.max(0, jumlah - 1)
        );
      }

      // Tetap arahkan ke pengaduan meskipun sudah dibaca
      setOpen(false);

      router.push(
        `/mahasiswa#pengaduan-${item.pengaduan_id}`
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setMemproses(null);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleNotifikasi}
        aria-label="Buka notifikasi"
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M10 21h4"
          />
        </svg>

        {belumDibaca > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
            {belumDibaca > 99 ? "99+" : belumDibaca}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 z-50 mt-3 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
              <div>
                <h3 className="font-bold text-slate-800">
                  Notifikasi
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Pembaruan pengaduan kamu
                </p>
              </div>

              {belumDibaca > 0 && (
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                  {belumDibaca} belum dibaca
                </span>
              )}
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {loading ? (
                <div className="px-4 py-10 text-center">
                  <div className="mx-auto h-6 w-6 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                  <p className="mt-3 text-xs text-slate-500">
                    Memuat notifikasi...
                  </p>
                </div>
              ) : error ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={ambilNotifikasi}
                    className="mt-3 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : notifikasi.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      className="h-6 w-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10 21h4"
                      />
                    </svg>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    Belum ada notifikasi
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Pembaruan dari admin akan muncul di sini.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {notifikasi.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={memproses === item.id}
                      onClick={() => bukaNotifikasi(item)}
                      className={`flex w-full gap-3 p-4 text-left transition hover:bg-slate-50 disabled:opacity-60 ${
                        !item.dibaca ? "bg-blue-50/60" : "bg-white"
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${
                          item.status_pengaduan === "Selesai"
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-blue-100 text-blue-600"
                        }`}
                      >
                        {item.status_pengaduan === "Selesai"
                          ? "✓"
                          : "📩"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-slate-800">
                            {item.judul}
                          </p>

                          {!item.dibaca && (
                            <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[9px] font-bold text-blue-700">
                              BARU
                            </span>
                          )}
                        </div>

                        <p className="mt-1 truncate text-xs font-medium text-slate-500">
                          {item.judul_pengaduan}
                        </p>

                        <p className="mt-1 line-clamp-2 whitespace-pre-line text-xs leading-5 text-slate-600">
                          {item.pesan}
                        </p>

                        <p className="mt-2 text-[10px] text-slate-400">
                          {formatTanggal(item.created_at)}
                        </p>
                      </div>

                      <span className="self-center text-slate-400">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
              <p className="text-center text-[11px] text-slate-400">
                Notifikasi pembaruan pengaduan CampusCare
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
