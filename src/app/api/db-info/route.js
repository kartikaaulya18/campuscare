
import { sql } from "../../../../lib/db";

export async function GET() {
  const result = await sql`
    SELECT
      current_database() AS database,
      current_schema() AS schema,
      (SELECT COUNT(*) FROM pengaduan) AS jumlah_pengaduan
  `;

  return Response.json(result[0]);
}
