
import { sql } from "../../../../lib/db";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { nama, email, password } = await request.json();

    if (!nama || !email || !password) {
      return Response.json(
        { message: "Semua kolom wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return Response.json(
        { message: "Password minimal 8 karakter." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await sql`
      SELECT id FROM users WHERE email = ${normalizedEmail}
    `;

    if (existingUser.length > 0) {
      return Response.json(
        { message: "Email sudah terdaftar." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await sql`
      INSERT INTO users (nama, email, password_hash, role)
      VALUES (
        ${nama.trim()},
        ${normalizedEmail},
        ${passwordHash},
        'mahasiswa'
      )
      RETURNING id, nama, email, role
    `;

    return Response.json(
      {
        success: true,
        message: "Pendaftaran berhasil!",
        user: result[0],
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Register error:", error);

    return Response.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
