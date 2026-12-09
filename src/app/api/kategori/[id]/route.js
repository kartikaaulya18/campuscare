
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

// EDIT KATEGORI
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
    const { nama_kategori } = await request.json();

    if (!/^\d+$/.test(id)) {
      return Response.json(
        { message: "ID kategori tidak valid." },
        { status: 400 }
      );
    }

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

    const hasil = await sql`
      UPDATE kategori_kerusakan
      SET nama_kategori = ${nama_kategori.trim()}
      WHERE id = ${id}
      RETURNING id, nama_kategori
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Kategori tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Kategori berhasil diperbarui.",
      kategori: hasil[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return Response.json(
        { message: "Kategori tersebut sudah tersedia." },
        { status: 400 }
      );
    }

    return Response.json(
      { message: "Gagal memperbarui kategori." },
      { status: 500 }
    );
  }
}

// HAPUS KATEGORI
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
        { message: "ID kategori tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      DELETE FROM kategori_kerusakan
      WHERE id = ${id}
      RETURNING id
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Kategori tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Kategori berhasil dihapus.",
    });
  } catch (error) {
    return Response.json(
      {
        message:
          "Kategori tidak dapat dihapus karena masih digunakan oleh data pengaduan.",
      },
      { status: 400 }
    );
  }
}
