
import { sql } from "../../../../lib/db";
import { getSession } from "../../../../lib/auth";

export async function POST(request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return Response.json(
        { message: "Akses ditolak. Silakan login sebagai mahasiswa." },
        { status: 401 }
      );
    }

    const {
      ruanganId,
      kategoriId,
      judul,
      deskripsi,
      prioritas,
    } = await request.json();

    if (!ruanganId || !kategoriId || !judul?.trim() || !deskripsi?.trim()) {
      return Response.json(
        { message: "Semua kolom wajib diisi." },
        { status: 400 }
      );
    }

    const roomId = Number(ruanganId);
    const categoryId = Number(kategoriId);

    if (
      !Number.isInteger(roomId) ||
      roomId <= 0 ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0
    ) {
      return Response.json(
        { message: "Ruangan atau kategori tidak valid." },
        { status: 400 }
      );
    }

    if (judul.trim().length > 150 || deskripsi.trim().length > 2000) {
      return Response.json(
        { message: "Judul atau deskripsi terlalu panjang." },
        { status: 400 }
      );
    }

    const prioritasValid = ["Rendah", "Sedang", "Tinggi"];

    if (!prioritasValid.includes(prioritas)) {
      return Response.json(
        { message: "Prioritas kerusakan tidak valid." },
        { status: 400 }
      );
    }

    const result = await sql`
      INSERT INTO pengaduan (
        user_id,
        ruangan_id,
        kategori_id,
        judul,
        deskripsi,
        status,
        prioritas
      )
      VALUES (
        ${session.userId},
        ${roomId},
        ${categoryId},
        ${judul.trim()},
        ${deskripsi.trim()},
        'Baru',
        ${prioritas}
      )
      RETURNING *
    `;

    return Response.json(
      {
        success: true,
        message: "Pengaduan berhasil dikirim!",
        data: result[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Pengaduan error:", error);

    return Response.json(
      { message: "Terjadi kesalahan saat menyimpan pengaduan." },
      { status: 500 }
    );
  }
}
