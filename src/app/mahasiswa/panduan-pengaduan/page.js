
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";

export default async function PanduanPengaduanMahasiswa() {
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

  const langkah = [
    {
      nomor: "01",
      judul: "Membuka Form Pengaduan",
      isi: "Masuk ke dashboard mahasiswa, kemudian pilih menu Buat Pengaduan untuk membuka formulir laporan kerusakan fasilitas kampus."
    },
    {
      nomor: "02",
      judul: "Memilih Lokasi Kerusakan",
      isi: "Pilih gedung dan ruangan tempat kerusakan terjadi. Pastikan lokasi yang dipilih sesuai dengan kondisi sebenarnya."
    },
    {
      nomor: "03",
      judul: "Memilih Kategori Kerusakan",
      isi: "Pilih kategori fasilitas yang mengalami kerusakan, seperti AC, proyektor, lampu, kursi dan meja, atau kategori lainnya."
    },
    {
      nomor: "04",
      judul: "Menentukan Prioritas Kerusakan",
      isi: "Pilih tingkat prioritas berdasarkan kondisi kerusakan fasilitas. Tingkat prioritas membantu admin menentukan urutan penanganan laporan."
    },
    {
      nomor: "05",
      judul: "Mengisi Detail Pengaduan",
      isi: "Masukkan judul dan deskripsi kerusakan secara jelas. Jelaskan kondisi fasilitas agar admin lebih mudah memahami masalah yang dilaporkan."
    },
    {
      nomor: "06",
      judul: "Mengirim Pengaduan",
      isi: "Periksa kembali informasi yang sudah diisi. Jika sudah benar, tekan tombol Kirim Pengaduan untuk menyimpan laporan."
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
              Cara Membuat Pengaduan
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
              Ikuti langkah berikut untuk melaporkan kerusakan fasilitas
              kampus melalui sistem CampusCare.
            </p>
          </div>

          <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <h2 className="font-bold text-blue-900">
              Sebelum Membuat Pengaduan
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Pastikan informasi lokasi dan kerusakan yang dilaporkan sudah
              benar. Sertakan penjelasan yang jelas dan tentukan prioritas
              sesuai kondisi kerusakan agar laporan dapat dipahami dan
              dipertimbangkan dalam proses penanganan.
            </p>
          </div>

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
                  <h2 className="font-bold text-slate-800">
                    {item.judul}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {item.isi}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-blue-100 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-800">
              Panduan Menentukan Prioritas
            </h2>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg bg-red-50 p-4">
                <span className="font-bold text-red-700">
                  Tinggi
                </span>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Kerusakan berat yang mengganggu aktivitas kampus atau
                  berpotensi membahayakan keselamatan.
                </p>
              </div>

              <div className="rounded-lg bg-amber-50 p-4">
                <span className="font-bold text-amber-700">
                  Sedang
                </span>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Kerusakan yang mengganggu sebagian aktivitas, tetapi
                  fasilitas masih dapat digunakan secara terbatas.
                </p>
              </div>

              <div className="rounded-lg bg-green-50 p-4">
                <span className="font-bold text-green-700">
                  Rendah
                </span>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Kerusakan ringan yang tidak terlalu mengganggu aktivitas
                  dan tidak menimbulkan risiko keselamatan.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">
            <h2 className="font-bold text-green-800">
              Pengaduan Berhasil Dikirim
            </h2>
            <p className="mt-2 text-sm leading-6 text-green-700">
              Setelah pengaduan dikirim, laporan akan muncul pada dashboard
              mahasiswa. Kamu dapat memantau perkembangan penanganan dan
              status laporan melalui riwayat pengaduan.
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
