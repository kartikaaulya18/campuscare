
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return Response.json(
        { message: "Akses ditolak. Silakan login sebagai mahasiswa." },
        { status: 401 }
      );
    }

    const pengaduan = await sql`
      SELECT
        p.id,
        p.judul,
        p.deskripsi,
        p.status,
        p.created_at,
        r.nama_ruangan,
        g.nama_gedung,
        k.nama_kategori
      FROM pengaduan p
      JOIN ruangan r ON p.ruangan_id = r.id
      JOIN gedung g ON r.gedung_id = g.id
      JOIN kategori_kerusakan k ON p.kategori_id = k.id
      WHERE p.user_id = ${session.userId}
      ORDER BY p.created_at DESC
    `;

    return Response.json({
      success: true,
      pengaduan,
    });
  } catch (error) {
    console.error("Riwayat pengaduan error:", error);

    return Response.json(
      { message: "Gagal mengambil riwayat pengaduan." },
      { status: 500 }
    );
  }
}
