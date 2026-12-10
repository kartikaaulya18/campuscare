
import { redirect } from "next/navigation";
import { getSession } from "../../../lib/auth";
import { sql } from "../../../lib/db";
import Header from "../../components/Header";
import ActionPengaduan from "../../components/ActionPengaduan";
import Link from "next/link";

function formatTanggal(tanggal) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function warnaStatus(status) {
  switch (status) {
    case "Baru":
      return "bg-amber-100 text-amber-700";
    case "Diproses":
      return "bg-blue-100 text-blue-700";
    case "Selesai":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function warnaPrioritas(prioritas) {
  switch (prioritas) {
    case "Tinggi":
      return "bg-red-100 text-red-700";
    case "Sedang":
      return "bg-amber-100 text-amber-700";
    case "Rendah":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

function nomorTahap(status) {
  if (status === "Diproses") return 2;
  if (status === "Selesai") return 3;
  return 1;
}

export default async function MahasiswaDashboard({ searchParams }) {
  const session = await getSession();

  if (!session || session.role !== "mahasiswa") {
    redirect("/");
  }

  const users = await sql`
    SELECT nama, email
    FROM users
    WHERE id = ${session.userId}
    LIMIT 1
  `;

  const user = users[0];

  if (!user) redirect("/");

  // Mengambil 3 pengumuman terbaru
  const pengumumanTerbaru = await sql`
    SELECT id, judul, isi, kategori, created_at
    FROM pengumuman
    ORDER BY created_at DESC
    LIMIT 3
  `;

  // Mengambil jadwal pemeliharaan aktif dan mendatang
  const daftarPemeliharaan = await sql`
    SELECT
      p.id,
      p.judul,
      p.keterangan,
      p.tanggal_mulai::text AS tanggal_mulai,
      p.tanggal_selesai::text AS tanggal_selesai,
      g.nama_gedung,
      r.nama_ruangan,
      CASE
        WHEN CURRENT_DATE BETWEEN p.tanggal_mulai AND p.tanggal_selesai
          THEN 'Berlangsung'
        ELSE 'Terjadwal'
      END AS status_tampilan
    FROM pemeliharaan p
    JOIN gedung g ON p.gedung_id = g.id
    LEFT JOIN ruangan r ON p.ruangan_id = r.id
    WHERE p.status != 'Selesai'
      AND p.tanggal_selesai >= CURRENT_DATE
    ORDER BY p.tanggal_mulai ASC
  `;

  const pengaduan = await sql`
    SELECT
      p.*,
      r.nama_ruangan,
      g.nama_gedung,
      k.nama_kategori
    FROM pengaduan p
    JOIN ruangan r ON p.ruangan_id = r.id
    JOIN gedung g ON r.gedung_id = g.id
    JOIN kategori_kerusakan k ON p.kategori_id = k.id
    WHERE p.user_id = ${session.userId}
    ORDER BY p.created_at DESC
  `;

  const totalPengaduan = pengaduan.length;
  const totalBaru = pengaduan.filter((p) => p.status === "Baru").length;
  const totalDiproses = pengaduan.filter(
    (p) => p.status === "Diproses"
  ).length;
  const totalSelesai = pengaduan.filter(
    (p) => p.status === "Selesai"
  ).length;

  // Pagination
  const params = await searchParams;
  const perHalaman = 5;
  const totalHalaman = Math.max(
    1,
    Math.ceil(pengaduan.length / perHalaman)
  );

  const halamanDiminta = Number(params?.page) || 1;
  const halamanAktif = Math.min(
    Math.max(halamanDiminta, 1),
    totalHalaman
  );

  const awal = (halamanAktif - 1) * perHalaman;
  const pengaduanDitampilkan = pengaduan.slice(
    awal,
    awal + perHalaman
  );

  const statistik = [
    {
      label: "Total Pengaduan",
      jumlah: totalPengaduan,
      icon: "📋",
      warna: "bg-blue-50 text-blue-600",
      garis: "border-l-blue-500",
    },
    {
      label: "Pengaduan Baru",
      jumlah: totalBaru,
      icon: "📝",
      warna: "bg-amber-50 text-amber-600",
      garis: "border-l-amber-500",
    },
    {
      label: "Sedang Diproses",
      jumlah: totalDiproses,
      icon: "⚙️",
      warna: "bg-sky-50 text-sky-600",
      garis: "border-l-sky-500",
    },
    {
      label: "Selesai",
      jumlah: totalSelesai,
      icon: "✓",
      warna: "bg-emerald-50 text-emerald-600",
      garis: "border-l-emerald-500",
    },
  ];

  const pengaduanTerakhir = pengaduan[0];
  const tahapAktif = pengaduanTerakhir
    ? nomorTahap(pengaduanTerakhir.status)
    : 0;

  const tahapan = ["Baru", "Diproses", "Selesai"];

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-3 py-5 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8">

        {/* Banner */}
        <div className="mx-auto mb-4 mt-2 w-full sm:mb-6 sm:mt-5">
          <img
            src="campuscare-banner.png"
            alt="CampusCare"
            className="block h-auto w-full rounded-xl object-cover sm:rounded-2xl"
          />
        </div>

        {/* Sambutan */}
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:gap-5 sm:p-6 md:flex-row md:items-center md:p-8">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blue-600 sm:text-sm">
              STUDENT DASHBOARD
            </p>
            <h1 className="mt-2 break-words text-xl font-bold tracking-tight text-slate-800 sm:text-2xl md:text-3xl">
              Selamat datang, {user.nama}!
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Kelola pengaduan fasilitas kampus dan pantau perkembangan
              penanganannya dengan mudah melalui CampusCare.
            </p>
          </div>

          <Link
            href="/mahasiswa/pengaduan"
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:w-fit"
          >
            <span>＋</span>
            Buat Pengaduan
          </Link>
        </section>

        {/* Statistik */}
        <section>
          <div className="mb-4 sm:mb-5">
            <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
              Ringkasan Pengaduan
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pantau perkembangan seluruh laporan fasilitas yang kamu kirim.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {statistik.map((item) => (
              <div
                key={item.label}
                className={`min-w-0 rounded-xl border border-slate-200 border-l-4 ${item.garis} bg-white p-3 shadow-sm transition sm:p-5 sm:hover:-translate-y-1 sm:hover:shadow-md`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 sm:text-sm">
                      {item.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-slate-800 sm:mt-3 sm:text-3xl">
                      {item.jumlah}
                    </p>
                  </div>

                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg sm:h-12 sm:w-12 sm:text-xl ${item.warna}`}
                  >
                    {item.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Informasi dan akses cepat */}
        <section className="grid gap-4 sm:gap-5 lg:grid-cols-3">

          {/* Pengumuman */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:col-span-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Informasi Kampus
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Informasi dan pengumuman terbaru dari kampus.
                </p>
              </div>

              <Link
                href="/mahasiswa/pengumuman"
                className="w-fit text-sm font-semibold text-blue-600 transition hover:text-blue-700"
              >
                Lihat Semua →
              </Link>
            </div>

            {pengumumanTerbaru.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center sm:px-5">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-2xl">
                  📢
                </div>

                <h3 className="mt-3 font-semibold text-slate-700">
                  Belum Ada Pengumuman
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Informasi terbaru dari kampus akan ditampilkan di sini.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {pengumumanTerbaru.map((item) => (
                  <Link
                    key={item.id}
                    href="/mahasiswa/pengumuman"
                    className="block rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/50 sm:p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {item.kategori}
                      </span>

                      <span className="text-xs text-slate-400">
                        {formatTanggal(item.created_at)}
                      </span>
                    </div>

                    <h3 className="mt-3 break-words font-semibold text-slate-800">
                      {item.judul}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                      {item.isi}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Akses cepat */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-800">
              Akses Cepat
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Layanan yang bisa kamu gunakan.
            </p>

            <div className="mt-5 space-y-3">
              <Link
                href="/mahasiswa/pengaduan"
                className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50 sm:p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-xl">
                  📝
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700">
                    Buat Pengaduan
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Laporkan kerusakan fasilitas
                  </p>
                </div>
                <span className="text-slate-400">›</span>
              </Link>

              <Link
                href="/mahasiswa/panduan-status"
                className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50 sm:p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-xl">
                  📊
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700">
                    Panduan Status
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Pelajari progres laporan
                  </p>
                </div>
                <span className="text-slate-400">›</span>
              </Link>

              <Link
                href="/mahasiswa/penilaian"
                className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50 sm:p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-xl">
                  ⭐
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-700">
                    Berikan Penilaian
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Nilai layanan pengaduan
                  </p>
                </div>
                <span className="text-slate-400">›</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Informasi Pemeliharaan */}
        <section>
          <div className="mb-4 sm:mb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Informasi Fasilitas Kampus
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-800 sm:text-xl">
              Jadwal Pemeliharaan
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Informasi pemeliharaan gedung dan ruangan yang sedang berlangsung
              maupun yang akan datang.
            </p>
          </div>

          {daftarPemeliharaan.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center sm:px-6 sm:py-10">
              <div className="text-3xl">🛠️</div>
              <h3 className="mt-3 font-bold text-slate-800">
                Tidak Ada Jadwal Pemeliharaan
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Saat ini belum ada informasi pemeliharaan gedung atau ruangan.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {daftarPemeliharaan.map((item) => (
                <article
                  key={item.id}
                  className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition sm:p-5 sm:hover:-translate-y-1 sm:hover:shadow-md"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">
                        🛠️
                      </div>

                      <div className="min-w-0">
                        <h3 className="break-words font-bold text-slate-800">
                          {item.judul}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.nama_gedung}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${
                        item.status_tampilan === "Berlangsung"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {item.status_tampilan}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-semibold text-slate-500">
                      Lokasi Pemeliharaan
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {item.nama_ruangan
                        ? item.nama_ruangan
                        : "Seluruh Gedung"}
                    </p>
                  </div>

                  <p className="mt-4 break-words text-sm leading-6 text-slate-600">
                    {item.keterangan}
                  </p>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Periode Pemeliharaan
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-slate-700">
                      {formatTanggal(item.tanggal_mulai)}
                      {" — "}
                      {formatTanggal(item.tanggal_selesai)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Pantau Pengaduan Terbaru */}
        <section>
          <div className="mb-4 sm:mb-5">
            <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
              Pantau Pengaduan Terbaru
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Lihat perkembangan laporan terakhir yang kamu kirim.
            </p>
          </div>

          {pengaduanTerakhir ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Laporan Terakhir
                  </p>
                  <h3 className="mt-2 break-words text-lg font-bold text-slate-800">
                    {pengaduanTerakhir.judul}
                  </h3>
                  <p className="mt-2 break-words text-sm text-slate-500">
                    {pengaduanTerakhir.nama_ruangan},{" "}
                    {pengaduanTerakhir.nama_gedung}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Dikirim pada {formatTanggal(pengaduanTerakhir.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`w-fit rounded-full px-3 py-2 text-xs font-bold sm:px-4 ${warnaPrioritas(
                      pengaduanTerakhir.prioritas
                    )}`}
                  >
                    Prioritas: {pengaduanTerakhir.prioritas || "Sedang"}
                  </span>

                  <span
                    className={`w-fit rounded-full px-3 py-2 text-xs font-bold sm:px-4 ${warnaStatus(
                      pengaduanTerakhir.status
                    )}`}
                  >
                    {pengaduanTerakhir.status}
                  </span>
                </div>
              </div>

              <div className="mt-8">
                <p className="mb-5 text-sm font-semibold text-slate-700">
                  Progres Penanganan
                </p>

                <div className="relative grid grid-cols-3">
                  <div className="absolute left-[16.67%] right-[16.67%] top-4 h-1 rounded-full bg-slate-200" />

                  <div
                    className="absolute left-[16.67%] top-4 h-1 rounded-full bg-blue-600 transition-all"
                    style={{
                      width:
                        tahapAktif === 1
                          ? "0%"
                          : tahapAktif === 2
                            ? "33.33%"
                            : "66.66%",
                    }}
                  />

                  {tahapan.map((tahap, index) => {
                    const nomor = index + 1;
                    const sudahLewat = tahapAktif >= nomor;

                    return (
                      <div
                        key={tahap}
                        className="relative z-10 flex flex-col items-center text-center"
                      >
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full border-4 border-white text-sm font-bold shadow-sm ${
                            sudahLewat
                              ? "bg-blue-600 text-white"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          {sudahLewat ? "✓" : nomor}
                        </div>

                        <p
                          className={`mt-3 text-xs font-semibold sm:text-sm ${
                            sudahLewat
                              ? "text-blue-700"
                              : "text-slate-400"
                          }`}
                        >
                          {tahap}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <p className="text-sm leading-6 text-slate-600">
                  {pengaduanTerakhir.status === "Baru" &&
                    "Laporan kamu sudah diterima dan menunggu pemeriksaan dari pengelola kampus."}
                  {pengaduanTerakhir.status === "Diproses" &&
                    "Laporan kamu sedang ditangani oleh pengelola kampus. Pantau kembali untuk melihat perkembangan selanjutnya."}
                  {pengaduanTerakhir.status === "Selesai" &&
                    "Penanganan laporan kamu telah selesai. Terima kasih sudah membantu menjaga fasilitas kampus."}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center sm:px-6 sm:py-10">
              <div className="text-4xl">📋</div>
              <h3 className="mt-3 font-bold text-slate-800">
                Belum Ada Pengaduan
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Kamu belum mengirim laporan kerusakan fasilitas kampus.
                Pengaduan yang kamu buat nantinya akan muncul di sini.
              </p>
              <Link
                href="/mahasiswa/pengaduan"
                className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Buat Pengaduan
              </Link>
            </div>
          )}
        </section>

        {/* Tips */}
        <section className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 sm:p-6 md:p-7">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm sm:h-12 sm:w-12 sm:text-2xl">
              💡
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-800">
                Tips Melaporkan Kerusakan
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Supaya laporan lebih mudah dipahami dan ditangani, perhatikan
                beberapa hal berikut:
              </p>

              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">✓</span>
                  <span>Pilih gedung dan ruangan sesuai lokasi kerusakan.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">✓</span>
                  <span>Sesuaikan kategori dengan fasilitas yang mengalami kerusakan.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">✓</span>
                  <span>Jelaskan kondisi kerusakan secara singkat dan jelas.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">✓</span>
                  <span>Tentukan prioritas sesuai tingkat kerusakan fasilitas.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Riwayat Pengaduan */}
        <section id="riwayat-pengaduan" className="min-w-0">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:mb-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                Riwayat Pengaduan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Seluruh laporan fasilitas yang pernah kamu kirim.
              </p>
            </div>
            <span className="text-sm font-medium text-slate-500">
              {totalPengaduan} laporan
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {pengaduan.length === 0 ? (
              <div className="px-4 py-10 text-center sm:px-6 sm:py-12">
                <div className="text-4xl">📭</div>
                <h3 className="mt-3 font-bold text-slate-800">
                  Belum Ada Riwayat Pengaduan
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Pengaduan yang kamu buat akan ditampilkan di bagian ini.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Tanggal</th>
                        <th className="px-5 py-4 font-semibold">Pengaduan</th>
                        <th className="px-5 py-4 font-semibold">Lokasi</th>
                        <th className="px-5 py-4 font-semibold">Prioritas</th>
                        <th className="px-5 py-4 font-semibold">Status</th>
                        <th className="px-5 py-4 text-center font-semibold">
                          Aksi
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {pengaduanDitampilkan.map((item) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                            {formatTanggal(item.created_at)}
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {item.judul}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {item.nama_kategori}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {item.nama_ruangan}, {item.nama_gedung}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${warnaPrioritas(
                                item.prioritas
                              )}`}
                            >
                              {item.prioritas || "Sedang"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${warnaStatus(
                                item.status
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-center gap-2 whitespace-nowrap">
                              <Link
                                href={`/mahasiswa/pengaduan/${item.id}`}
                                className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                              >
                                Lihat
                              </Link>

                              <ActionPengaduan
                                id={item.id}
                                status={item.status}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-3 py-4 sm:flex-row sm:px-5">
                  <p className="text-center text-sm text-slate-500 sm:text-left">
                    Menampilkan {awal + 1}–
                    {Math.min(awal + perHalaman, pengaduan.length)} dari{" "}
                    {pengaduan.length} pengaduan
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <Link
                      href={`/mahasiswa?page=${halamanAktif - 1}#riwayat-pengaduan`}
                      scroll={false}
                      aria-disabled={halamanAktif === 1}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                        halamanAktif === 1
                          ? "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      Sebelumnya
                    </Link>

                    {Array.from(
                      { length: totalHalaman },
                      (_, index) => index + 1
                    ).map((nomor) => (
                      <Link
                        key={nomor}
                        href={`/mahasiswa?page=${nomor}#riwayat-pengaduan`}
                        scroll={false}
                        className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-semibold ${
                          halamanAktif === nomor
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {nomor}
                      </Link>
                    ))}

                    <Link
                      href={`/mahasiswa?page=${halamanAktif + 1}#riwayat-pengaduan`}
                      scroll={false}
                      aria-disabled={halamanAktif === totalHalaman}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                        halamanAktif === totalHalaman
                          ? "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      Selanjutnya
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-8 bg-slate-900 text-slate-300 sm:mt-12">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-10 md:grid-cols-2 lg:px-8">
          <div>
            <h3 className="text-xl font-extrabold text-white">
              Campus<span className="text-blue-400">Care</span>
            </h3>

            <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
              Sistem informasi pengaduan dan pengelolaan kerusakan
              fasilitas kampus untuk membantu menciptakan lingkungan
              belajar yang nyaman.
            </p>

            <span className="mt-5 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-300">
              Student Portal
            </span>
          </div>

          <div>
            <h3 className="font-bold text-white">
              Panduan & Bantuan
            </h3>

            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link
                  href="/mahasiswa/panduan-pengaduan"
                  className="transition hover:text-cyan-300"
                >
                  Cara Membuat Pengaduan
                </Link>
              </li>

              <li>
                <Link
                  href="/mahasiswa/panduan-status"
                  className="transition hover:text-cyan-300"
                >
                  Melihat Status Laporan
                </Link>
              </li>

              <li>
                <Link
                  href="/mahasiswa/penilaian"
                  className="inline-flex items-center gap-2 transition hover:text-cyan-300"
                >
                  <span>Berikan Penilaian</span>
                  <span className="text-amber-400">★</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500 sm:px-5">
          © {new Date().getFullYear()} CampusCare. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
