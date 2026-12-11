import fs from 'node:fs/promises';

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml' };
const PLACEHOLDER = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><rect width="400" height="240" fill="#dfe6f0"/><text x="200" y="125" text-anchor="middle" font-family="sans-serif" fill="#02205a">No photo</text></svg>';

export async function GET(_req, { params }) {
  const { file } = await params;
  const type = TYPES[file.split('.').pop()];
  const data = type && /^[\w-]+\.\w+$/.test(file) ? await fs.readFile(`storage/photos/${file}`).catch(() => null) : null;
  return new Response(data ?? PLACEHOLDER, { headers: { 'Content-Type': data ? type : 'image/svg+xml', 'X-Content-Type-Options': 'nosniff' } });
}
