
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import Header from "../../../components/Header";

export default async function AdminPenilaian({ searchParams }) {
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
  const params = await searchParams;

  const ratingDiminta = Number(params?.rating) || 0;
  const filterRating =
    ratingDiminta >= 1 && ratingDiminta <= 5
      ? ratingDiminta
      : 0;

  // Statistik keseluruhan penilaian
  const statistik = await sql`
    SELECT
      COUNT(*)::int AS total_penilaian,
      COALESCE(ROUND(AVG(rating)::numeric, 1), 0) AS rata_rata
    FROM penilaian
  `;

  const totalPenilaian = Number(
    statistik[0]?.total_penilaian || 0
  );

  const rataRata = Number(
    statistik[0]?.rata_rata || 0
  );

  // Menghitung jumlah penilaian setiap bintang
  const distribusi = await sql`
    SELECT
      rating,
      COUNT(*)::int AS jumlah
    FROM penilaian
    GROUP BY rating
    ORDER BY rating DESC
  `;

  const jumlahPerRating = [5, 4, 3, 2, 1].map((bintang) => {
    const data = distribusi.find(
      (item) => Number(item.rating) === bintang
    );

    return {
      rating: bintang,
      jumlah: Number(data?.jumlah || 0),
    };
  });

  // Mengambil daftar penilaian mahasiswa
  const daftarPenilaian = await sql`
    SELECT
      pn.id,
      pn.rating,
      pn.komentar,
      pn.created_at,
      u.nama AS nama_mahasiswa,
      u.email,
      p.id AS pengaduan_id,
      p.judul
    FROM penilaian pn
    JOIN users u ON pn.user_id = u.id
    JOIN pengaduan p ON pn.pengaduan_id = p.id
    WHERE (
      ${filterRating} = 0
      OR pn.rating = ${filterRating}
    )
    ORDER BY pn.created_at DESC
    LIMIT 50
  `;

  function formatTanggal(tanggal) {
    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function formatJam(tanggal) {
    return new Date(tanggal).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function persentase(jumlah) {
    if (totalPenilaian === 0) return 0;

    return Math.round((jumlah / totalPenilaian) * 100);
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-10">

        {/* Header Halaman */}
        <section className="mb-8">
  

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-800 px-7 py-8 text-white shadow-lg sm:px-10">
            <div className="relative z-10">
              <p className="mb-2 text-sm font-medium text-blue-200">
                CAMPUSCARE / EVALUASI LAYANAN
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Evaluasi & Penilaian
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Pantau penilaian dan masukan mahasiswa terhadap
                pelayanan pengaduan fasilitas kampus.
              </p>
            </div>

            <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full border-[35px] border-white/5" />
          </div>
        </section>

        {/* Ringkasan Penilaian */}
        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-800">
              Ringkasan Penilaian
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Gambaran umum kepuasan mahasiswa terhadap pelayanan CampusCare.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Penilaian
                </p>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-700">
                  ☷
                </span>
              </div>

              <h3 className="mt-5 text-3xl font-bold text-slate-900">
                {totalPenilaian}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Jumlah penilaian yang diberikan mahasiswa
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Rata-rata Penilaian
                </p>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-500">
                  ★
                </span>
              </div>

              <div className="mt-4 flex items-end gap-2">
                <h3 className="text-3xl font-bold text-slate-900">
                  {rataRata.toFixed(1)}
                </h3>

                <span className="mb-1 text-sm text-slate-400">
                  / 5.0
                </span>
              </div>

              <p className="mt-2 text-sm tracking-wider text-amber-400">
                {"★".repeat(Math.round(rataRata))}
                <span className="text-slate-200">
                  {"★".repeat(5 - Math.round(rataRata))}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Distribusi Rating */}
        <section className="mb-9 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Statistik Kepuasan
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-800">
              Distribusi Penilaian
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Perbandingan jumlah penilaian berdasarkan jumlah bintang.
            </p>
          </div>

          <div className="space-y-5">
            {jumlahPerRating.map((item) => (
              <div
                key={item.rating}
                className="flex items-center gap-3"
              >
                <div className="flex w-16 shrink-0 items-center gap-1">
                  <span className="text-sm font-semibold text-slate-700">
                    {item.rating}
                  </span>

                  <span className="text-amber-400">★</span>
                </div>

                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{
                      width: `${persentase(item.jumlah)}%`,
                    }}
                  />
                </div>

                <span className="w-16 shrink-0 text-right text-sm text-slate-500">
                  {item.jumlah} ({persentase(item.jumlah)}%)
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Daftar Masukan */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Masukan Mahasiswa
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-800">
                Daftar Penilaian
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Penilaian dan komentar mahasiswa terhadap pengaduan yang telah selesai.
              </p>
            </div>

            <span className="w-fit rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
              {daftarPenilaian.length} Penilaian
            </span>
          </div>

          {/* Filter Rating */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm font-medium text-slate-600">
              Filter:
            </span>

            <Link
              href="/admin/penilaian"
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                filterRating === 0
                  ? "bg-blue-700 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              Semua
            </Link>

            {[5, 4, 3, 2, 1].map((bintang) => (
              <Link
                key={bintang}
                href={`/admin/penilaian?rating=${bintang}`}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  filterRating === bintang
                    ? "bg-blue-700 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {bintang} ★
              </Link>
            ))}
          </div>

          {/* Daftar Komentar */}
          {daftarPenilaian.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl text-blue-700">
                ★
              </div>

              <p className="mt-4 font-semibold text-slate-700">
                Belum ada penilaian
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Penilaian mahasiswa akan muncul di bagian ini.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {daftarPenilaian.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-200 hover:shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {item.nama_mahasiswa}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.email}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <div className="text-lg tracking-wider text-amber-400">
                        {"★".repeat(Number(item.rating))}
                        <span className="text-slate-200">
                          {"★".repeat(5 - Number(item.rating))}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatTanggal(item.created_at)} · {formatJam(item.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Pengaduan #{item.pengaduan_id}
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {item.judul}
                    </p>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Komentar Mahasiswa
                    </p>

                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                      {item.komentar?.trim()
                        ? item.komentar
                        : "Mahasiswa tidak memberikan komentar."}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {daftarPenilaian.length === 50 && (
            <p className="mt-5 text-center text-xs text-slate-400">
              Menampilkan maksimal 50 penilaian terbaru.
            </p>
          )}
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
