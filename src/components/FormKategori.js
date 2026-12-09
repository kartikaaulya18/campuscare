
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FormKategori({ kategori }) {
  const router = useRouter();

  const [namaKategori, setNamaKategori] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  function resetForm() {
    setNamaKategori("");
    setEditId(null);
  }

  function mulaiEdit(item) {
    setEditId(item.id);
    setNamaKategori(item.nama_kategori);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        editId ? `/api/kategori/${editId}` : "/api/kategori",
        {
          method: editId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nama_kategori: namaKategori,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menyimpan kategori.");
      }

      alert(result.message);
      resetForm();
      router.refresh();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    const yakin = window.confirm("Yakin ingin menghapus kategori ini?");

    if (!yakin) return;

    try {
      const response = await fetch(`/api/kategori/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus kategori.");
      }

      alert(result.message);
      router.refresh();
    } catch (error) {
      alert(error.message);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="mt-8 space-y-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-lg font-bold text-blue-700">
              {editId ? "✎" : "+"}
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                {editId ? "Edit Kategori" : "Tambah Kategori"}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {editId
                  ? "Perbarui nama kategori kerusakan."
                  : "Tambahkan kategori kerusakan fasilitas kampus."}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
          <div>
            <label className={labelClass}>
              Nama Kategori <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              value={namaKategori}
              onChange={(e) => setNamaKategori(e.target.value)}
              placeholder="Contoh: Jaringan Internet"
              maxLength={100}
              required
              className={inputClass}
            />
          </div>

          <div className="border-t border-slate-100 pt-5">
            <p className="mb-4 text-xs text-slate-400">
              <span className="text-red-500">*</span> Wajib diisi
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
              >
                {loading
                  ? "Menyimpan..."
                  : editId
                  ? "Simpan Perubahan"
                  : "Tambah Kategori"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:w-1/3"
              >
                Batal
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <h2 className="font-bold text-slate-800">
              Daftar Kategori Kerusakan
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Jenis kerusakan fasilitas yang tersedia.
            </p>
          </div>

          <div className="w-fit rounded-xl bg-blue-50 px-4 py-2">
            <p className="text-xs text-blue-600">Total Kategori</p>
            <p className="text-lg font-bold text-blue-800">
              {kategori.length}
            </p>
          </div>
        </div>

        {kategori.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-xl">
              🛠️
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-700">
              Belum ada data kategori
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Tambahkan kategori melalui formulir di atas.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-4 font-semibold">No.</th>
                  <th className="px-6 py-4 font-semibold">Nama Kategori</th>
                  <th className="px-6 py-4 text-center font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>
                {kategori.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 last:border-0 transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 text-slate-400">
                      {index + 1}
                    </td>

                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {item.nama_kategori}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => mulaiEdit(item)}
                          className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
