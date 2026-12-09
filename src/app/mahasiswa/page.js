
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

export default async function MahasiswaDashboard() {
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

  const riwayat = await sql`
    SELECT
      rp.*,
      u.nama AS nama_admin
    FROM riwayat_pengaduan rp
    JOIN pengaduan p ON rp.pengaduan_id = p.id
    LEFT JOIN users u ON rp.admin_id = u.id
    WHERE p.user_id = ${session.userId}
    ORDER BY rp.created_at ASC
  `;

  const totalPengaduan = pengaduan.length;
  const totalBaru = pengaduan.filter((p) => p.status === "Baru").length;
  const totalDiproses = pengaduan.filter(
    (p) => p.status === "Diproses"
  ).length;
  const totalSelesai = pengaduan.filter(
    (p) => p.status === "Selesai"
  ).length;

  const statistik = [
    {
      label: "Total Pengaduan",
      jumlah: totalPengaduan,
      warna: "from-blue-500 to-indigo-600",
      icon: "📋",
    },
    {
      label: "Pengaduan Baru",
      jumlah: totalBaru,
      warna: "from-amber-400 to-orange-500",
      icon: "📝",
    },
    {
      label: "Sedang Diproses",
      jumlah: totalDiproses,
      warna: "from-sky-400 to-blue-600",
      icon: "⚙️",
    },
    {
      label: "Selesai",
      jumlah: totalSelesai,
      warna: "from-emerald-400 to-green-600",
      icon: "✓",
    },
  ];

  const pengaduanTerbaru = pengaduan[0];
  const tahapAktif = pengaduanTerbaru
    ? nomorTahap(pengaduanTerbaru.status)
    : 0;

  const tahapan = ["Baru", "Diproses", "Selesai"];

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-6">

        {/* Sambutan */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-7 text-white shadow-xl shadow-blue-900/10 md:p-10">
          <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 right-1/3 h-64 w-64 rounded-full bg-cyan-300/10 blur-2xl" />

          <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wider text-blue-100">
                STUDENT PORTAL
              </span>

              <h2 className="mt-5 text-3xl font-bold tracking-tight md:text-4xl">
                Halo, {user.nama}!
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100 md:text-base">
                Selamat datang di CampusCare. Sampaikan laporan kerusakan
                fasilitas kampus dan pantau perkembangan penanganannya
                melalui halaman ini.
              </p>
            </div>

            <div className="min-w-48 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-sm font-medium text-blue-100">
                Total laporan kamu
              </p>
              <p className="mt-2 text-4xl font-bold">
                {totalPengaduan}
              </p>
              <p className="mt-1 text-xs text-blue-100">
                Pengaduan yang telah dikirim
              </p>
            </div>
          </div>
        </section>

        {/* Statistik */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Ringkasan Pengaduan
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pantau jumlah laporan fasilitas yang kamu kirim.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statistik.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {item.label}
                    </p>
                    <p className="mt-3 text-3xl font-bold text-slate-800">
                      {item.jumlah}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.warna} text-xl text-white shadow-lg`}
                  >
                    {item.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Layanan Mahasiswa */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Layanan Mahasiswa
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Akses layanan pengaduan dan informasi CampusCare.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Link
              href="/mahasiswa/pengaduan"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-2xl">
                  📝
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 transition group-hover:text-blue-600">
                    Buat Pengaduan
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Laporkan fasilitas kampus yang rusak agar dapat segera
                    ditangani oleh pengelola.
                  </p>
                </div>
              </div>
            </Link>

            <Link
              href="/mahasiswa/panduan-status"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-2xl">
                  📊
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 transition group-hover:text-blue-600">
                    Panduan Status Laporan
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Ketahui arti setiap status dan cara memantau laporan
                    yang telah dikirim.
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Pantau Pengaduan Terbaru */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Pantau Pengaduan Terbaru
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Lihat perkembangan laporan terakhir yang kamu kirim.
            </p>
          </div>

          {pengaduanTerbaru ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Laporan Terakhir
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-slate-800">
                    {pengaduanTerbaru.judul}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {pengaduanTerbaru.nama_ruangan},{" "}
                    {pengaduanTerbaru.nama_gedung}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Dikirim pada {formatTanggal(pengaduanTerbaru.created_at)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${warnaPrioritas(
                      pengaduanTerbaru.prioritas
                    )}`}
                  >
                    Prioritas: {pengaduanTerbaru.prioritas || "Sedang"}
                  </span>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${warnaStatus(
                      pengaduanTerbaru.status
                    )}`}
                  >
                    {pengaduanTerbaru.status}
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
                  {pengaduanTerbaru.status === "Baru" &&
                    "Laporan kamu sudah diterima dan menunggu pemeriksaan dari pengelola kampus."}
                  {pengaduanTerbaru.status === "Diproses" &&
                    "Laporan kamu sedang ditangani oleh pengelola kampus. Pantau kembali untuk melihat perkembangan selanjutnya."}
                  {pengaduanTerbaru.status === "Selesai" &&
                    "Penanganan laporan kamu telah selesai. Terima kasih sudah membantu menjaga fasilitas kampus."}
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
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
        <section className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 md:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
              💡
            </div>
            <div>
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
                  Pilih gedung dan ruangan sesuai lokasi kerusakan.
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">✓</span>
                  Sesuaikan kategori dengan fasilitas yang mengalami kerusakan.
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">✓</span>
                  Jelaskan kondisi kerusakan secara singkat dan jelas.
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600">✓</span>
                  Tentukan prioritas sesuai tingkat kerusakan fasilitas.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Riwayat Pengaduan */}
        <section id="riwayat-pengaduan">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-800">
              Riwayat Pengaduan
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Seluruh laporan fasilitas yang pernah kamu kirim.
            </p>
          </div>

          {pengaduan.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
              <div className="text-4xl">📭</div>
              <h3 className="mt-3 font-bold text-slate-800">
                Belum Ada Riwayat Pengaduan
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Pengaduan yang kamu buat akan ditampilkan di bagian ini.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {pengaduan.map((item) => {
                const riwayatItem = riwayat.filter(
                  (r) => r.pengaduan_id === item.id
                );

                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="p-6">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                              {item.nama_kategori}
                            </span>

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${warnaPrioritas(
                                item.prioritas
                              )}`}
                            >
                              Prioritas: {item.prioritas || "Sedang"}
                            </span>

                            <span className="text-xs text-slate-400">
                              {formatTanggal(item.created_at)}
                            </span>
                          </div>

                          <h3 className="mt-3 text-lg font-bold text-slate-800">
                            {item.judul}
                          </h3>

                          <p className="mt-2 text-sm text-slate-500">
                            {item.nama_ruangan}, {item.nama_gedung}
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${warnaStatus(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                        {item.deskripsi}
                      </p>

                      {item.status === "Baru" && (
                        <div className="mt-5">
                          <ActionPengaduan id={item.id} status={item.status} />
                        </div>
                      )}
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-5">
                      <h4 className="mb-4 text-sm font-bold text-slate-700">
                        Riwayat Penanganan
                      </h4>

                      {riwayatItem.length === 0 ? (
                        <p className="text-sm text-slate-400">
                          Belum ada pembaruan penanganan.
                        </p>
                      ) : (
                        <div className="space-y-4">
                          {riwayatItem.map((riwayatData) => (
                            <div
                              key={riwayatData.id}
                              className="relative border-l-2 border-blue-200 pl-5"
                            >
                              <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-blue-600" />

                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-bold ${warnaStatus(
                                    riwayatData.status
                                  )}`}
                                >
                                  {riwayatData.status}
                                </span>
                                <span className="text-xs text-slate-400">
                                  {formatTanggal(riwayatData.created_at)}
                                </span>
                              </div>

                              <p className="mt-2 text-sm leading-6 text-slate-600">
                                {riwayatData.keterangan ||
                                  "Tidak ada keterangan tambahan."}
                              </p>

                              {riwayatData.nama_admin && (
                                <p className="mt-1 text-xs text-slate-400">
                                  Oleh: {riwayatData.nama_admin}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-12 bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-6 md:grid-cols-2">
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
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 px-5 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CampusCare. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
