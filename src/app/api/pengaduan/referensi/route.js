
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

    const ruangan = await sql`
      SELECT
        r.id,
        r.nama_ruangan,
        g.nama_gedung
      FROM ruangan r
      JOIN gedung g ON r.gedung_id = g.id
      ORDER BY g.nama_gedung, r.nama_ruangan
    `;

    const kategori = await sql`
      SELECT id, nama_kategori
      FROM kategori_kerusakan
      ORDER BY nama_kategori
    `;

    return Response.json({
      success: true,
      ruangan,
      kategori,
    });
  } catch (error) {
    console.error("Referensi error:", error);

    return Response.json(
      { message: "Gagal mengambil data referensi." },
      { status: 500 }
    );
  }
}
