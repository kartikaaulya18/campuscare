
import { sql } from "../../../../lib/db";
import { getSession } from "../../../../lib/auth";

// AMBIL DATA FASILITAS
export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const fasilitas = await sql`
      SELECT *
      FROM fasilitas
      ORDER BY id DESC
    `;

    return Response.json({
      success: true,
      fasilitas,
    });
  } catch (error) {
    console.error("Gagal mengambil fasilitas:", error);

    return Response.json(
      { message: "Gagal mengambil data fasilitas." },
      { status: 500 }
    );
  }
}

// TAMBAH FASILITAS
export async function POST(request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const {
      nama_fasilitas,
      deskripsi,
      lokasi,
      kondisi,
    } = await request.json();

    if (
      typeof nama_fasilitas !== "string" ||
      !nama_fasilitas.trim()
    ) {
      return Response.json(
        { message: "Nama fasilitas wajib diisi." },
        { status: 400 }
      );
    }

    if (nama_fasilitas.trim().length > 150) {
      return Response.json(
        { message: "Nama fasilitas maksimal 150 karakter." },
        { status: 400 }
      );
    }

    const kondisiValid = ["Baik", "Rusak", "Dalam Perbaikan"];

    const kondisiAkhir = kondisi || "Baik";

    if (!kondisiValid.includes(kondisiAkhir)) {
      return Response.json(
        { message: "Kondisi fasilitas tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      INSERT INTO fasilitas (
        nama_fasilitas,
        deskripsi,
        lokasi,
        kondisi
      )
      VALUES (
        ${nama_fasilitas.trim()},
        ${deskripsi?.trim() || null},
        ${lokasi?.trim() || null},
        ${kondisiAkhir}
      )
      RETURNING *
    `;

    const fasilitasBaru = hasil[0];

    // PENGUMUMAN OTOMATIS
    await sql`
      INSERT INTO pengumuman (
        judul,
        isi,
        kategori,
        sumber
      )
      VALUES (
        ${"Fasilitas Baru Ditambahkan"},
        ${`Kampus telah menambahkan fasilitas baru bernama ${fasilitasBaru.nama_fasilitas}${fasilitasBaru.lokasi ? ` yang berlokasi di ${fasilitasBaru.lokasi}` : ""}. Silakan cek informasi fasilitas kampus.`},
        ${"Fasilitas"},
        ${"Sistem"}
      )
    `;

    return Response.json({
      success: true,
      message: "Fasilitas berhasil ditambahkan.",
      fasilitas: fasilitasBaru,
    });
  } catch (error) {
    console.error("Gagal menambahkan fasilitas:", error);

    return Response.json(
      { message: "Gagal menambahkan fasilitas." },
      { status: 500 }
    );
  }
}
