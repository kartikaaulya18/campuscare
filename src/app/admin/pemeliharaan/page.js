
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";
import FormPemeliharaan from "../../../components/FormPemeliharaan";

export default async function PemeliharaanPage() {
  const session = await getSession();

  if (!session || session.role !== "admin") {
    redirect("/");
  }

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

  const pemeliharaan = await sql`
    SELECT
      p.id,
      p.gedung_id,
      p.ruangan_id,
      p.judul,
      p.keterangan,
      p.tanggal_mulai::text AS tanggal_mulai,
      p.tanggal_selesai::text AS tanggal_selesai,
      p.status,
      p.created_at,
      g.nama_gedung,
      r.nama_ruangan
    FROM pemeliharaan p
    JOIN gedung g ON p.gedung_id = g.id
    LEFT JOIN ruangan r ON p.ruangan_id = r.id
    ORDER BY p.tanggal_mulai DESC, p.id DESC
  `;

  const gedung = await sql`
    SELECT id, nama_gedung
    FROM gedung
    ORDER BY nama_gedung ASC
  `;

  const ruangan = await sql`
    SELECT
      r.id,
      r.nama_ruangan,
      r.gedung_id,
      g.nama_gedung
    FROM ruangan r
    JOIN gedung g ON r.gedung_id = g.id
    ORDER BY g.nama_gedung ASC, r.nama_ruangan ASC
  `;

  return (
    <main className="min-h-screen bg-slate-50">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mt-6">
          <h1 className="text-2xl font-bold text-slate-800">
            Jadwal Pemeliharaan
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Kelola jadwal pemeliharaan gedung dan ruangan kampus.
          </p>
        </div>

        <FormPemeliharaan
          pemeliharaan={pemeliharaan}
          gedung={gedung}
          ruangan={ruangan}
        />
      </div>

      {/* Footer Admin */}
      <footer className="mt-10 bg-[#102544] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-extrabold text-white">
              Campus<span className="text-cyan-400">Care</span>
            </h2>

            <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">
              Platform pengelolaan pengaduan dan kerusakan fasilitas kampus.
              Bantu memastikan setiap laporan mahasiswa tercatat dan
              mendapatkan penanganan yang tepat.
            </p>

            <span className="mt-5 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-300">
              Administrator Portal
            </span>
          </div>

          <div>
            <h3 className="font-bold text-white">Manajemen Sistem</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/admin" className="transition hover:text-cyan-300">
                  Dashboard Admin
                </Link>
              </li>
              <li>
                <Link href="/admin/gedung" className="transition hover:text-cyan-300">
                  Data Gedung
                </Link>
              </li>
              <li>
                <Link href="/admin/ruangan" className="transition hover:text-cyan-300">
                  Data Ruangan
                </Link>
              </li>
              <li>
                <Link href="/admin/kategori" className="transition hover:text-cyan-300">
                  Kategori Kerusakan
                </Link>
              </li>
              <li>
                <Link href="/admin/pengumuman" className="transition hover:text-cyan-300">
                  Pengumuman
                </Link>
              </li>
              <li>
                <Link href="/admin/pemeliharaan" className="transition hover:text-cyan-300">
                  Jadwal Pemeliharaan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-white">Panduan & Bantuan</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/admin/panduan-pengaduan" className="transition hover:text-cyan-300">
                  Panduan Pengaduan
                </Link>
              </li>
              <li>
                <Link href="/admin/panduan-data-master" className="transition hover:text-cyan-300">
                  Panduan Data Master
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <p>© 2026 CampusCare. Seluruh hak cipta dilindungi.</p>
            <p>Administrator Portal · Pengelolaan Fasilitas Kampus</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
