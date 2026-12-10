
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";

export default async function PanduanPengaduan() {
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

  const langkah = [
    {
      nomor: "01",
      judul: "Melihat Pengaduan Masuk",
      isi: "Buka halaman Dashboard Admin. Pada bagian daftar pengaduan, admin dapat melihat laporan kerusakan fasilitas yang dikirim oleh mahasiswa beserta tingkat prioritasnya."
    },
    {
      nomor: "02",
      judul: "Memeriksa Detail Pengaduan",
      isi: "Periksa judul, deskripsi, nama mahasiswa, gedung, ruangan, kategori kerusakan, dan prioritas agar memahami kondisi serta tingkat kepentingan setiap laporan."
    },
    {
      nomor: "03",
      judul: "Menentukan Urutan Penanganan",
      isi: "Perhatikan tingkat prioritas laporan. Pengaduan dengan prioritas Tinggi perlu didahulukan, kemudian Sedang, dan selanjutnya Rendah. Pertimbangkan kondisi kerusakan sebelum melakukan penanganan."
    },
    {
      nomor: "04",
      judul: "Memproses Pengaduan",
      isi: "Pilih tombol update pada pengaduan yang ingin ditangani. Ubah status dari Baru menjadi Diproses ketika laporan mulai ditangani."
    },
    {
      nomor: "05",
      judul: "Mengisi Keterangan Penanganan",
      isi: "Tambahkan keterangan singkat mengenai tindakan atau proses penanganan kerusakan fasilitas agar perkembangan laporan dapat dipantau."
    },
    {
      nomor: "06",
      judul: "Menyelesaikan Pengaduan",
      isi: "Setelah kerusakan selesai ditangani, ubah status menjadi Selesai. Mahasiswa dapat melihat perubahan status dan perkembangan penanganan melalui dashboard mereka."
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
            <h1 className="text-3xl font-bold">Panduan Pengaduan</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
              Pelajari langkah-langkah memantau prioritas dan mengelola
              laporan kerusakan fasilitas kampus melalui sistem CampusCare.
            </p>
          </div>

          {/* Alur Pengaduan */}
          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <h2 className="font-bold text-blue-900">Alur Pengaduan</h2>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold">
              <span className="rounded-lg bg-white px-4 py-2 text-blue-700 shadow-sm">Baru</span>
              <span className="text-blue-400">→</span>
              <span className="rounded-lg bg-white px-4 py-2 text-amber-600 shadow-sm">Diproses</span>
              <span className="text-blue-400">→</span>
              <span className="rounded-lg bg-white px-4 py-2 text-green-700 shadow-sm">Selesai</span>
            </div>
          </div>

          {/* Panduan Prioritas */}
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800">
              Panduan Menentukan Prioritas Kerusakan
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Gunakan tingkat prioritas sebagai pertimbangan dalam menentukan
              urutan penanganan laporan.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-start gap-3 rounded-xl bg-red-50 p-4">
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                  Tinggi
                </span>
                <p className="text-sm leading-6 text-slate-700">
                  Kerusakan yang sangat mengganggu aktivitas atau berpotensi
                  membahayakan pengguna fasilitas. Perlu diprioritaskan.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4">
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                  Sedang
                </span>
                <p className="text-sm leading-6 text-slate-700">
                  Kerusakan yang mengganggu sebagian aktivitas, tetapi masih
                  memungkinkan fasilitas digunakan secara terbatas.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  Rendah
                </span>
                <p className="text-sm leading-6 text-slate-700">
                  Kerusakan ringan yang tidak terlalu mengganggu aktivitas
                  dan dapat dijadwalkan untuk penanganan berikutnya.
                </p>
              </div>
            </div>
          </div>

          {/* Langkah Pengelolaan */}
          <div className="space-y-4">
            {langkah.map((item) => (
              <div
                key={item.nomor}
                className="flex gap-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                  {item.nomor}
                </div>
                <div>
                  <h2 className="font-bold text-slate-800">{item.judul}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {item.isi}
                  </p>
                </div>
              </div>
            ))}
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
