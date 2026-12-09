
import { sql } from "../../../../lib/db";

export async function GET() {
  try {
    const result = await sql`SELECT NOW() AS waktu_database`;

    return Response.json({
      success: true,
      message: "Koneksi Neon berhasil!",
      data: result,
    });
  } catch (error) {
    console.error("Database error:", error);

    return Response.json(
      {
        success: false,
        message: "Koneksi database gagal",
      },
      { status: 500 }
    );
  }
}
