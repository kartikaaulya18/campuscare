
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";
import FormPengumuman from "../../../components/FormPengumuman";
import Link from "next/link";

export default async function AdminPengumumanPage() {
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

  return (
    <main className="min-h-screen bg-[#f5f8fc]">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">


        <section className="mt-6 rounded-3xl bg-gradient-to-r from-[#102544] via-[#153968] to-[#1761a9] px-7 py-8 text-white shadow-md sm:px-10">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
            Manajemen Informasi
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Kelola Pengumuman
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100">
            Buat dan kelola informasi kampus yang akan ditampilkan
            kepada seluruh mahasiswa melalui dashboard CampusCare.
          </p>
        </section>

        <section className="mt-8">
          <FormPengumuman />
        </section>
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
