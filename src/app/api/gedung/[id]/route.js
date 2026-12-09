
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

// EDIT GEDUNG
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
    const { nama_gedung, lokasi } = await request.json();

    if (!/^\d+$/.test(id)) {
      return Response.json(
        { message: "ID gedung tidak valid." },
        { status: 400 }
      );
    }

    if (
      typeof nama_gedung !== "string" ||
      !nama_gedung.trim() ||
      typeof lokasi !== "string" ||
      !lokasi.trim()
    ) {
      return Response.json(
        { message: "Nama gedung dan lokasi wajib diisi." },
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
      UPDATE gedung
      SET nama_gedung = ${nama_gedung.trim()},
          lokasi = ${lokasi.trim()}
      WHERE id = ${id}
      RETURNING id, nama_gedung, lokasi
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Data gedung tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Gedung berhasil diperbarui.",
      gedung: hasil[0],
    });
  } catch (error) {
    return Response.json(
      { message: "Gagal memperbarui data gedung." },
      { status: 500 }
    );
  }
}

// HAPUS GEDUNG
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

    if (!/^\d+$/.test(id)) {
      return Response.json(
        { message: "ID gedung tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      DELETE FROM gedung
      WHERE id = ${id}
      RETURNING id
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Data gedung tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Gedung berhasil dihapus.",
    });
  } catch (error) {
    return Response.json(
      {
        message:
          "Gedung tidak dapat dihapus karena masih digunakan oleh data ruangan.",
      },
      { status: 400 }
    );
  }
}
