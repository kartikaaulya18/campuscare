
import { sql } from "../../../../lib/db";
import { getSession } from "../../../../lib/auth";

// AMBIL DATA RUANGAN
export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const ruangan = await sql`
      SELECT
        r.id,
        r.nama_ruangan,
        r.gedung_id,
        g.nama_gedung
      FROM ruangan r
      JOIN gedung g ON r.gedung_id = g.id
      ORDER BY r.id ASC
    `;

    const gedung = await sql`
      SELECT id, nama_gedung
      FROM gedung
      ORDER BY nama_gedung ASC
    `;

    return Response.json({
      success: true,
      ruangan,
      gedung,
    });
  } catch (error) {
    return Response.json(
      { message: "Gagal mengambil data ruangan." },
      { status: 500 }
    );
  }
}

// TAMBAH RUANGAN
export async function POST(request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const { nama_ruangan, gedung_id } = await request.json();

    if (
      typeof nama_ruangan !== "string" ||
      !nama_ruangan.trim() ||
      !/^\d+$/.test(String(gedung_id))
    ) {
      return Response.json(
        { message: "Nama ruangan dan gedung wajib dipilih." },
        { status: 400 }
      );
    }

    if (nama_ruangan.trim().length > 100) {
      return Response.json(
        { message: "Nama ruangan maksimal 100 karakter." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      INSERT INTO ruangan (nama_ruangan, gedung_id)
      VALUES (${nama_ruangan.trim()}, ${gedung_id})
      RETURNING id, nama_ruangan, gedung_id
    `;

    return Response.json({
      success: true,
      message: "Ruangan berhasil ditambahkan.",
      ruangan: hasil[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return Response.json(
        { message: "Nama ruangan tersebut sudah ada di gedung yang dipilih." },
        { status: 400 }
      );
    }

    if (error.code === "23503") {
      return Response.json(
        { message: "Gedung yang dipilih tidak ditemukan." },
        { status: 400 }
      );
    }

    return Response.json(
      { message: "Gagal menambahkan ruangan." },
      { status: 500 }
    );
  }
}
