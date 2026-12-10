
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

    const pengumuman = await sql`
      SELECT
        id,
        judul,
        isi,
        kategori,
        sumber,
        created_at,
        updated_at
      FROM pengumuman
      ORDER BY created_at DESC
    `;

    return Response.json({
      success: true,
      pengumuman,
    });
  } catch (error) {
    return Response.json(
      { message: "Gagal mengambil data pengumuman." },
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

    const { judul, isi, kategori } = await request.json();

    if (
      typeof judul !== "string" ||
      !judul.trim() ||
      typeof isi !== "string" ||
      !isi.trim() ||
      typeof kategori !== "string" ||
      !kategori.trim()
    ) {
      return Response.json(
        { message: "Judul, isi, dan kategori wajib diisi." },
        { status: 400 }
      );
    }

    if (
      judul.trim().length > 255 ||
      kategori.trim().length > 100
    ) {
      return Response.json(
        { message: "Judul atau kategori terlalu panjang." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      INSERT INTO pengumuman (
        judul,
        isi,
        kategori,
        sumber
      )
      VALUES (
        ${judul.trim()},
        ${isi.trim()},
        ${kategori.trim()},
        'Admin'
      )
      RETURNING
        id,
        judul,
        isi,
        kategori,
        sumber,
        created_at
    `;

    return Response.json({
      success: true,
      message: "Pengumuman berhasil ditambahkan.",
      pengumuman: hasil[0],
    });
  } catch (error) {
    return Response.json(
      { message: "Gagal menambahkan pengumuman." },
      { status: 500 }
    );
  }
}
