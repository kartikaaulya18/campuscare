
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";

export default async function PanduanStatusMahasiswa() {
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

  const status = [
    {
      nomor: "01",
      judul: "Baru",
      warna: "bg-blue-100 text-blue-700",
      isi: "Pengaduan berhasil dikirim dan sudah tercatat di sistem CampusCare. Laporan masih menunggu pemeriksaan dan penanganan dari admin."
    },
    {
      nomor: "02",
      judul: "Diproses",
      warna: "bg-amber-100 text-amber-700",
      isi: "Admin sudah mulai menangani laporan. Kerusakan fasilitas sedang dalam proses pemeriksaan atau perbaikan."
    },
    {
      nomor: "03",
      judul: "Selesai",
      warna: "bg-green-100 text-green-700",
      isi: "Penanganan pengaduan telah diselesaikan oleh admin. Mahasiswa dapat melihat keterangan atau riwayat penanganan yang diberikan."
    }
  ];

  return (
    <>
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <main className="min-h-screen bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-4xl">

          <div className="mb-8 rounded-2xl bg-gradient-to-r from-blue-900 to-blue-700 p-8 text-white shadow-lg">
            <p className="mb-2 text-sm font-medium text-blue-200">
              CAMPUSCARE • PUSAT BANTUAN MAHASISWA
            </p>

            <h1 className="text-3xl font-bold">
              Melihat Status Laporan
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
              Ketahui arti setiap status pengaduan dan pantau perkembangan
              penanganan kerusakan fasilitas kampus melalui CampusCare.
            </p>
          </div>

          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <h2 className="font-bold text-blue-900">
              Alur Status Pengaduan
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold">
              <span className="rounded-lg bg-white px-4 py-2 text-blue-700 shadow-sm">
                Baru
              </span>
              <span className="text-blue-400">→</span>
              <span className="rounded-lg bg-white px-4 py-2 text-amber-600 shadow-sm">
                Diproses
              </span>
              <span className="text-blue-400">→</span>
              <span className="rounded-lg bg-white px-4 py-2 text-green-700 shadow-sm">
                Selesai
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {status.map((item) => (
              <div
                key={item.nomor}
                className="flex gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                  {item.nomor}
                </div>

                <div>
                  <span
                    className={`inline-flex rounded-lg px-3 py-1.5 text-sm font-semibold ${item.warna}`}
                  >
                    {item.judul}
                  </span>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {item.isi}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
            <h2 className="font-bold text-slate-800">
              Cara Memeriksa Status Laporan
            </h2>

            <ol className="mt-4 list-inside list-decimal space-y-3 text-sm leading-6 text-slate-600">
              <li>Masuk ke dashboard mahasiswa CampusCare.</li>
              <li>Cari bagian Riwayat Pengaduan.</li>
              <li>Periksa status pada laporan yang ingin diketahui.</li>
              <li>Lihat detail laporan untuk membaca keterangan penanganan jika tersedia.</li>
            </ol>
          </div>

          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
            <h2 className="font-bold text-green-800">
              Pantau Perkembangan Pengaduan
            </h2>
            <p className="mt-2 text-sm leading-6 text-green-700">
              Setiap perubahan status dan keterangan penanganan membantu
              mahasiswa mengetahui perkembangan laporan. Informasi tersebut
              juga mendukung pemantauan dan evaluasi pemeliharaan fasilitas
              kampus.
            </p>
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

    </>
  );
}
