
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

// EDIT RUANGAN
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

    const {
      nama_ruangan,
      gedung_id,
      status_ketersediaan,
    } = await request.json();

    const statusValid = [
      "Tersedia",
      "Sedang Pemeliharaan",
      "Tidak Dapat Digunakan",
    ];

    if (!/^\d+$/.test(id)) {
      return Response.json(
        { message: "ID ruangan tidak valid." },
        { status: 400 }
      );
    }

    if (
      typeof nama_ruangan !== "string" ||
      !nama_ruangan.trim() ||
      !/^\d+$/.test(String(gedung_id))
    ) {
      return Response.json(
        { message: "Nama ruangan dan gedung wajib diisi." },
        { status: 400 }
      );
    }

    if (nama_ruangan.trim().length > 100) {
      return Response.json(
        { message: "Nama ruangan maksimal 100 karakter." },
        { status: 400 }
      );
    }

    if (!statusValid.includes(status_ketersediaan)) {
      return Response.json(
        { message: "Status ketersediaan tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      UPDATE ruangan
      SET
        nama_ruangan = ${nama_ruangan.trim()},
        gedung_id = ${gedung_id},
        status_ketersediaan = ${status_ketersediaan}
      WHERE id = ${id}
      RETURNING
        id,
        nama_ruangan,
        gedung_id,
        status_ketersediaan
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Data ruangan tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Ruangan berhasil diperbarui.",
      ruangan: hasil[0],
    });
  } catch (error) {
    console.error("Gagal memperbarui ruangan:", error);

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
      { message: "Gagal memperbarui data ruangan." },
      { status: 500 }
    );
  }
}

// HAPUS RUANGAN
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
        { message: "ID ruangan tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await sql`
      DELETE FROM ruangan
      WHERE id = ${id}
      RETURNING id
    `;

    if (hasil.length === 0) {
      return Response.json(
        { message: "Data ruangan tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Ruangan berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus ruangan:", error);

    return Response.json(
      {
        message:
          "Ruangan tidak dapat dihapus karena masih digunakan oleh data pengaduan.",
      },
      { status: 400 }
    );
  }
}
