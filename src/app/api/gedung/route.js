
import { sql } from "../../../../lib/db";
import { getSession } from "../../../../lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const gedung = await sql`
      SELECT id, nama_gedung, lokasi
      FROM gedung
      ORDER BY id ASC
    `;

    return Response.json({ success: true, gedung });
  } catch (error) {
    return Response.json(
      { message: "Gagal mengambil data gedung." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const { nama_gedung, lokasi } = await request.json();

    if (
      typeof nama_gedung !== "string" ||
      !nama_gedung.trim()
    ) {
      return Response.json(
        { message: "Nama gedung wajib diisi." },
        { status: 400 }
      );
    }

    if (
      typeof lokasi !== "string" ||
      !lokasi.trim()
    ) {
      return Response.json(
        { message: "Lokasi gedung wajib diisi." },
        { status: 400 }
      );
    }

    if (nama_gedung.trim().length > 100 || lokasi.trim().length > 255) {
      return Response.json(
        { message: "Nama gedung atau lokasi terlalu panjang." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      INSERT INTO gedung (nama_gedung, lokasi)
      VALUES (${nama_gedung.trim()}, ${lokasi.trim()})
      RETURNING id, nama_gedung, lokasi
    `;

    return Response.json({
      success: true,
      message: "Gedung berhasil ditambahkan.",
      gedung: hasil[0],
    });
  } catch (error) {
    return Response.json(
      { message: "Gagal menambahkan gedung." },
      { status: 500 }
    );
  }
}
