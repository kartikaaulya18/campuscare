
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "../../../../../lib/auth";
import { sql } from "../../../../../lib/db";
import Header from "../../../../components/Header";

function formatTanggal(tanggal) {
  return new Date(tanggal).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function warnaStatus(status) {
  if (status === "Selesai") {
    return "bg-green-100 text-green-700";
  }

  if (status === "Diproses") {
    return "bg-blue-100 text-blue-700";
  }

  return "bg-amber-100 text-amber-700";
}

export default async function DetailPengaduanPage({ params }) {
  const session = await getSession();

  if (!session || session.role !== "mahasiswa") {
    redirect("/");
  }

  const { id } = await params;

  const data = await sql`
    SELECT
      p.id,
      p.judul,
      p.deskripsi,
      p.status,
      p.prioritas,
      p.created_at,
      p.updated_at,
      r.nama_ruangan,
      g.nama_gedung,
      k.nama_kategori
    FROM pengaduan p
    JOIN ruangan r ON p.ruangan_id = r.id
    JOIN gedung g ON r.gedung_id = g.id
    JOIN kategori_kerusakan k ON p.kategori_id = k.id
    WHERE p.id = ${id}
      AND p.user_id = ${session.userId}
    LIMIT 1
  `;

  if (data.length === 0) {
    notFound();
  }

  const pengaduan = data[0];

  const users = await sql`
    SELECT nama, email
    FROM users
    WHERE id = ${session.userId}
    LIMIT 1
  `;

  if (users.length === 0) {
    redirect("/");
  }

  const user = users[0];

  const riwayat = await sql`
    SELECT
      rp.status,
      rp.keterangan,
      rp.created_at,
      u.nama AS nama_admin
    FROM riwayat_pengaduan rp
    LEFT JOIN users u ON rp.admin_id = u.id
    WHERE rp.pengaduan_id = ${id}
    ORDER BY rp.created_at DESC
  `;

  const tahapan = ["Baru", "Diproses", "Selesai"];
  const statusAktif = tahapan.indexOf(pengaduan.status);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-6">


        {/* Judul Halaman */}
        <div className="mb-7">
          <span className="text-xs font-bold tracking-wider text-blue-600">
            CAMPUSCARE STUDENT PORTAL
          </span>

          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Detail Pengaduan
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Lihat informasi dan perkembangan pengaduan fasilitas kampus kamu.
          </p>
        </div>

        {/* Informasi Utama */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-7 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-blue-100">
                PENGADUAN #{pengaduan.id}
              </p>

              <h2 className="mt-2 text-xl font-bold sm:text-2xl">
                {pengaduan.judul}
              </h2>

              <p className="mt-2 text-sm text-blue-100">
                Dibuat pada {formatTanggal(pengaduan.created_at)}
              </p>
            </div>

            <span className={`inline-flex w-fit rounded-full px-4 py-2 text-xs font-bold ${warnaStatus(pengaduan.status)}`}>
              {pengaduan.status}
            </span>
          </div>

          <div className="p-6 sm:p-8">

            {/* Status Progres */}
            <div className="mb-9">
              <h3 className="mb-5 font-bold text-slate-900">
                Progres Pengaduan
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {tahapan.map((status, index) => {
                  const aktif = index <= statusAktif;

                  return (
                    <div key={status} className="text-center">
                      <div
                        className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                          aktif
                            ? "bg-blue-600 text-white"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {aktif ? "✓" : index + 1}
                      </div>

                      <p
                        className={`mt-2 text-xs font-semibold ${
                          aktif ? "text-blue-700" : "text-slate-400"
                        }`}
                      >
                        {status}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Informasi Pengaduan */}
            <div className="border-t border-slate-100 pt-7">
              <h3 className="mb-5 font-bold text-slate-900">
                Informasi Pengaduan
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Gedung
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {pengaduan.nama_gedung}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Ruangan
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {pengaduan.nama_ruangan}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Kategori Kerusakan
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {pengaduan.nama_kategori}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Prioritas
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {pengaduan.prioritas}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Terakhir Diperbarui
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatTanggal(pengaduan.updated_at)}
                  </p>
                </div>

              </div>

              <div className="mt-6">
                <p className="text-xs font-medium text-slate-500">
                  Deskripsi Kerusakan
                </p>

                <div className="mt-2 rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                  {pengaduan.deskripsi}
                </div>
              </div>
            </div>

            {/* Riwayat Pengaduan */}
            <div className="mt-8 border-t border-slate-100 pt-7">
              <h3 className="mb-5 font-bold text-slate-900">
                Riwayat Pengaduan
              </h3>

              {riwayat.length > 0 ? (
                <div className="space-y-5">
                  {riwayat.map((item, index) => (
                    <div key={index} className="relative flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                          ✓
                        </div>

                        {index !== riwayat.length - 1 && (
                          <div className="mt-1 h-full min-h-8 w-px bg-slate-200" />
                        )}
                      </div>

                      <div className="flex-1 pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${warnaStatus(item.status)}`}>
                            {item.status}
                          </span>

                          <span className="text-xs text-slate-400">
                            {formatTanggal(item.created_at)}
                          </span>
                        </div>

                        <p className="mt-2 text-sm font-semibold text-slate-800">
                          Diperbarui oleh {item.nama_admin || "Admin"}
                        </p>

                        {item.keterangan && (
                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {item.keterangan}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 p-5 text-center">
                  <p className="text-sm text-slate-500">
                    Belum ada riwayat perubahan status dari admin.
                  </p>
                </div>
              )}
            </div>

            {/* Tombol Aksi */}
            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
        

              <Link
                href="/mahasiswa"
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Kembali ke Dashboard
              </Link>
            </div>

          </div>
        </div>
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
                <Link href="/mahasiswa/panduan-pengaduan" className="transition hover:text-cyan-300">
                  Cara Membuat Pengaduan
                </Link>
              </li>

              <li>
                <Link href="/mahasiswa/panduan-status" className="transition hover:text-cyan-300">
                  Melihat Status Laporan
                </Link>
              </li>

              <li>
                <Link href="/mahasiswa/penilaian" className="inline-flex items-center gap-2 transition hover:text-cyan-300">
                  <span>Berikan Penilaian</span>
                  <span className="text-amber-400">★</span>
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
