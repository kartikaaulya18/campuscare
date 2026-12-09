
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

// TANDAI NOTIFIKASI SUDAH DIBACA
export async function PATCH(request, { params }) {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return Response.json(
        { message: "Akses ditolak. Khusus mahasiswa." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const notifikasiId = Number(id);

    if (!Number.isInteger(notifikasiId) || notifikasiId <= 0) {
      return Response.json(
        { message: "ID notifikasi tidak valid." },
        { status: 400 }
      );
    }

    const result = await sql`
      UPDATE notifikasi
      SET dibaca = TRUE
      WHERE id = ${notifikasiId}
        AND user_id = ${session.userId}
      RETURNING id, dibaca
    `;

    if (result.length === 0) {
      return Response.json(
        { message: "Notifikasi tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Notifikasi ditandai sudah dibaca.",
      data: result[0],
    });
  } catch (error) {
    console.error("Update notifikasi error:", error);

    return Response.json(
      { message: "Gagal memperbarui notifikasi." },
      { status: 500 }
    );
  }
}
