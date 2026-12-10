
import { sql } from "../../../../../lib/db";
import { getSession } from "../../../../../lib/auth";

// UPDATE STATUS OLEH ADMIN
export async function PATCH(request, { params }) {
  try {
    const session = await getSession();

    if (!session || session.role !== "admin") {
      return Response.json(
        { message: "Akses ditolak. Khusus admin." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const pengaduanId = Number(id);

    if (!Number.isInteger(pengaduanId) || pengaduanId <= 0) {
      return Response.json(
        { message: "ID pengaduan tidak valid." },
        { status: 400 }
      );
    }

    const { status, keterangan } = await request.json();

    if (!["Diproses", "Selesai"].includes(status)) {
      return Response.json(
        { message: "Status pengaduan tidak valid." },
        { status: 400 }
      );
    }

    if (typeof keterangan !== "string" || !keterangan.trim()) {
      return Response.json(
        { message: "Keterangan penanganan wajib diisi." },
        { status: 400 }
      );
    }

    if (keterangan.trim().length > 1000) {
      return Response.json(
        { message: "Keterangan maksimal 1000 karakter." },
        { status: 400 }
      );
    }

    const result = await sql`
      WITH updated AS (
        UPDATE pengaduan
        SET
          status = ${status},
          updated_at = NOW()
        WHERE id = ${pengaduanId}
          AND (
            (${status} = 'Diproses' AND pengaduan.status = 'Baru')
            OR
            (${status} = 'Selesai' AND pengaduan.status = 'Diproses')
          )
        RETURNING id, user_id, judul, status
      ),
      inserted_history AS (
        INSERT INTO riwayat_pengaduan (
          pengaduan_id,
          admin_id,
          status,
          keterangan
        )
        SELECT
          id,
          ${session.userId},
          status,
          ${keterangan.trim()}
        FROM updated
        RETURNING pengaduan_id, status
      )
      INSERT INTO notifikasi (
        user_id,
        pengaduan_id,
        judul,
        pesan
      )
      SELECT
        updated.user_id,
        updated.id,
        CASE
          WHEN updated.status = 'Diproses'
            THEN 'Pengaduan Sedang Diproses'
          ELSE 'Pengaduan Selesai Ditangani'
        END,
        ${keterangan.trim()}
      FROM updated
      INNER JOIN inserted_history
        ON inserted_history.pengaduan_id = updated.id
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json(
        {
          message:
            "Pengaduan tidak ditemukan atau status tidak sesuai urutan.",
        },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      message: "Status pengaduan berhasil diperbarui.",
      data: result[0],
    });
  } catch (error) {
    console.error("Update pengaduan error:", error);

    return Response.json(
      { message: "Terjadi kesalahan saat memperbarui pengaduan." },
      { status: 500 }
    );
  }
}

// EDIT PENGADUAN OLEH MAHASISWA
export async function PUT(request, { params }) {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return Response.json(
        { message: "Akses ditolak. Khusus mahasiswa." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const pengaduanId = Number(id);

    if (!Number.isInteger(pengaduanId) || pengaduanId <= 0) {
      return Response.json(
        { message: "ID pengaduan tidak valid." },
        { status: 400 }
      );
    }

    const { ruanganId, kategoriId, judul, deskripsi } =
      await request.json();

    const roomId = Number(ruanganId);
    const categoryId = Number(kategoriId);

    if (
      !Number.isInteger(roomId) ||
      roomId <= 0 ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0 ||
      typeof judul !== "string" ||
      !judul.trim() ||
      typeof deskripsi !== "string" ||
      !deskripsi.trim()
    ) {
      return Response.json(
        { message: "Semua kolom wajib diisi dengan benar." },
        { status: 400 }
      );
    }

    if (judul.trim().length > 150 || deskripsi.trim().length > 2000) {
      return Response.json(
        { message: "Judul atau deskripsi terlalu panjang." },
        { status: 400 }
      );
    }

    // CEK STATUS DAN JADWAL PEMELIHARAAN
    const lokasi = await sql`
      SELECT
        r.id,
        r.nama_ruangan,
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
        END AS status_gedung,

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
        END AS status_ruangan

      FROM ruangan r
      JOIN gedung g ON r.gedung_id = g.id
      WHERE r.id = ${roomId}
      LIMIT 1
    `;

    if (lokasi.length === 0) {
      return Response.json(
        { message: "Ruangan tidak ditemukan." },
        { status: 404 }
      );
    }

    const dataLokasi = lokasi[0];

    if (dataLokasi.status_gedung !== "Tersedia") {
      return Response.json(
        {
          message: `${dataLokasi.nama_gedung} sedang ${dataLokasi.status_gedung.toLowerCase()}. Silakan pilih gedung lain.`,
        },
        { status: 400 }
      );
    }

    if (dataLokasi.status_ruangan !== "Tersedia") {
      return Response.json(
        {
          message: `${dataLokasi.nama_ruangan} sedang ${dataLokasi.status_ruangan.toLowerCase()}. Silakan pilih ruangan lain.`,
        },
        { status: 400 }
      );
    }

    // UPDATE PENGADUAN
    const result = await sql`
      UPDATE pengaduan
      SET
        ruangan_id = ${roomId},
        kategori_id = ${categoryId},
        judul = ${judul.trim()},
        deskripsi = ${deskripsi.trim()},
        updated_at = NOW()
      WHERE id = ${pengaduanId}
        AND user_id = ${session.userId}
        AND status = 'Baru'
      RETURNING *
    `;

    if (result.length === 0) {
      return Response.json(
        {
          message:
            "Pengaduan tidak ditemukan atau sudah tidak bisa diedit.",
        },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      message: "Pengaduan berhasil diperbarui.",
      data: result[0],
    });
  } catch (error) {
    console.error("Edit pengaduan error:", error);

    return Response.json(
      { message: "Terjadi kesalahan saat mengedit pengaduan." },
      { status: 500 }
    );
  }
}

// HAPUS PENGADUAN OLEH MAHASISWA
export async function DELETE(request, { params }) {
  try {
    const session = await getSession();

    if (!session || session.role !== "mahasiswa") {
      return Response.json(
        { message: "Akses ditolak. Khusus mahasiswa." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const pengaduanId = Number(id);

    if (!Number.isInteger(pengaduanId) || pengaduanId <= 0) {
      return Response.json(
        { message: "ID pengaduan tidak valid." },
        { status: 400 }
      );
    }

    const result = await sql`
      DELETE FROM pengaduan
      WHERE id = ${pengaduanId}
        AND user_id = ${session.userId}
        AND status = 'Baru'
      RETURNING id
    `;

    if (result.length === 0) {
      return Response.json(
        {
          message:
            "Pengaduan tidak ditemukan atau sudah tidak bisa dihapus.",
        },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      message: "Pengaduan berhasil dihapus.",
    });
  } catch (error) {
    console.error("Hapus pengaduan error:", error);

    return Response.json(
      { message: "Terjadi kesalahan saat menghapus pengaduan." },
      { status: 500 }
    );
  }
}
