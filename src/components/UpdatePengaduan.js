
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UpdatePengaduan({ id, status }) {
  const router = useRouter();

  const [keterangan, setKeterangan] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const statusBerikutnya =
    status === "Baru"
      ? "Diproses"
      : status === "Diproses"
      ? "Selesai"
      : null;

  async function handleUpdate() {
    if (!keterangan.trim()) {
      setMessage("Keterangan penanganan wajib diisi.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`/api/pengaduan/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: statusBerikutnya,
          keterangan,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui status.");
      }

      alert("Status pengaduan berhasil diperbarui!");
      setKeterangan("");
      router.refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (!statusBerikutnya) {
    return null;
  }

  return (
    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Tindakan Admin
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Perbarui perkembangan penanganan pengaduan.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          <span className="text-xs font-semibold text-blue-700">
            Status berikutnya: {statusBerikutnya}
          </span>
        </div>
      </div>

      {/* Keterangan */}
      <div className="mt-5">
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Keterangan Penanganan
          <span className="ml-1 text-red-500">*</span>
        </label>

        <textarea
          value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Contoh: Kerusakan sudah diperiksa dan sedang ditangani oleh petugas."
          className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        />

        <p className="mt-1 text-right text-xs text-slate-400">
          {keterangan.length}/1000 karakter
        </p>
      </div>

      {/* Pesan error */}
      {message && (
        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {message}
        </div>
      )}

      {/* Tombol */}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={handleUpdate}
          disabled={loading}
          className="w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {loading
            ? "Menyimpan..."
            : `Ubah Status ke ${statusBerikutnya}`}
        </button>
      </div>
    </div>
  );
}
