
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";
import Link from "next/link";

export default async function ProfilAdmin() {
  const session = await getSession();

  if (!session || session.role !== "admin") {
    redirect("/");
  }

  const users = await sql`
    SELECT nama, email, role, created_at
    FROM users
    WHERE id = ${session.userId}
    LIMIT 1
  `;

  if (users.length === 0) {
    redirect("/");
  }

  const user = users[0];

  const tanggalBergabung = user.created_at
    ? new Date(user.created_at).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  return (
    <main className="min-h-screen bg-slate-50">
      <Header nama={user.nama} email={user.email} role={session.role} />

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
        <div className="mb-8">


          <h1 className="mt-5 text-3xl font-extrabold text-slate-900">
            Profil Administrator
          </h1>

          <p className="mt-2 text-slate-500">
            Lihat informasi akun dan kelola data profil administrator.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-cyan-100 text-3xl font-extrabold text-cyan-700">
                {user.nama?.charAt(0)?.toUpperCase() || "A"}
              </div>

              <h2 className="mt-5 text-xl font-bold text-slate-900">
                {user.nama}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {user.email}
              </p>

              <span className="mt-4 rounded-full bg-cyan-50 px-4 py-1.5 text-xs font-bold text-cyan-700">
                Administrator
              </span>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Informasi Akun
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Informasi dasar akun administrator CampusCare.
                </p>
              </div>


            </div>

            <div className="mt-6 divide-y divide-slate-100">
              <div className="py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Nama Lengkap
                </p>
                <p className="mt-2 font-semibold text-slate-800">
                  {user.nama}
                </p>
              </div>

              <div className="py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Alamat Email
                </p>
                <p className="mt-2 font-semibold text-slate-800">
                  {user.email}
                </p>
              </div>



              <div className="py-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Bergabung Sejak
                </p>
                <p className="mt-2 font-semibold text-slate-800">
                  {tanggalBergabung}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <footer className="mt-10 bg-[#102544] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-6 lg:grid-cols-4">
          <div>
            <h3 className="text-xl font-extrabold text-white">
              Campus<span className="text-cyan-400">Care</span>
            </h3>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Sistem pengaduan fasilitas kampus untuk membantu pengelolaan
              laporan dan pemantauan penanganan fasilitas.
            </p>
            <span className="mt-4 inline-block rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              Administrator Portal
            </span>
          </div>

          <div>
            <h4 className="font-bold text-white">Manajemen Sistem</h4>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <Link href="/admin" className="transition hover:text-white">Dashboard Admin</Link>
              <Link href="/admin/gedung" className="transition hover:text-white">Data Gedung</Link>
              <Link href="/admin/ruangan" className="transition hover:text-white">Data Ruangan</Link>
              <Link href="/admin/kategori" className="transition hover:text-white">Kategori Kerusakan</Link>
              <Link href="/admin/penilaian" className="transition hover:text-white">Penilaian Layanan</Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white">Panduan & Bantuan</h4>
            <div className="mt-4 flex flex-col gap-3 text-sm">
              <Link href="/admin/panduan-pengaduan" className="transition hover:text-white">Panduan Pengaduan</Link>
              <Link href="/admin/panduan-data-master" className="transition hover:text-white">Panduan Data Master</Link>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white">Administrator</h4>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Kelola laporan, data fasilitas, dan layanan pengaduan melalui
              satu sistem terintegrasi.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-700 px-5 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CampusCare. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
