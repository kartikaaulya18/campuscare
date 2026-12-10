
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";
import FormPenilaian from "../../../components/FormPenilaian";

export default async function PenilaianPage() {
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

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 py-6 sm:px-6 sm:py-10">
        <div className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-5 text-white sm:mb-8 sm:p-9">
          <span className="text-xs font-semibold tracking-wider text-blue-100">
            CAMPUSCARE STUDENT PORTAL
          </span>

          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            Berikan Penilaian
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
            Pendapat kamu membantu kami meningkatkan kualitas pelayanan
            dan penanganan fasilitas kampus. Berikan penilaian sesuai
            pengalaman kamu.
          </p>

          <div className="mt-5 inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs font-medium leading-5 text-white sm:rounded-full sm:px-4">
            <span className="text-amber-300">★</span>
            Penilaian hanya dapat diberikan satu kali untuk setiap pengaduan.
          </div>
        </div>

        <FormPenilaian />
      </main>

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
                  className="text-cyan-300"
                >
                  Berikan Penilaian ★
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
