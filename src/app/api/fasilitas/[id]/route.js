
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

// EDIT FASILITAS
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

    if (!/^\d+$/.test(String(id))) {
      return Response.json(
        { message: "ID fasilitas tidak valid." },
        { status: 400 }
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

    if (!kondisiValid.includes(kondisi)) {
      return Response.json(
        { message: "Kondisi fasilitas tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      UPDATE fasilitas
      SET
        nama_fasilitas = ${nama_fasilitas.trim()},
        deskripsi = ${deskripsi?.trim() || null},
        lokasi = ${lokasi?.trim() || null},
        kondisi = ${kondisi},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${Number(id)}
      RETURNING *
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Fasilitas tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Fasilitas berhasil diperbarui.",
      fasilitas: hasil[0],
    });
  } catch (error) {
    console.error("Gagal mengedit fasilitas:", error);

    return Response.json(
      { message: "Gagal mengedit fasilitas." },
      { status: 500 }
    );
  }
}

// HAPUS FASILITAS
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

    if (!/^\d+$/.test(String(id))) {
      return Response.json(
        { message: "ID fasilitas tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      DELETE FROM fasilitas
      WHERE id = ${Number(id)}
      RETURNING id
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Fasilitas tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Fasilitas berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus fasilitas:", error);

    return Response.json(
      { message: "Gagal menghapus fasilitas." },
      { status: 500 }
    );
  }
}
