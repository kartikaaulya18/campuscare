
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

        CASE
          WHEN EXISTS (
            SELECT 1
            FROM pemeliharaan p
            WHERE p.gedung_id = g.id
              AND p.ruangan_id = r.id
              AND p.status != 'Selesai'
              AND CURRENT_DATE BETWEEN p.tanggal_mulai AND p.tanggal_selesai
          )
          THEN 'Sedang Pemeliharaan'
          ELSE r.status_ketersediaan
        END AS status_ruangan,

        g.id AS gedung_id,
        g.nama_gedung,

        CASE
          WHEN EXISTS (
            SELECT 1
            FROM pemeliharaan p
            WHERE p.gedung_id = g.id
              AND p.ruangan_id IS NULL
              AND p.status != 'Selesai'
              AND CURRENT_DATE BETWEEN p.tanggal_mulai AND p.tanggal_selesai
          )
          THEN 'Sedang Pemeliharaan'
          ELSE g.status_ketersediaan
        END AS status_gedung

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
