
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

// EDIT PENGUMUMAN ADMIN DAN SISTEM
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
    const { judul, isi, kategori } = await request.json();

    if (!/^\d+$/.test(id)) {
      return Response.json(
        { message: "ID pengumuman tidak valid." },
        { status: 400 }
      );
    }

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
      UPDATE pengumuman
      SET
        judul = ${judul.trim()},
        isi = ${isi.trim()},
        kategori = ${kategori.trim()},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING id, judul, isi, kategori, sumber, created_at, updated_at
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Pengumuman tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Pengumuman berhasil diperbarui.",
      pengumuman: hasil[0],
    });
  } catch (error) {
    return Response.json(
      { message: "Gagal memperbarui pengumuman." },
      { status: 500 }
    );
  }
}

// HAPUS PENGUMUMAN ADMIN DAN SISTEM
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
        { message: "ID pengumuman tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      DELETE FROM pengumuman
      WHERE id = ${id}
      RETURNING id
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Pengumuman tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Pengumuman berhasil dihapus.",
    });
  } catch (error) {
    return Response.json(
      { message: "Gagal menghapus pengumuman." },
      { status: 500 }
    );
  }
}
