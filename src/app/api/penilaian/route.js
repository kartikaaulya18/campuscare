
import { NextResponse } from "next/server";
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";

// Mengambil daftar pengaduan selesai milik mahasiswa
export async function GET() {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return NextResponse.json(
        { message: "Akses ditolak." },
        { status: 401 }
      );
    }

    const data = await sql`
      SELECT
        p.id,
        p.judul,
        p.status,
        p.created_at,
        r.nama_ruangan,
        g.nama_gedung,
        k.nama_kategori,
        pn.rating,
        pn.komentar,
        pn.created_at AS tanggal_penilaian
      FROM pengaduan p
      JOIN ruangan r ON p.ruangan_id = r.id
      JOIN gedung g ON r.gedung_id = g.id
      JOIN kategori_kerusakan k ON p.kategori_id = k.id
      LEFT JOIN penilaian pn
        ON pn.pengaduan_id = p.id
        AND pn.user_id = ${session.userId}
      WHERE p.user_id = ${session.userId}
        AND p.status = 'Selesai'
      ORDER BY p.updated_at DESC
    `;

    return NextResponse.json({ data });
  } catch (error) {
    console.error("GET PENILAIAN ERROR:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data penilaian." },
      { status: 500 }
    );
  }
}

// Menyimpan penilaian mahasiswa
export async function POST(request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return NextResponse.json(
        { message: "Akses ditolak." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const pengaduanId = Number(body.pengaduan_id);
    const rating = Number(body.rating);
    const komentar =
      typeof body.komentar === "string"
        ? body.komentar.trim()
        : "";

    if (!Number.isInteger(pengaduanId) || pengaduanId <= 0) {
      return NextResponse.json(
        { message: "Pengaduan tidak valid." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "Rating harus antara 1 sampai 5." },
        { status: 400 }
      );
    }

    if (komentar.length > 1000) {
      return NextResponse.json(
        { message: "Komentar maksimal 1000 karakter." },
        { status: 400 }
      );
    }

    const pengaduan = await sql`
      SELECT id
      FROM pengaduan
      WHERE id = ${pengaduanId}
        AND user_id = ${session.userId}
        AND status = 'Selesai'
      LIMIT 1
    `;

    if (pengaduan.length === 0) {
      return NextResponse.json(
        { message: "Pengaduan tidak ditemukan atau belum selesai." },
        { status: 404 }
      );
    }

    const hasil = await sql`
      INSERT INTO penilaian (
        pengaduan_id,
        user_id,
        rating,
        komentar
      )
      VALUES (
        ${pengaduanId},
        ${session.userId},
        ${rating},
        ${komentar || null}
      )
      ON CONFLICT (pengaduan_id) DO NOTHING
      RETURNING id
    `;

    if (hasil.length === 0) {
      return NextResponse.json(
        { message: "Pengaduan ini sudah pernah dinilai." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Penilaian berhasil dikirim." },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST PENILAIAN ERROR:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat menyimpan penilaian." },
      { status: 500 }
    );
  }
}
