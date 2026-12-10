
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function FormPengaduanForm() {
  const router = useRouter();

  const [ruangan, setRuangan] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [ruanganId, setRuanganId] = useState("");
  const [kategoriId, setKategoriId] = useState("");
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [prioritas, setPrioritas] = useState("Sedang");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/api/pengaduan/referensi");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data.");
        }

        setRuangan(result.ruangan);

        const kategoriTerurut = [...result.kategori].sort((a, b) => {
          if (a.nama_kategori === "Fasilitas Lainnya") return 1;
          if (b.nama_kategori === "Fasilitas Lainnya") return -1;
          return a.nama_kategori.localeCompare(b.nama_kategori);
        });

        setKategori(kategoriTerurut);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoadingData(false);
      }
    }

    loadData();
  }, []);

  const ruanganTersedia = ruangan.filter(
    (item) =>
      item.status_gedung === "Tersedia" &&
      item.status_ruangan === "Tersedia"
  );

  function alasanTidakTersedia(item) {
    if (item.status_gedung !== "Tersedia") {
      return `Gedung ${item.status_gedung}`;
    }

    if (item.status_ruangan !== "Tersedia") {
      return `Ruangan ${item.status_ruangan}`;
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/pengaduan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ruanganId,
          kategoriId,
          judul,
          deskripsi,
          prioritas,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Pengaduan gagal dikirim.");
      }

      alert("Pengaduan berhasil dikirim!");
      router.push("/mahasiswa");
      router.refresh();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 sm:px-4";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
          Layanan Mahasiswa / Pengaduan
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Buat Pengaduan
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Sampaikan laporan kerusakan fasilitas kampus agar dapat segera
          ditindaklanjuti oleh pihak terkait.
        </p>
      </div>

      <div className="mb-6 flex gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3 sm:p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 font-bold text-blue-700">
          i
        </div>

        <div className="min-w-0">
          <p className="text-sm font-semibold text-blue-900">
            Sebelum mengirim laporan
          </p>

          <p className="mt-1 text-sm leading-5 text-blue-800">
            Pastikan lokasi, deskripsi, dan tingkat prioritas kerusakan
            sudah sesuai agar laporan lebih mudah ditangani.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-5 sm:px-8">
          <h2 className="font-bold text-slate-800">
            Formulir Laporan Kerusakan
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Lengkapi seluruh informasi berikut.
          </p>
        </div>

        <div className="p-4 sm:p-8">
          {message && (
            <div className="mb-5 break-words rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {message}
            </div>
          )}

          {loadingData ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500">
                Memuat data ruangan dan kategori...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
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
                      Tentukan lokasi fasilitas yang mengalami kerusakan.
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
                    const tersedia =
                      item.status_gedung === "Tersedia" &&
                      item.status_ruangan === "Tersedia";

                    const alasan = alasanTidakTersedia(item);

                    return (
                      <option
                        key={item.id}
                        value={item.id}
                        disabled={!tersedia}
                      >
                        {item.nama_gedung} - {item.nama_ruangan}
                        {!tersedia ? ` (${alasan})` : ""}
                      </option>
                    );
                  })}
                </select>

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

                {ruangan.length > 0 && ruanganTersedia.length === 0 && (
                  <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    Saat ini tidak ada gedung atau ruangan yang tersedia untuk
                    pengaduan.
                  </p>
                )}

                {ruangan.length === 0 && (
                  <p className="mt-3 text-xs text-slate-500">
                    Belum ada data ruangan yang tersedia.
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
                      Berikan informasi mengenai fasilitas yang rusak.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Kategori Kerusakan{" "}
                      <span className="text-red-500">*</span>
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
                      Judul Pengaduan{" "}
                      <span className="text-red-500">*</span>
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
                      Deskripsi Kerusakan{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      value={deskripsi}
                      onChange={(e) => setDeskripsi(e.target.value)}
                      maxLength={2000}
                      required
                      rows={5}
                      placeholder="Jelaskan kondisi kerusakan secara lengkap, misalnya sejak kapan terjadi dan bagaimana kondisinya..."
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                      {deskripsi.length}/2000 karakter
                    </p>
                  </div>

                  {/* Prioritas */}
                  <div>
                    <label className={labelClass}>
                      Tingkat Prioritas Kerusakan{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <select
                      value={prioritas}
                      onChange={(e) => setPrioritas(e.target.value)}
                      required
                      className={inputClass}
                    >
                      <option value="Rendah">Rendah</option>
                      <option value="Sedang">Sedang</option>
                      <option value="Tinggi">Tinggi</option>
                    </select>

                    <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 sm:p-4">
                      <p className="text-xs font-semibold text-slate-700">
                        Panduan menentukan prioritas:
                      </p>

                      <p className="text-xs leading-5 text-slate-500">
                        <span className="font-semibold text-green-700">
                          Rendah:
                        </span>{" "}
                        Kerusakan ringan dan tidak terlalu mengganggu aktivitas.
                      </p>

                      <p className="text-xs leading-5 text-slate-500">
                        <span className="font-semibold text-amber-600">
                          Sedang:
                        </span>{" "}
                        Kerusakan yang mulai mengganggu aktivitas.
                      </p>

                      <p className="text-xs leading-5 text-slate-500">
                        <span className="font-semibold text-red-600">
                          Tinggi:
                        </span>{" "}
                        Kerusakan serius yang membutuhkan penanganan segera.
                      </p>
                    </div>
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
                    disabled={
                      loading ||
                      ruanganTersedia.length === 0 ||
                      kategori.length === 0
                    }
                    className="w-full rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
                  >
                    {loading ? "Mengirim Pengaduan..." : "Kirim Pengaduan"}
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

                <p className="mt-3 text-center text-xs text-slate-400">
                  Pastikan informasi yang dimasukkan sudah benar.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
