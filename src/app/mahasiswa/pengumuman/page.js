
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";

function formatTanggal(tanggal) {
  return new Date(tanggal).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function HalamanPengumuman() {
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

  const pengumuman = await sql`
    SELECT id, judul, isi, kategori, sumber, created_at
    FROM pengumuman
    ORDER BY created_at DESC
  `;

  const warnaKategori = {
    Umum: "bg-blue-50 text-blue-700",
    Akademik: "bg-purple-50 text-purple-700",
    Fasilitas: "bg-emerald-50 text-emerald-700",
    Pemeliharaan: "bg-amber-50 text-amber-700",
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <main className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="mt-3 text-2xl font-bold text-slate-800 sm:mt-5 sm:text-3xl">
            Pengumuman Kampus
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Informasi terbaru mengenai kegiatan, fasilitas, dan
            pemeliharaan lingkungan kampus.
          </p>
        </div>

        {pengumuman.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center sm:px-6 sm:py-16">
            <div className="text-5xl">📢</div>

            <h2 className="mt-4 font-bold text-slate-800">
              Belum Ada Pengumuman
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Pengumuman terbaru dari kampus akan ditampilkan di sini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
            {pengumuman.map((item) => (
              <article
                key={item.id}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-6 md:hover:-translate-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      warnaKategori[item.kategori] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.kategori}
                  </span>

                  <span className="text-xs text-slate-400">
                    {formatTanggal(item.created_at)}
                  </span>
                </div>

                <h2 className="mt-4 break-words text-base font-bold leading-6 text-slate-800 sm:text-lg">
                  {item.judul}
                </h2>

                <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-slate-600">
                  {item.isi.length > 180
                    ? `${item.isi.slice(0, 180)}...`
                    : item.isi}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="break-words text-xs text-slate-400">
                    Sumber: {item.sumber || "Admin"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-8 bg-slate-900 text-slate-300 sm:mt-12">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 sm:py-10 md:grid-cols-2">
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

              <li>
                <Link
                  href="/mahasiswa/pengumuman"
                  className="transition hover:text-cyan-300"
                >
                  Pengumuman Kampus
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CampusCare. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
