import mysql from 'mysql2/promise';

const pool = globalThis.rentsurePool ??= mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}
export const one = async (sql, params) => (await query(sql, params))[0] ?? null;
