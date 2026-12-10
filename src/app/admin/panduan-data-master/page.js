
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";

export default async function PanduanDataMaster() {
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

  const panduan = [
    {
      nomor: "01",
      judul: "Mengelola Data Gedung",
      deskripsi:
        "Buka menu Data Gedung melalui dashboard admin. Admin dapat menambahkan gedung baru dengan mengisi nama gedung dan lokasi. Data yang sudah tersimpan juga dapat diedit atau dihapus.",
      contoh: "Contoh: Gedung A, Gedung B, dan Gedung C."
    },
    {
      nomor: "02",
      judul: "Mengelola Data Ruangan",
      deskripsi:
        "Buka menu Data Ruangan. Tambahkan nama ruangan dan pilih gedung tempat ruangan tersebut berada. Admin juga dapat mengubah atau menghapus data ruangan yang sudah ada.",
      contoh: "Contoh: Ruang 101, Ruang 102, dan Lab Komputer."
    },
    {
      nomor: "03",
      judul: "Mengelola Kategori Kerusakan",
      deskripsi:
        "Buka menu Kategori Kerusakan untuk menambahkan jenis kerusakan fasilitas. Admin dapat mengedit nama kategori atau menghapus kategori yang tidak diperlukan.",
      contoh: "Contoh: AC, Proyektor, Lampu, Kursi dan Meja."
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
              CAMPUSCARE • PUSAT BANTUAN ADMIN
            </p>

            <h1 className="text-3xl font-bold">
              Panduan Data Master
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
              Pelajari cara mengelola data gedung, ruangan, dan kategori
              kerusakan sebagai dasar pencatatan, monitoring, dan evaluasi
              pemeliharaan fasilitas kampus.
            </p>
          </div>

          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <h2 className="font-bold text-blue-900">
              Apa Itu Data Master?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Data master merupakan data utama yang digunakan dalam sistem
              CampusCare. Data ini menjadi acuan bagi mahasiswa saat membuat
              pengaduan serta membantu admin mengidentifikasi lokasi dan jenis
              kerusakan fasilitas kampus. Data yang terkelola dengan baik
              mendukung proses monitoring dan evaluasi penanganan kerusakan.
            </p>
          </div>

          <div className="space-y-4">
            {panduan.map((item) => (
              <div
                key={item.nomor}
                className="flex gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                  {item.nomor}
                </div>

                <div>
                  <h2 className="font-bold text-slate-800">
                    {item.judul}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {item.deskripsi}
                  </p>

                  <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-xs font-medium text-blue-700">
                    {item.contoh}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <h2 className="font-bold text-amber-800">
              Catatan Penting
            </h2>
            <p className="mt-2 text-sm leading-6 text-amber-700">
              Pastikan data yang dimasukkan sudah benar dan sesuai dengan
              kondisi kampus. Data gedung, ruangan, dan kategori yang tersedia
              akan digunakan mahasiswa ketika membuat pengaduan serta menjadi
              dasar pencatatan dan pemantauan kerusakan fasilitas kampus.
            </p>
          </div>
        </div>
      </main>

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
    </>
  );
}
