
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FormEditPengaduan({ data, ruangan, kategori }) {
  const router = useRouter();

  const [ruanganId, setRuanganId] = useState(String(data.ruangan_id));
  const [kategoriId, setKategoriId] = useState(String(data.kategori_id));
  const [judul, setJudul] = useState(data.judul);
  const [deskripsi, setDeskripsi] = useState(data.deskripsi);
  const [loading, setLoading] = useState(false);

  const ruanganTerpilih = ruangan.find(
    (item) => String(item.id) === ruanganId
  );

  function tersedia(item) {
    return (
      item.status_gedung === "Tersedia" &&
      item.status_ruangan === "Tersedia"
    );
  }

  function alasanTidakTersedia(item) {
    if (item.status_gedung !== "Tersedia") {
      return `Gedung ${item.status_gedung}`;
    }

    if (item.status_ruangan !== "Tersedia") {
      return `Ruangan ${item.status_ruangan}`;
    }

    return "";
  }

  const semuaLokasiTersedia = ruangan.some(tersedia);

  const lokasiValid =
    ruanganTerpilih && tersedia(ruanganTerpilih);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!lokasiValid) {
      alert(
        "Lokasi yang dipilih sedang tidak tersedia. Silakan pilih gedung dan ruangan lain."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/pengaduan/${data.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ruanganId,
          kategoriId,
          judul,
          deskripsi,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui pengaduan.");
      }

      alert("Pengaduan berhasil diperbarui!");
      router.push("/mahasiswa");
      router.refresh();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 sm:px-4";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-5 sm:mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 sm:text-xs">
          Layanan Mahasiswa / Pengaduan
        </p>

        <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-3xl">
          Edit Pengaduan
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Perbarui informasi laporan kerusakan fasilitas kampus yang sudah
          kamu kirimkan.
        </p>
      </div>

      <div className="mb-5 flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-3 sm:mb-6 sm:p-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-bold text-amber-700 sm:h-9 sm:w-9">
          !
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-amber-900">
            Periksa kembali perubahan
          </p>

          <p className="mt-1 text-xs leading-5 text-amber-800 sm:text-sm">
            Pastikan lokasi dan detail kerusakan sudah benar sebelum
            menyimpan perubahan.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-8 sm:py-5">
          <h2 className="text-sm font-bold text-slate-800 sm:text-base">
            Formulir Edit Pengaduan
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Ubah informasi yang ingin diperbarui.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:space-y-6 sm:p-8">
          {/* Lokasi */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700">
                01
              </span>

              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800">
                  Lokasi Kerusakan
                </h3>

                <p className="text-xs leading-5 text-slate-400">
                  Perbarui lokasi fasilitas yang dilaporkan.
                </p>
              </div>
            </div>

            <label className={labelClass}>
              Gedung dan Ruangan <span className="text-red-500">*</span>
            </label>

            <select
              value={ruanganId}
              onChange={(e) => setRuanganId(e.target.value)}
              required
              className={inputClass}
            >
              <option value="">Pilih gedung dan ruangan</option>

              {ruangan.map((item) => {
                const isTersedia = tersedia(item);
                const isSelected = String(item.id) === ruanganId;

                return (
                  <option
                    key={item.id}
                    value={item.id}
                    disabled={!isTersedia && !isSelected}
                  >
                    {item.nama_gedung} - {item.nama_ruangan}
                    {!isTersedia
                      ? ` (${alasanTidakTersedia(item)} - Lokasi lama)`
                      : ""}
                  </option>
                );
              })}
            </select>

            {!lokasiValid && ruanganTerpilih && (
              <p className="mt-3 break-words rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Lokasi pengaduan sebelumnya sedang tidak tersedia (
                {alasanTidakTersedia(ruanganTerpilih)}). Silakan pilih lokasi
                lain yang tersedia sebelum menyimpan perubahan.
              </p>
            )}

            {ruangan.length > 0 && (
              <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 sm:p-4">
                <p className="text-xs font-semibold text-slate-700">
                  Keterangan lokasi:
                </p>

                <p className="text-xs leading-5 text-amber-700">
                  Sedang Pemeliharaan: sementara tidak dapat dipilih.
                </p>

                <p className="text-xs leading-5 text-red-700">
                  Tidak Dapat Digunakan: tidak dapat dipilih.
                </p>
              </div>
            )}

            {ruangan.length === 0 && (
              <p className="mt-3 text-xs text-slate-500">
                Belum ada data ruangan.
              </p>
            )}

            {ruangan.length > 0 && !semuaLokasiTersedia && (
              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Saat ini tidak ada gedung atau ruangan yang tersedia.
              </p>
            )}
          </div>

          <div className="border-t border-slate-100" />

          {/* Detail Kerusakan */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-700">
                02
              </span>

              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-800">
                  Detail Kerusakan
                </h3>

                <p className="text-xs leading-5 text-slate-400">
                  Perbarui informasi mengenai kerusakan fasilitas.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Kategori Kerusakan <span className="text-red-500">*</span>
                </label>

                <select
                  value={kategoriId}
                  onChange={(e) => setKategoriId(e.target.value)}
                  required
                  className={inputClass}
                >
                  <option value="">Pilih kategori kerusakan</option>

                  {kategori.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nama_kategori}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Judul Pengaduan <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  maxLength={150}
                  required
                  placeholder="Contoh: AC ruang kelas tidak dingin"
                  className={inputClass}
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {judul.length}/150 karakter
                </p>
              </div>

              <div>
                <label className={labelClass}>
                  Deskripsi Kerusakan <span className="text-red-500">*</span>
                </label>

                <textarea
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  maxLength={2000}
                  required
                  rows={5}
                  placeholder="Jelaskan kondisi kerusakan secara lengkap..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {deskripsi.length}/2000 karakter
                </p>
              </div>
            </div>
          </div>

          {/* Tombol */}
          <div className="border-t border-slate-100 pt-5">
            <p className="mb-4 text-xs text-slate-400">
              <span className="text-red-500">*</span> Wajib diisi
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={loading || !lokasiValid || !semuaLokasiTersedia}
                className="w-full rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
              >
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>

              <button
                type="button"
                onClick={() => router.push("/mahasiswa")}
                disabled={loading}
                className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:w-1/3"
              >
                Batal
              </button>
            </div>

            <p className="mt-3 text-center text-xs leading-5 text-slate-400">
              Pastikan informasi yang diperbarui sudah benar.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
