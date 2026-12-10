
import { sql } from "../../../../lib/db";
import { getSession } from "../../../../lib/auth";

// VALIDASI FORMAT TANGGAL
function tanggalValid(tanggal) {
  if (typeof tanggal !== "string") return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) {
    return false;
  }

  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  const date = new Date(Date.UTC(tahun, bulan - 1, hari));

  return (
    date.getUTCFullYear() === tahun &&
    date.getUTCMonth() === bulan - 1 &&
    date.getUTCDate() === hari
  );
}

// AMBIL DATA PEMELIHARAAN
export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const pemeliharaan = await sql`
      SELECT
        p.id,
        p.gedung_id,
        p.ruangan_id,
        p.judul,
        p.keterangan,
        p.tanggal_mulai,
        p.tanggal_selesai,
        p.status,
        p.created_at,
        g.nama_gedung,
        r.nama_ruangan
      FROM pemeliharaan p
      JOIN gedung g ON p.gedung_id = g.id
      LEFT JOIN ruangan r ON p.ruangan_id = r.id
      ORDER BY p.tanggal_mulai DESC, p.id DESC
    `;

    return Response.json({
      success: true,
      pemeliharaan,
    });
  } catch (error) {
    console.error("GET pemeliharaan error:", error);

    return Response.json(
      { message: "Gagal mengambil data pemeliharaan." },
      { status: 500 }
    );
  }
}

// TAMBAH JADWAL PEMELIHARAAN
export async function POST(request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log("DATA TANGGAL DARI FORM:", {
  tanggal_mulai: body.tanggal_mulai,
  tanggal_selesai: body.tanggal_selesai,
});

    const {
      gedung_id,
      ruangan_id,
      judul,
      keterangan,
      tanggal_mulai,
      tanggal_selesai,
    } = body;

    if (
      !gedung_id ||
      !judul?.trim() ||
      !keterangan?.trim() ||
      !tanggal_mulai ||
      !tanggal_selesai
    ) {
      return Response.json(
        { message: "Semua data wajib diisi kecuali ruangan." },
        { status: 400 }
      );
    }

    if (
      !tanggalValid(tanggal_mulai) ||
      !tanggalValid(tanggal_selesai)
    ) {
      return Response.json(
        { message: "Format tanggal tidak valid." },
        { status: 400 }
      );
    }

    // Perbandingan langsung agar tidak terpengaruh timezone.
    if (tanggal_selesai < tanggal_mulai) {
      return Response.json(
        { message: "Tanggal selesai tidak boleh sebelum tanggal mulai." },
        { status: 400 }
      );
    }

    const gedung = await sql`
      SELECT id
      FROM gedung
      WHERE id = ${Number(gedung_id)}
    `;

    if (gedung.length === 0) {
      return Response.json(
        { message: "Gedung tidak ditemukan." },
        { status: 404 }
      );
    }

    if (ruangan_id) {
      const ruangan = await sql`
        SELECT id
        FROM ruangan
        WHERE id = ${Number(ruangan_id)}
          AND gedung_id = ${Number(gedung_id)}
      `;

      if (ruangan.length === 0) {
        return Response.json(
          { message: "Ruangan tidak ditemukan pada gedung tersebut." },
          { status: 404 }
        );
      }
    }

    const result = await sql`
      INSERT INTO pemeliharaan (
        gedung_id,
        ruangan_id,
        judul,
        keterangan,
        tanggal_mulai,
        tanggal_selesai
      )
      VALUES (
        ${Number(gedung_id)},
        ${ruangan_id ? Number(ruangan_id) : null},
        ${judul.trim()},
        ${keterangan.trim()},
        ${tanggal_mulai}::date,
        ${tanggal_selesai}::date
      )
      RETURNING *
    `;

    return Response.json(
      {
        success: true,
        message: "Jadwal pemeliharaan berhasil ditambahkan.",
        data: result[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST pemeliharaan error:", error);

    return Response.json(
      { message: "Gagal menambahkan jadwal pemeliharaan." },
      { status: 500 }
    );
  }
}
