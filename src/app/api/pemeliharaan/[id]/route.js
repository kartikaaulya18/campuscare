
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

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

// EDIT JADWAL PEMELIHARAAN
export async function PUT(request, { params }) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const {
      gedung_id,
      ruangan_id,
      judul,
      keterangan,
      tanggal_mulai,
      tanggal_selesai,
      status,
    } = body;

    if (
      !gedung_id ||
      !judul?.trim() ||
      !keterangan?.trim() ||
      !tanggal_mulai ||
      !tanggal_selesai ||
      !["Terjadwal", "Berlangsung", "Selesai"].includes(status)
    ) {
      return Response.json(
        { message: "Data pemeliharaan tidak lengkap atau tidak valid." },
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

    // Bandingkan teks YYYY-MM-DD agar tidak terpengaruh timezone.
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
      UPDATE pemeliharaan
      SET
        gedung_id = ${Number(gedung_id)},
        ruangan_id = ${ruangan_id ? Number(ruangan_id) : null},
        judul = ${judul.trim()},
        keterangan = ${keterangan.trim()},
        tanggal_mulai = ${tanggal_mulai}::date,
        tanggal_selesai = ${tanggal_selesai}::date,
        status = ${status},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${Number(id)}
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json(
        { message: "Jadwal pemeliharaan tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Jadwal pemeliharaan berhasil diperbarui.",
      data: result[0],
    });
  } catch (error) {
    console.error("PUT pemeliharaan error:", error);

    return Response.json(
      { message: "Gagal memperbarui jadwal pemeliharaan." },
      { status: 500 }
    );
  }
}

// HAPUS JADWAL PEMELIHARAAN
export async function DELETE(request, { params }) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const result = await sql`
      DELETE FROM pemeliharaan
      WHERE id = ${Number(id)}
      RETURNING id
    `;

    if (result.length === 0) {
      return Response.json(
        { message: "Jadwal pemeliharaan tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Jadwal pemeliharaan berhasil dihapus.",
    });
  } catch (error) {
    console.error("DELETE pemeliharaan error:", error);

    return Response.json(
      { message: "Gagal menghapus jadwal pemeliharaan." },
      { status: 500 }
    );
  }
}
