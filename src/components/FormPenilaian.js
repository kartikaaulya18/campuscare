
"use client";

import { useEffect, useState } from "react";

export default function FormPenilaian() {
  const [data, setData] = useState([]);
  const [rating, setRating] = useState({});
  const [komentar, setKomentar] = useState({});
  const [loading, setLoading] = useState(true);
  const [mengirim, setMengirim] = useState(null);
  const [pesan, setPesan] = useState({});

  async function ambilData() {
    try {
      const response = await fetch("/api/penilaian");
      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.message || "Gagal mengambil data.");
      }

      setData(hasil.data || []);
    } catch (error) {
      setPesan({ error: error.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ambilData();
  }, []);

  async function kirimPenilaian(id) {
    if (!rating[id]) {
      setPesan({
        [id]: { error: "Silakan pilih rating terlebih dahulu." },
      });
      return;
    }

    setMengirim(id);
    setPesan({});

    try {
      const response = await fetch("/api/penilaian", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pengaduan_id: id,
          rating: rating[id],
          komentar: komentar[id] || "",
        }),
      });

      const hasil = await response.json();

      if (!response.ok) {
        throw new Error(hasil.message || "Gagal mengirim penilaian.");
      }

      setPesan({
        [id]: { success: hasil.message },
      });

      await ambilData();
    } catch (error) {
      setPesan({
        [id]: { error: error.message },
      });
    } finally {
      setMengirim(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 sm:p-10">
        Memuat data penilaian...
      </div>
    );
  }

  const belumDinilai = data.filter((item) => !item.rating);
  const sudahDinilai = data.filter((item) => item.rating);

  return (
    <div className="w-full min-w-0 space-y-7 sm:space-y-8">
      {pesan.error && (
        <div className="break-words rounded-xl bg-red-50 p-3 text-sm text-red-600 sm:p-4">
          {pesan.error}
        </div>
      )}

      {/* Statistik */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
          <p className="text-xs text-blue-600 sm:text-sm">
            Belum Dinilai
          </p>

          <p className="mt-2 text-2xl font-extrabold text-blue-800 sm:text-3xl">
            {belumDinilai.length}
          </p>
        </div>

        <div className="rounded-2xl border border-green-100 bg-green-50 p-4 sm:p-5">
          <p className="text-xs text-green-600 sm:text-sm">
            Sudah Dinilai
          </p>

          <p className="mt-2 text-2xl font-extrabold text-green-800 sm:text-3xl">
            {sudahDinilai.length}
          </p>
        </div>
      </div>

      {/* Pengaduan yang Bisa Dinilai */}
      <section className="min-w-0">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Pengaduan yang Bisa Dinilai
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Berikan penilaian setelah pengaduan kamu selesai ditangani.
          </p>
        </div>

        {belumDinilai.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center sm:p-8">
            <div className="text-4xl">⭐</div>

            <h3 className="mt-3 font-bold text-slate-800">
              Belum Ada Penilaian
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {data.length === 0
                ? "Pengaduan yang sudah selesai akan muncul di sini."
                : "Semua pengaduan selesai kamu sudah dinilai. Terima kasih!"}
            </p>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-5">
            {belumDinilai.map((item) => (
              <div
                key={item.id}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-blue-600">
                      PENGADUAN #{item.id}
                    </span>

                    <h3 className="mt-1 break-words text-base font-bold text-slate-900 sm:text-lg">
                      {item.judul}
                    </h3>

                    <p className="mt-2 break-words text-sm text-slate-500">
                      {item.nama_gedung} · {item.nama_ruangan}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {item.nama_kategori}
                    </p>
                  </div>

                  <span className="w-fit shrink-0 rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-700">
                    Selesai
                  </span>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-5 sm:mt-6">
                  <p className="text-sm font-semibold leading-6 text-slate-700">
                    Bagaimana penilaian kamu terhadap pelayanan admin?
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-1 sm:gap-2">
                    {[1, 2, 3, 4, 5].map((bintang) => (
                      <button
                        key={bintang}
                        type="button"
                        onClick={() =>
                          setRating((prev) => ({
                            ...prev,
                            [item.id]: bintang,
                          }))
                        }
                        aria-label={`${bintang} bintang`}
                        aria-pressed={rating[item.id] === bintang}
                        className={`flex h-10 w-10 items-center justify-center text-3xl transition hover:scale-110 sm:h-11 sm:w-11 ${
                          bintang <= (rating[item.id] || 0)
                            ? "text-amber-400"
                            : "text-slate-300"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {rating[item.id] === 1 && "Sangat kurang"}
                    {rating[item.id] === 2 && "Kurang"}
                    {rating[item.id] === 3 && "Cukup"}
                    {rating[item.id] === 4 && "Baik"}
                    {rating[item.id] === 5 && "Sangat baik"}
                  </p>

                  <label className="mt-5 block text-sm font-semibold text-slate-700">
                    Komentar atau Saran
                    <span className="font-normal text-slate-400">
                      {" "} (Opsional)
                    </span>
                  </label>

                  <textarea
                    value={komentar[item.id] || ""}
                    onChange={(e) =>
                      setKomentar((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    maxLength={1000}
                    rows={3}
                    placeholder="Bagikan pengalaman atau saran kamu..."
                    className="mt-2 w-full min-w-0 rounded-xl border border-slate-200 p-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <div className="mt-2 text-right text-xs text-slate-400">
                    {(komentar[item.id] || "").length}/1000
                  </div>

                  {pesan[item.id]?.error && (
                    <p className="mt-3 break-words text-sm text-red-600">
                      {pesan[item.id].error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => kirimPenilaian(item.id)}
                    disabled={mengirim === item.id}
                    className="mt-4 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {mengirim === item.id
                      ? "Mengirim..."
                      : "Kirim Penilaian"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Riwayat Penilaian */}
      <section className="min-w-0">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Riwayat Penilaian
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Penilaian yang pernah kamu berikan.
          </p>
        </div>

        {sudahDinilai.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-500 sm:p-6">
            Belum ada riwayat penilaian.
          </div>
        ) : (
          <div className="space-y-3">
            {sudahDinilai.map((item) => (
              <div
                key={item.id}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="break-words font-bold text-slate-800">
                      {item.judul}
                    </h3>

                    <p className="mt-1 break-words text-xs text-slate-500">
                      {item.nama_gedung} · {item.nama_ruangan}
                    </p>
                  </div>

                  <span className="w-fit shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Sudah Dinilai
                  </span>
                </div>

                <div className="mt-3 text-xl tracking-wider text-amber-400">
                  {"★".repeat(item.rating)}
                  <span className="text-slate-200">
                    {"★".repeat(5 - item.rating)}
                  </span>
                </div>

                {item.komentar && (
                  <p className="mt-3 break-words rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                    "{item.komentar}"
                  </p>
                )}

                <p className="mt-3 text-xs text-slate-400">
                  Dinilai pada{" "}
                  {new Date(item.tanggal_penilaian).toLocaleDateString(
                    "id-ID",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
