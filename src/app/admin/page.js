
import { redirect } from "next/navigation";
import { getSession } from "../../../lib/auth";
import { sql } from "../../../lib/db";
import Header from "../../components/Header";
import UpdatePengaduan from "../../components/UpdatePengaduan";
import Link from "next/link";

export default async function AdminDashboard({ searchParams }) {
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

  if (users.length === 0) redirect("/");

  const user = users[0];

  const pengaduan = await sql`
    SELECT
      p.id,
      p.judul,
      p.deskripsi,
      p.status,
      p.prioritas,
      p.created_at,
      u.nama AS nama_mahasiswa,
      u.email,
      r.nama_ruangan,
      g.nama_gedung,
      k.nama_kategori
    FROM pengaduan p
    JOIN users u ON p.user_id = u.id
    JOIN ruangan r ON p.ruangan_id = r.id
    JOIN gedung g ON r.gedung_id = g.id
    JOIN kategori_kerusakan k ON p.kategori_id = k.id
    ORDER BY
      CASE p.prioritas
        WHEN 'Tinggi' THEN 1
        WHEN 'Sedang' THEN 2
        WHEN 'Rendah' THEN 3
        ELSE 4
      END,
      p.created_at DESC
  `;

// DATA PEMELIHARAAN
const daftarPemeliharaan = await sql`
  SELECT
    p.id,
    p.judul,
    p.keterangan,
    p.tanggal_mulai::text AS tanggal_mulai,
    p.tanggal_selesai::text AS tanggal_selesai,
    p.status,
    g.nama_gedung,
    r.nama_ruangan,
    CASE
      WHEN CURRENT_DATE < p.tanggal_mulai THEN 'Terjadwal'
      WHEN CURRENT_DATE BETWEEN p.tanggal_mulai AND p.tanggal_selesai
        THEN 'Berlangsung'
      ELSE 'Selesai'
    END AS status_tampilan
  FROM pemeliharaan p
  JOIN gedung g ON p.gedung_id = g.id
  LEFT JOIN ruangan r ON p.ruangan_id = r.id
  WHERE p.status != 'Selesai'
    AND p.tanggal_selesai >= CURRENT_DATE
  ORDER BY p.tanggal_mulai ASC
`;

  const totalPemeliharaan = daftarPemeliharaan.length;

  const pemeliharaanBerlangsung = daftarPemeliharaan.filter(
    (item) => item.status_tampilan === "Berlangsung"
  ).length;

  const pemeliharaanTerjadwal = daftarPemeliharaan.filter(
    (item) => item.status_tampilan === "Terjadwal"
  ).length;

  const params = await searchParams;

  const filterStatus = params?.status || "Semua";
  const filterPrioritas = params?.prioritas || "Semua";
  const filterGedung = params?.gedung || "Semua";
  const filterKategori = params?.kategori || "Semua";

  const daftarGedung = [
    ...new Set(pengaduan.map((item) => item.nama_gedung)),
  ].sort();

  const daftarKategori = [
    ...new Set(pengaduan.map((item) => item.nama_kategori)),
  ].sort();

  const pengaduanTampil = pengaduan.filter((item) => {
    const cocokStatus =
      filterStatus === "Semua" || item.status === filterStatus;

    const cocokPrioritas =
      filterPrioritas === "Semua" ||
      (item.prioritas || "Sedang") === filterPrioritas;

    const cocokGedung =
      filterGedung === "Semua" || item.nama_gedung === filterGedung;

    const cocokKategori =
      filterKategori === "Semua" ||
      item.nama_kategori === filterKategori;

    return (
      cocokStatus &&
      cocokPrioritas &&
      cocokGedung &&
      cocokKategori
    );
  });

  const perHalaman = 2;
  const totalHalaman = Math.max(
    1,
    Math.ceil(pengaduanTampil.length / perHalaman)
  );

  const halamanDiminta = Number(params?.page) || 1;
  const halamanAktif = Math.min(
    Math.max(halamanDiminta, 1),
    totalHalaman
  );

  const awal = (halamanAktif - 1) * perHalaman;

  const pengaduanPerHalaman = pengaduanTampil.slice(
    awal,
    awal + perHalaman
  );

  const queryFilter = new URLSearchParams();

  if (filterStatus !== "Semua") {
    queryFilter.set("status", filterStatus);
  }

  if (filterPrioritas !== "Semua") {
    queryFilter.set("prioritas", filterPrioritas);
  }

  if (filterGedung !== "Semua") {
    queryFilter.set("gedung", filterGedung);
  }

  if (filterKategori !== "Semua") {
    queryFilter.set("kategori", filterKategori);
  }

  const queryString = queryFilter.toString();

  function linkHalaman(halaman) {
    return `/admin?${queryString ? `${queryString}&` : ""}page=${halaman}#pengelolaan-pengaduan`;
  }

  const totalPengaduan = pengaduan.length;

  const belumDitangani = pengaduan.filter(
    (item) => item.status === "Baru"
  ).length;

  const sedangDiproses = pengaduan.filter(
    (item) => item.status === "Diproses"
  ).length;

  const pengaduanSelesai = pengaduan.filter(
    (item) => item.status === "Selesai"
  ).length;

  const prioritasTinggi = pengaduan.filter(
    (item) => item.prioritas === "Tinggi"
  ).length;

  const prioritasSedang = pengaduan.filter(
    (item) => item.prioritas === "Sedang"
  ).length;

  const prioritasRendah = pengaduan.filter(
    (item) => item.prioritas === "Rendah"
  ).length;

  function formatTanggal(tanggal) {
    return new Date(tanggal).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }

  function warnaStatus(status) {
    if (status === "Baru") {
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-200";
    }

    if (status === "Diproses") {
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    }

    if (status === "Selesai") {
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }

    return "bg-slate-100 text-slate-700";
  }

  function warnaPrioritas(prioritas) {
    if (prioritas === "Tinggi") {
      return "bg-red-50 text-red-700 ring-1 ring-red-200";
    }

    if (prioritas === "Sedang") {
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
    }

    if (prioritas === "Rendah") {
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }

    return "bg-slate-100 text-slate-700";
  }

  const statistik = [
    {
      label: "Total Pengaduan",
      jumlah: totalPengaduan,
      keterangan: "Seluruh laporan masuk",
      icon: "▤",
      warna: "bg-blue-50 text-blue-700",
      garis: "bg-blue-600",
    },
    {
      label: "Belum Ditangani",
      jumlah: belumDitangani,
      keterangan: "Menunggu penanganan",
      icon: "◷",
      warna: "bg-amber-50 text-amber-700",
      garis: "bg-amber-500",
    },
    {
      label: "Sedang Diproses",
      jumlah: sedangDiproses,
      keterangan: "Dalam penanganan admin",
      icon: "↻",
      warna: "bg-violet-50 text-violet-700",
      garis: "bg-violet-600",
    },
    {
      label: "Pengaduan Selesai",
      jumlah: pengaduanSelesai,
      keterangan: "Laporan telah diselesaikan",
      icon: "✓",
      warna: "bg-emerald-50 text-emerald-700",
      garis: "bg-emerald-500",
    },
  ];

  const menuMaster = [
    {
      href: "/admin/gedung",
      nomor: "01",
      judul: "Data Gedung",
      deskripsi: "Kelola daftar gedung kampus.",
      icon: "▦",
    },
    {
      href: "/admin/ruangan",
      nomor: "02",
      judul: "Data Ruangan",
      deskripsi: "Kelola ruangan setiap gedung.",
      icon: "▤",
    },
    {
      href: "/admin/kategori",
      nomor: "03",
      judul: "Kategori Kerusakan",
      deskripsi: "Kelola jenis kerusakan fasilitas.",
      icon: "⚙",
    },
    {
      href: "/admin/pengumuman",
      nomor: "04",
      judul: "Pengumuman",
      deskripsi: "Buat dan kelola informasi untuk mahasiswa.",
      icon: "▣",
    },
    {
      href: "/admin/pemeliharaan",
      nomor: "05",
      judul: "Jadwal Pemeliharaan",
      deskripsi: "Atur jadwal pemeliharaan gedung dan ruangan.",
      icon: "◷",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f5f8fc]">
      <Header
        nama={user.nama}
        email={user.email}
        role={session.role}
      />

      <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:py-9">

        {/* Sambutan Admin */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-[#102544] via-[#153968] to-[#1761a9] px-7 py-8 text-white shadow-md sm:px-10 sm:py-10">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
              <span className="h-2 w-2 rounded-full bg-cyan-300" />
              ADMINISTRATOR PORTAL
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Selamat datang, {user.nama}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Pantau laporan kerusakan dan kelola data kampus
              melalui satu dashboard CampusCare.
            </p>

            <Link
              href="#pengelolaan-pengaduan"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-900 shadow-sm transition hover:bg-blue-50"
            >
              Kelola Pengaduan
              <span>→</span>
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[38px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-36 right-52 h-72 w-72 rounded-full border-[38px] border-white/5" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-40 w-1/3 bg-gradient-to-l from-cyan-300/10 to-transparent" />
        </section>

        {/* Statistik Pengaduan */}
        <section className="mb-9">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Ringkasan
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-800">
              Ringkasan Pengaduan
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Informasi terbaru mengenai laporan fasilitas kampus.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statistik.map((item) => (
              <div
                key={item.label}
                className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className={`absolute left-0 top-0 h-full w-1 ${item.garis}`} />

                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-600">
                    {item.label}
                  </p>

                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${item.warna}`}>
                    {item.icon}
                  </div>
                </div>

                <h3 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900">
                  {item.jumlah}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {item.keterangan}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Monitoring Prioritas */}
        <section className="mb-9">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Tingkat Urgensi
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-800">
              Monitoring Prioritas Kerusakan
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pantau tingkat urgensi laporan kerusakan fasilitas kampus.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">
                  Prioritas Tinggi
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-lg text-red-600">
                  !
                </span>
              </div>
              <h3 className="mt-4 text-3xl font-extrabold text-red-600">
                {prioritasTinggi}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Membutuhkan penanganan segera
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">
                  Prioritas Sedang
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                  ◷
                </span>
              </div>
              <h3 className="mt-4 text-3xl font-extrabold text-amber-600">
                {prioritasSedang}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Mengganggu aktivitas kampus
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-600">
                  Prioritas Rendah
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
                  ✓
                </span>
              </div>
              <h3 className="mt-4 text-3xl font-extrabold text-emerald-600">
                {prioritasRendah}
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Kerusakan ringan
              </p>
            </div>
          </div>
        </section>

        {/* Monitoring Pemeliharaan */}
        <section className="mb-9">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Pemeliharaan Kampus
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-800">
                Monitoring Pemeliharaan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Pantau jadwal pemeliharaan gedung dan ruangan kampus.
              </p>
            </div>

            <Link
              href="/admin/pemeliharaan"
              className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Kelola Jadwal →
            </Link>
          </div>

          <div className="mb-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-600">
                Total Jadwal Aktif dan Mendatang
              </p>
              <h3 className="mt-3 text-3xl font-extrabold text-slate-800">
                {totalPemeliharaan}
              </h3>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-600">
                Sedang Berlangsung
              </p>
              <h3 className="mt-3 text-3xl font-extrabold text-amber-600">
                {pemeliharaanBerlangsung}
              </h3>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-600">
                Belum Dimulai
              </p>
              <h3 className="mt-3 text-3xl font-extrabold text-blue-600">
                {pemeliharaanTerjadwal}
              </h3>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {daftarPemeliharaan.length === 0 ? (
              <div className="py-8 text-center">
                <p className="font-semibold text-slate-700">
                  Belum ada jadwal pemeliharaan aktif atau mendatang.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Jadwal yang sudah selesai tidak ditampilkan di sini.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {daftarPemeliharaan.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-800">
                          {item.judul}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {item.nama_gedung}
                          {item.nama_ruangan
                            ? ` - ${item.nama_ruangan}`
                            : " - Seluruh Gedung"}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status_tampilan === "Berlangsung"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {item.status_tampilan}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {item.keterangan}
                    </p>

                    <p className="mt-3 text-xs text-slate-500">
                      {formatTanggal(item.tanggal_mulai)}
                      {" — "}
                      {formatTanggal(item.tanggal_selesai)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Data Master */}
        <section className="mb-9 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
              Pengaturan Sistem
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-800">
              Data Master
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Kelola data dasar yang digunakan dalam pengaduan.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {menuMaster.map((menu) => (
              <Link
                key={menu.href}
                href={menu.href}
                className="group rounded-2xl border border-slate-200 p-5 transition duration-200 hover:border-blue-300 hover:bg-blue-50/50 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl font-bold text-blue-700 transition group-hover:bg-blue-100">
                    {menu.icon}
                  </div>
                  <span className="text-xs font-bold tracking-wider text-slate-400">
                    {menu.nomor}
                  </span>
                </div>

                <h3 className="mt-5 font-bold text-slate-800 group-hover:text-blue-700">
                  {menu.judul}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {menu.deskripsi}
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-blue-700">
                  Kelola data
                  <span className="transition group-hover:translate-x-1">→</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Evaluasi Pelayanan */}
        <section className="mb-9 flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
              ★
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Evaluasi Layanan
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-800">
                Evaluasi & Penilaian
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
                Lihat penilaian dan masukan mahasiswa terhadap pelayanan pengaduan.
              </p>
            </div>
          </div>

          <Link
            href="/admin/penilaian"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Lihat Penilaian
            <span>→</span>
          </Link>
        </section>

        {/* Pengelolaan Pengaduan */}
        <section
          id="pengelolaan-pengaduan"
          className="scroll-mt-24 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Manajemen Laporan
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-800">
                Pengelolaan Pengaduan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Daftar laporan kerusakan fasilitas dari mahasiswa.
              </p>
            </div>

            <span className="w-fit rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700">
              {totalPengaduan} Laporan
            </span>
          </div>

          {/* Filter */}
          <form
            method="GET"
            action="/admin"
            className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5"
          >
            <div className="mb-4">
              <h3 className="font-bold text-slate-800">
                Filter Pengaduan
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Pilih kriteria untuk menyaring daftar laporan.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="status" className="mb-2 block text-sm font-semibold text-slate-600">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  defaultValue={filterStatus}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="Baru">Baru</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              <div>
                <label htmlFor="prioritas" className="mb-2 block text-sm font-semibold text-slate-600">
                  Prioritas
                </label>
                <select
                  id="prioritas"
                  name="prioritas"
                  defaultValue={filterPrioritas}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Semua">Semua Prioritas</option>
                  <option value="Tinggi">Tinggi</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Rendah">Rendah</option>
                </select>
              </div>

              <div>
                <label htmlFor="gedung" className="mb-2 block text-sm font-semibold text-slate-600">
                  Gedung
                </label>
                <select
                  id="gedung"
                  name="gedung"
                  defaultValue={filterGedung}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Semua">Semua Gedung</option>
                  {daftarGedung.map((gedung) => (
                    <option key={gedung} value={gedung}>
                      {gedung}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="kategori" className="mb-2 block text-sm font-semibold text-slate-600">
                  Kategori Kerusakan
                </label>
                <select
                  id="kategori"
                  name="kategori"
                  defaultValue={filterKategori}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Semua">Semua Kategori</option>
                  {daftarKategori.map((kategori) => (
                    <option key={kategori} value={kategori}>
                      {kategori}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Terapkan Filter
              </button>

              <Link
                href="/admin"
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Reset Filter
              </Link>
            </div>
          </form>

          {/* Hasil Pengaduan */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-600">
              Menampilkan{" "}
              {pengaduanTampil.length === 0 ? 0 : awal + 1}
              {"–"}
              {Math.min(awal + perHalaman, pengaduanTampil.length)}
              {" "}dari {pengaduanTampil.length} laporan
            </p>
          </div>

          {pengaduan.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-700">
                ▤
              </div>
              <p className="mt-4 font-bold text-slate-700">
                Belum ada pengaduan masuk
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Laporan mahasiswa akan muncul di bagian ini.
              </p>
            </div>
          ) : pengaduanTampil.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-2xl text-amber-600">
                ⌕
              </div>
              <p className="mt-4 font-bold text-slate-700">
                Tidak ada laporan yang sesuai
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Coba ubah kriteria filter atau tekan Reset Filter.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {pengaduanPerHalaman.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 p-5 transition hover:border-blue-200 hover:shadow-sm sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-400">
                          LAPORAN #{item.id}
                        </span>

                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${warnaStatus(item.status)}`}>
                          {item.status}
                        </span>

                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${warnaPrioritas(item.prioritas || "Sedang")}`}>
                          Prioritas {item.prioritas || "Sedang"}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-800">
                        {item.judul}
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        {item.nama_gedung} · {item.nama_ruangan}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Nama Pelapor
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {item.nama_mahasiswa}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Kategori
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {item.nama_kategori}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Tanggal Laporan
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {formatTanggal(item.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Deskripsi Kerusakan
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-600">
                      {item.deskripsi}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <UpdatePengaduan
                      id={item.id}
                      status={item.status}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Halaman {halamanAktif} dari {totalHalaman}
            </p>

            <div className="flex items-center gap-3">
              <Link
                href={linkHalaman(Math.max(halamanAktif - 1, 1))}
                scroll={false}
                aria-disabled={halamanAktif === 1}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  halamanAktif === 1
                    ? "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                ← Sebelumnya
              </Link>

              <span className="text-sm font-bold text-slate-700">
                {halamanAktif} / {totalHalaman}
              </span>

              <Link
                href={linkHalaman(
                  Math.min(halamanAktif + 1, totalHalaman)
                )}
                scroll={false}
                aria-disabled={halamanAktif === totalHalaman}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  halamanAktif === totalHalaman
                    ? "pointer-events-none border-slate-200 bg-slate-100 text-slate-400"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                Selanjutnya →
              </Link>
            </div>
          </div>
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
