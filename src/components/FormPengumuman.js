
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function FormPengumuman() {
  const router = useRouter();

  const [pengumuman, setPengumuman] = useState([]);
  const [judul, setJudul] = useState("");
  const [isi, setIsi] = useState("");
  const [kategori, setKategori] = useState("Umum");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  async function ambilPengumuman() {
    try {
      const response = await fetch("/api/pengumuman");
      const data = await response.json();

      if (response.ok) {
        setPengumuman(data.pengumuman || []);
      } else {
        alert(data.message || "Gagal mengambil pengumuman.");
      }
    } catch {
      alert("Terjadi kesalahan saat mengambil pengumuman.");
    }
  }

  useEffect(() => {
    ambilPengumuman();
  }, []);

  function resetForm() {
    setJudul("");
    setIsi("");
    setKategori("Umum");
    setEditId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!judul.trim() || !isi.trim() || !kategori.trim()) {
      alert("Semua kolom wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        editId ? `/api/pengumuman/${editId}` : "/api/pengumuman",
        {
          method: editId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            judul,
            isi,
            kategori,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Gagal menyimpan pengumuman.");
        return;
      }

      alert(data.message);
      resetForm();
      await ambilPengumuman();
      router.refresh();
    } catch {
      alert("Terjadi kesalahan saat menyimpan pengumuman.");
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(item) {
    setEditId(item.id);
    setJudul(item.judul);
    setIsi(item.isi);
    setKategori(item.kategori);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    const yakin = confirm("Yakin ingin menghapus pengumuman ini?");

    if (!yakin) return;

    try {
      const response = await fetch(`/api/pengumuman/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Gagal menghapus pengumuman.");
        return;
      }

      alert(data.message);
      await ambilPengumuman();
      router.refresh();
    } catch {
      alert("Terjadi kesalahan saat menghapus pengumuman.");
    }
  }

  return (
    <div className="space-y-8">
      {/* FORM PENGUMUMAN */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-800">
            {editId ? "Edit Pengumuman" : "Buat Pengumuman"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Buat informasi terbaru untuk mahasiswa.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Judul Pengumuman
            </label>
            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              maxLength={255}
              placeholder="Masukkan judul pengumuman"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Kategori
            </label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="Umum">Umum</option>
              <option value="Fasilitas">Fasilitas</option>
              <option value="Pemeliharaan">Pemeliharaan</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Isi Pengumuman
            </label>
            <textarea
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              rows={5}
              placeholder="Tuliskan isi pengumuman..."
              className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "Menyimpan..."
                : editId
                  ? "Simpan Perubahan"
                  : "Terbitkan Pengumuman"}
            </button>

            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* DAFTAR PENGUMUMAN */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800">
            Daftar Pengumuman
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Pengumuman yang sudah dibuat oleh admin.
          </p>
        </div>

        {pengumuman.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-slate-600">
              Belum ada pengumuman.
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Pengumuman yang diterbitkan akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pengumuman.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {item.kategori}
                    </span>
                    <span className="text-xs text-slate-400">
                      {item.sumber}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-800">
                    {item.judul}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                    {item.isi}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {new Date(item.created_at).toLocaleString("id-ID")}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="rounded-lg bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
