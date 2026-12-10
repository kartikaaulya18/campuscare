
import { NextResponse } from "next/server";
import { getSession } from "../../../../../lib/auth";
import { sql } from "../../../../../lib/db";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    if (session.role !== "mahasiswa") {
      return NextResponse.json(
        { success: false, message: "Akses hanya untuk mahasiswa." },
        { status: 403 }
      );
    }

    const pengumuman = await sql`
      SELECT
        id,
        judul,
        isi,
        kategori,
        sumber,
        created_at,
        updated_at
      FROM pengumuman
      ORDER BY created_at DESC
    `;

    return NextResponse.json({
      success: true,
      data: pengumuman,
    });
  } catch (error) {
    console.error("Gagal mengambil pengumuman:", error);

    return NextResponse.json(
      { success: false, message: "Gagal mengambil data pengumuman." },
      { status: 500 }
    );
  }
}
