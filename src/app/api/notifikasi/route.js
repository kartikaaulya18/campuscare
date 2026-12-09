
import { sql } from "../../../../lib/db";
import { getSession } from "../../../../lib/auth";

// AMBIL NOTIFIKASI MAHASISWA
export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return Response.json(
        { message: "Akses ditolak. Khusus mahasiswa." },
        { status: 401 }
      );
    }

    const notifikasi = await sql`
      SELECT
        n.id,
        n.pengaduan_id,
        n.judul,
        n.pesan,
        n.dibaca,
        n.created_at,
        p.judul AS judul_pengaduan,
        p.status AS status_pengaduan
      FROM notifikasi n
      JOIN pengaduan p
        ON p.id = n.pengaduan_id
      WHERE n.user_id = ${session.userId}
      ORDER BY n.created_at DESC
    `;

    const belumDibaca = notifikasi.filter(
      (item) => !item.dibaca
    ).length;

    return Response.json({
      success: true,
      data: notifikasi,
      belumDibaca,
    });
  } catch (error) {
    console.error("Ambil notifikasi error:", error);

    return Response.json(
      { message: "Gagal mengambil notifikasi." },
      { status: 500 }
    );
  }
}
