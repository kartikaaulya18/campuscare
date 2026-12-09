
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ActionPengaduan({ id, status }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    const yakin = window.confirm(
      "Yakin ingin menghapus pengaduan ini?"
    );

    if (!yakin) return;

    setLoading(true);

    try {
      const response = await fetch(`/api/pengaduan/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus pengaduan.");
      }

      alert("Pengaduan berhasil dihapus!");
      router.refresh();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (status !== "Baru") {
    return null;
  }

  return (
    <div className="flex shrink-0 items-center justify-center gap-2 whitespace-nowrap">
      <button
        type="button"
        onClick={() => router.push(`/mahasiswa/pengaduan/${id}/edit`)}
        disabled={loading}
        className="rounded-lg bg-yellow-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-yellow-600 disabled:opacity-50"
      >
        Edit
      </button>

      <button
        type="button"
        onClick={handleDelete}
        disabled={loading}
        className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
      >
        {loading ? "Menghapus..." : "Hapus"}
      </button>
    </div>
  );
}
