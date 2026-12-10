
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { getSession } from "../../../../../../lib/auth";
import { sql } from "../../../../../../lib/db";
import Header from "../../../../../components/Header";
import FormEditPengaduan from "../../../../../components/FormEditPengaduan";

export default async function EditPengaduanPage({ params }) {
  const session = await getSession();

  if (!session || session.role !== "mahasiswa") {
    redirect("/");
  }

  const { id } = await params;

  const data = await sql`
    SELECT
      p.id,
      p.ruangan_id,
      p.kategori_id,
      p.judul,
      p.deskripsi,
      p.status
    FROM pengaduan p
    WHERE p.id = ${id}
      AND p.user_id = ${session.userId}
      AND p.status = 'Baru'
    LIMIT 1
  `;

  if (data.length === 0) {
    notFound();
  }

  // AMBIL RUANGAN BESERTA STATUS JADWAL PEMELIHARAAN
  const ruangan = await sql`
    SELECT
      r.id,
      r.nama_ruangan,

      CASE
        WHEN EXISTS (
          SELECT 1
          FROM pemeliharaan p
          WHERE p.gedung_id = g.id
            AND p.ruangan_id = r.id
            AND p.status != 'Selesai'
            AND CURRENT_DATE BETWEEN p.tanggal_mulai AND p.tanggal_selesai
        )
        THEN 'Sedang Pemeliharaan'
        ELSE r.status_ketersediaan
      END AS status_ruangan,

      g.nama_gedung,

      CASE
        WHEN EXISTS (
          SELECT 1
          FROM pemeliharaan p
          WHERE p.gedung_id = g.id
            AND p.ruangan_id IS NULL
            AND p.status != 'Selesai'
            AND CURRENT_DATE BETWEEN p.tanggal_mulai AND p.tanggal_selesai
        )
        THEN 'Sedang Pemeliharaan'
        ELSE g.status_ketersediaan
      END AS status_gedung

    FROM ruangan r
    JOIN gedung g ON r.gedung_id = g.id
    ORDER BY g.nama_gedung, r.nama_ruangan
  `;

  const kategori = await sql`
    SELECT id, nama_kategori
    FROM kategori_kerusakan
    ORDER BY
      CASE
        WHEN nama_kategori = 'Fasilitas Lainnya' THEN 1
        ELSE 0
      END,
      nama_kategori
  `;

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

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-6">
 

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-7 text-white sm:px-8">
            <span className="text-xs font-semibold tracking-wider text-blue-100">
              CAMPUSCARE STUDENT PORTAL
            </span>

            <h1 className="mt-3 text-2xl font-bold">
              Edit Pengaduan
            </h1>

            <p className="mt-2 text-sm leading-6 text-blue-100">
              Perbarui informasi pengaduan fasilitas kampus kamu.
              Pastikan informasi yang dimasukkan sudah benar.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <FormEditPengaduan
              data={data[0]}
              ruangan={ruangan}
              kategori={kategori}
            />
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

        <div className="border-t border-slate-800 px-5 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CampusCare. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
