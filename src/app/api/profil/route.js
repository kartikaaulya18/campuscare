
import { getSession } from "../../../../lib/auth";
import { sql } from "../../../../lib/db";
import bcrypt from "bcryptjs";

// GET: Mengambil data profil
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return Response.json(
        { message: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const users = await sql`
      SELECT id, nama, email, role, created_at
      FROM users
      WHERE id = ${session.userId}
      LIMIT 1
    `;

    if (users.length === 0) {
      return Response.json(
        { message: "Data pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({ user: users[0] });
  } catch (error) {
    console.error("GET PROFIL ERROR:", error);

    return Response.json(
      { message: "Terjadi kesalahan saat mengambil profil." },
      { status: 500 }
    );
  }
}

// PUT: Memperbarui profil mahasiswa
export async function PUT(request) {
  try {
    const session = await getSession();

    if (!session) {
      return Response.json(
        { message: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    // Admin tidak boleh mengubah profil melalui API ini
    if (session.role !== "mahasiswa") {
      return Response.json(
        { message: "Admin tidak dapat mengubah profil." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const nama = String(body.nama ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const passwordLama = String(body.passwordLama ?? "");
    const passwordBaru = String(body.passwordBaru ?? "");

    if (!nama || !email) {
      return Response.json(
        { message: "Nama dan email wajib diisi." },
        { status: 400 }
      );
    }

    // Ambil data pengguna saat ini
    const users = await sql`
      SELECT id, password_hash
      FROM users
      WHERE id = ${session.userId}
      LIMIT 1
    `;

    if (users.length === 0) {
      return Response.json(
        { message: "Data pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    const user = users[0];

    // Periksa apakah email sudah digunakan pengguna lain
    const emailExists = await sql`
      SELECT id
      FROM users
      WHERE LOWER(email) = ${email}
      AND id != ${session.userId}
      LIMIT 1
    `;

    if (emailExists.length > 0) {
      return Response.json(
        { message: "Email sudah digunakan akun lain." },
        { status: 400 }
      );
    }

    // Password hanya diganti jika pengguna mengisi salah satunya
    let passwordHash = user.password_hash;

    const inginGantiPassword =
      passwordLama.trim() !== "" || passwordBaru.trim() !== "";

    if (inginGantiPassword) {
      if (!passwordLama || !passwordBaru) {
        return Response.json(
          {
            message:
              "Isi password lama dan password baru jika ingin mengganti password.",
          },
          { status: 400 }
        );
      }

      if (passwordBaru.length < 8) {
        return Response.json(
          { message: "Password baru minimal 8 karakter." },
          { status: 400 }
        );
      }

      const passwordMatch = await bcrypt.compare(
        passwordLama,
        passwordHash
      );

      if (!passwordMatch) {
        return Response.json(
          { message: "Password lama tidak sesuai." },
          { status: 400 }
        );
      }

      passwordHash = await bcrypt.hash(passwordBaru, 12);
    }

    // Simpan perubahan profil
    const updatedUsers = await sql`
      UPDATE users
      SET
        nama = ${nama},
        email = ${email},
        password_hash = ${passwordHash}
      WHERE id = ${session.userId}
      RETURNING id, nama, email, role, created_at
    `;

    return Response.json({
      message: "Profil berhasil diperbarui!",
      user: updatedUsers[0],
    });
  } catch (error) {
    console.error("PUT PROFIL ERROR:", error);

    return Response.json(
      { message: "Terjadi kesalahan saat memperbarui profil." },
      { status: 500 }
    );
  }
}
