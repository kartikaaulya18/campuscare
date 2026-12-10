
import { sql } from "../../../../lib/db";
import { getSession } from "../../../../lib/auth";

// AMBIL DATA KATEGORI
export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const kategori = await sql`
      SELECT id, nama_kategori
      FROM kategori_kerusakan
      ORDER BY id ASC
    `;

    return Response.json({
      success: true,
      kategori,
    });
  } catch (error) {
    console.error("Gagal mengambil data kategori:", error);

    return Response.json(
      { message: "Gagal mengambil data kategori." },
      { status: 500 }
    );
  }
}

// TAMBAH KATEGORI
export async function POST(request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const { nama_kategori } = await request.json();

    if (
      typeof nama_kategori !== "string" ||
      !nama_kategori.trim()
    ) {
      return Response.json(
        { message: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }

    if (nama_kategori.trim().length > 100) {
      return Response.json(
        { message: "Nama kategori maksimal 100 karakter." },
        { status: 400 }
      );
    }

    // Simpan kategori baru
    const hasil = await sql`
      INSERT INTO kategori_kerusakan (nama_kategori)
      VALUES (${nama_kategori.trim()})
      RETURNING id, nama_kategori
    `;

    const kategoriBaru = hasil[0];

    // Buat pengumuman otomatis
    await sql`
      INSERT INTO pengumuman (
        judul,
        isi,
        kategori,
        sumber
      )
      VALUES (
        ${"Kategori Kerusakan Baru Tersedia"},
        ${`Kategori kerusakan baru "${kategoriBaru.nama_kategori}" telah ditambahkan. Mahasiswa dapat menggunakan kategori ini saat membuat laporan pengaduan fasilitas kampus.`},
        ${"Fasilitas"},
        ${"Sistem"}
      )
    `;

    return Response.json({
      success: true,
      message: "Kategori berhasil ditambahkan dan pengumuman otomatis dibuat.",
      kategori: kategoriBaru,
    });
  } catch (error) {
    console.error("Gagal menambahkan kategori:", error);

    if (error.code === "23505") {
      return Response.json(
        { message: "Kategori tersebut sudah tersedia." },
        { status: 400 }
      );
    }

    return Response.json(
      { message: "Gagal menambahkan kategori." },
      { status: 500 }
    );
  }
}
