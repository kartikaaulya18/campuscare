
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FormPemeliharaan({
  pemeliharaan,
  gedung,
  ruangan,
}) {
  const router = useRouter();

  const [gedungId, setGedungId] = useState("");
  const [ruanganId, setRuanganId] = useState("");
  const [judul, setJudul] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [status, setStatus] = useState("Terjadwal");

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const ruanganTerpilih = ruangan.filter(
    (item) => String(item.gedung_id) === String(gedungId)
  );

  function resetForm() {
    setGedungId("");
    setRuanganId("");
    setJudul("");
    setKeterangan("");
    setTanggalMulai("");
    setTanggalSelesai("");
    setStatus("Terjadwal");
    setEditId(null);
    setMessage("");
  }

  // Membaca tanggal tanpa menggeser hari akibat timezone.
  function ambilTanggal(tanggal) {
    if (!tanggal) return "";

    if (typeof tanggal === "string") {
      return tanggal.slice(0, 10);
    }

    if (tanggal instanceof Date && !Number.isNaN(tanggal.getTime())) {
      const tahun = tanggal.getUTCFullYear();
      const bulan = String(tanggal.getUTCMonth() + 1).padStart(2, "0");
      const hari = String(tanggal.getUTCDate()).padStart(2, "0");

      return `${tahun}-${bulan}-${hari}`;
    }

    return "";
  }

  function formatTanggal(tanggal) {
    const nilaiTanggal = ambilTanggal(tanggal);

    if (!nilaiTanggal) return "-";

    const [tahun, bulan, hari] = nilaiTanggal.split("-").map(Number);

    const date = new Date(Date.UTC(tahun, bulan - 1, hari));

    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  function mulaiEdit(item) {
    setEditId(item.id);
    setGedungId(String(item.gedung_id));
    setRuanganId(item.ruangan_id ? String(item.ruangan_id) : "");
    setJudul(item.judul);
    setKeterangan(item.keterangan);
    setTanggalMulai(ambilTanggal(item.tanggal_mulai));
    setTanggalSelesai(ambilTanggal(item.tanggal_selesai));
    setStatus(item.status);
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const body = {
        gedung_id: gedungId,
        ruangan_id: ruanganId || null,
        judul,
        keterangan,
        tanggal_mulai: tanggalMulai,
        tanggal_selesai: tanggalSelesai,
      };

      if (editId) {
        body.status = status;
      }

      const response = await fetch(
        editId
          ? `/api/pemeliharaan/${editId}`
          : "/api/pemeliharaan",
        {
          method: editId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Gagal menyimpan jadwal.");
        return;
      }

      setMessage(result.message);
      resetForm();
      router.refresh();
    } catch (error) {
      console.error("Simpan pemeliharaan error:", error);
      setMessage("Terjadi kesalahan saat menyimpan jadwal.");
    } finally {
      setLoading(false);
    }
  }

  async function handleHapus(id) {
    const yakin = window.confirm(
      "Yakin ingin menghapus jadwal pemeliharaan ini?"
    );

    if (!yakin) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`/api/pemeliharaan/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Gagal menghapus jadwal.");
        return;
      }

      if (editId === id) {
        resetForm();
      }

      setMessage(result.message);
      router.refresh();
    } catch (error) {
      console.error("Hapus pemeliharaan error:", error);
      setMessage("Terjadi kesalahan saat menghapus jadwal.");
    } finally {
      setLoading(false);
    }
  }

  function warnaStatus(status) {
    if (status === "Terjadwal") {
      return "bg-blue-100 text-blue-700";
    }

    if (status === "Berlangsung") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-green-100 text-green-700";
  }

  return (
    <div className="mt-8 space-y-8">
      {/* FORM PEMELIHARAAN */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">
          {editId ? "Edit Jadwal Pemeliharaan" : "Tambah Jadwal Pemeliharaan"}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Isi informasi jadwal pemeliharaan gedung atau ruangan.
        </p>

        {message && (
          <div className="mt-4 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Gedung
            </label>

            <select
              value={gedungId}
              onChange={(e) => {
                setGedungId(e.target.value);
                setRuanganId("");
              }}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Pilih Gedung</option>

              {gedung.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama_gedung}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Ruangan
            </label>

            <select
              value={ruanganId}
              onChange={(e) => setRuanganId(e.target.value)}
              disabled={!gedungId}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
            >
              <option value="">Semua ruangan di gedung</option>

              {ruanganTerpilih.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama_ruangan}
                </option>
              ))}
            </select>

            <p className="mt-1 text-xs text-slate-500">
              Kosongkan pilihan ruangan jika pemeliharaan mencakup seluruh gedung.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Judul Pemeliharaan
            </label>

            <input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Contoh: Perbaikan Instalasi Listrik"
              maxLength={255}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Keterangan
            </label>

            <textarea
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Jelaskan detail pemeliharaan..."
              rows={4}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Tanggal Mulai
              </label>

              <input
                type="date"
                value={tanggalMulai}
                onChange={(e) => setTanggalMulai(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Tanggal Selesai
              </label>

              <input
                type="date"
                value={tanggalSelesai}
                onChange={(e) => setTanggalSelesai(e.target.value)}
                min={tanggalMulai || undefined}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {editId && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Status Pemeliharaan
              </label>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="Terjadwal">Terjadwal</option>
                <option value="Berlangsung">Berlangsung</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading
                ? "Menyimpan..."
                : editId
                  ? "Simpan Perubahan"
                  : "Tambah Jadwal"}
            </button>

            {editId && (
              <button
                type="button"
                onClick={resetForm}
                disabled={loading}
                className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>
      </section>

      {/* DAFTAR PEMELIHARAAN */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800">
          Daftar Jadwal Pemeliharaan
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Daftar seluruh jadwal pemeliharaan yang telah dibuat.
        </p>

        {pemeliharaan.length === 0 ? (
          <div className="mt-6 rounded-lg bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
            Belum ada jadwal pemeliharaan.
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {pemeliharaan.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-800">
                      {item.judul}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {item.nama_gedung}
                      {item.nama_ruangan
                        ? ` - ${item.nama_ruangan}`
                        : " - Seluruh Gedung"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${warnaStatus(item.status)}`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {item.keterangan}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                  <p>Mulai: {formatTanggal(item.tanggal_mulai)}</p>
                  <p>Selesai: {formatTanggal(item.tanggal_selesai)}</p>
                </div>

                <div className="mt-5 flex gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => mulaiEdit(item)}
                    disabled={loading}
                    className="rounded-lg bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-200 disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleHapus(item.id)}
                    disabled={loading}
                    className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200 disabled:opacity-50"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
