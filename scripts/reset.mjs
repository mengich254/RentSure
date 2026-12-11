// Rebuilds the database with fictional demo data.
import fs from 'node:fs';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
const db = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD, multipleStatements: true });
await db.query(`DROP DATABASE IF EXISTS \`${DB_NAME}\`; CREATE DATABASE \`${DB_NAME}\` CHARACTER SET utf8mb4; USE \`${DB_NAME}\`;`);
await db.query(fs.readFileSync('db/schema.sql', 'utf8'));

for (const dir of ['storage/docs', 'storage/photos']) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

// Your own pictures (home-1.jpg ... home-6.jpg, hero.jpg) in seed-images/ replace the drawn ones.
const SEED = process.env.SEED_DIR || 'seed-images';
const use = (name) => {
  const ext = ['jpg', 'jpeg', 'png', 'webp'].find((e) => fs.existsSync(`${SEED}/${name}.${e}`));
  if (!ext) return null;
  const file = `${name}.${ext.replace('jpeg', 'jpg')}`;
  fs.copyFileSync(`${SEED}/${name}.${ext}`, `storage/photos/${file}`);
  return file;
};
use('hero');

const hash = bcrypt.hashSync('Demo@2026', 10);
const user = async (name, email, phone, role) =>
  (await db.execute('INSERT INTO users (name,email,phone,password_hash,role) VALUES (?,?,?,?,?)', [name, email, phone, hash, role]))[0].insertId;

const admin = await user('System Administrator', 'admin@rentsure.test', '0700000000', 'admin');
const mary = await user('Mary Achieng', 'landlord@rentsure.test', '0700000101', 'landlord');
const kevin = await user('Kevin Otieno Properties', 'agent@rentsure.test', '0700000102', 'agent');
const peter = await user('Peter Ouma', 'pending@rentsure.test', '0700000103', 'landlord');
const brian = await user('Brian Omondi', 'tenant@rentsure.test', '0700000201', 'tenant');
const faith = await user('Faith Adhiambo', 'tenant2@rentsure.test', '0700000202', 'tenant');

const sampleDoc = (file, heading, name) => fs.writeFileSync(`storage/docs/${file}`,
  `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="380"><rect width="600" height="380" fill="#f4f4f0" stroke="#02205a" stroke-width="6"/><text x="300" y="90" font-size="30" text-anchor="middle" fill="#02205a" font-family="sans-serif">${heading}</text><text x="300" y="170" font-size="24" text-anchor="middle" font-family="sans-serif">${name}</text><text x="300" y="290" font-size="54" text-anchor="middle" fill="#c0392b" font-family="sans-serif">SAMPLE ONLY</text></svg>`);

async function verification(userId, name, status) {
  sampleDoc(`id-${userId}.svg`, 'Identification document', name);
  sampleDoc(`auth-${userId}.svg`, 'Proof of ownership / authority', name);
  await db.execute('INSERT INTO verifications (user_id,id_file,authority_file,status,reviewed_by,reviewed_at) VALUES (?,?,?,?,?,?)',
    [userId, `id-${userId}.svg`, `auth-${userId}.svg`, status, status === 'approved' ? admin : null, status === 'approved' ? new Date() : null]);
}
await verification(mary, 'Mary Achieng', 'approved');
await verification(kevin, 'Kevin Otieno Properties', 'approved');
await verification(peter, 'Peter Ouma', 'pending');

const homes = [
  [mary, 'Two-bedroom apartment in Milimani', 'Milimani', 18000, 2, 'Water, Parking, Security', '#02205a'],
  [mary, 'Bedsitter near Tom Mboya estate', 'Tom Mboya', 6500, 0, 'Water, Prepaid electricity', '#0b6e99'],
  [mary, 'One-bedroom house in Mamboleo', 'Mamboleo', 9000, 1, 'Water, Compound', '#3d6b35'],
  [kevin, 'Three-bedroom maisonette in Riat Hills', 'Riat Hills', 35000, 3, 'Parking, Security, Balcony, Water', '#7a3e1d'],
  [kevin, 'Single room in Nyalenda', 'Nyalenda', 3500, 0, 'Shared water', '#5a4b81'],
  [kevin, 'Two-bedroom flat in Lolwe', 'Lolwe', 14000, 2, 'Water, Wi-Fi, Security', '#1f5f5b'],
];
// A night-time building: wings of different heights, lit windows, ground grid.
const drawing = (n, tint) => {
  const wings = [
    [[70, 90, 90], [165, 55, 110], [280, 110, 60]], [[130, 105, 140]], [[75, 130, 150], [230, 150, 100]],
    [[60, 100, 100], [165, 70, 100], [270, 100, 75]], [[40, 140, 320]], [[85, 75, 100], [190, 100, 130]],
  ][n - 1];
  const blocks = wings.map(([x, y, w], k) => {
    let windows = '';
    for (let r = 0; r < Math.floor((196 - y) / 28); r++) for (let c = 0; c < Math.floor((w - 10) / 26); c++) {
      const lit = (r * 3 + c * 5 + n + k) % 4 !== 0;
      windows += `<rect x="${x + 10 + c * 26}" y="${y + 12 + r * 28}" width="14" height="16" rx="2" fill="${lit ? '#ffd166' : '#1b2c55'}"/>`;
    }
    return `<rect x="${x}" y="${y}" width="${w}" height="${200 - y}" rx="4" fill="url(#wall)" stroke="#7fa6ff" stroke-opacity=".35"/><rect x="${x}" y="${y}" width="${w}" height="3" fill="#8fd3ff"/>${windows}`;
  }).join('');
  const grid = [210, 222, 236].map((y) => `<path d="M0 ${y}H400"/>`).join('') + [-3, -2, -1, 0, 1, 2, 3].map((k) => `<path d="M${200 + k * 34} 200L${200 + k * 90} 240"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050b1f"/><stop offset="1" stop-color="${tint}"/></linearGradient><linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3f75"/><stop offset="1" stop-color="#101c3d"/></linearGradient></defs><rect width="400" height="240" fill="url(#sky)"/><circle cx="${340 - n * 12}" cy="38" r="14" fill="#e8f0ff" opacity=".85"/><g fill="#fff" opacity=".6"><circle cx="30" cy="30" r="1.2"/><circle cx="90" cy="18" r="1"/><circle cx="150" cy="38" r="1.3"/><circle cx="238" cy="22" r="1"/><circle cx="385" cy="70" r="1.1"/></g>${blocks}<rect y="200" width="400" height="40" fill="#060d22"/><g stroke="#5b8cff" stroke-opacity=".3" fill="none">${grid}</g></svg>`;
};
const about = [
  'A bright second-floor apartment in a quiet, leafy part of Milimani, ten minutes from the town centre. The sitting room opens to a balcony, the kitchen has fitted cabinets and both bedrooms take a double bed.\n\nThe compound is walled with a manned gate and parking for each house. Water is available daily, with a storage tank for dry days. It suits a couple, a small family or two colleagues sharing.',
  'A self-contained bedsitter with its own bathroom and a small cooking corner, in a lively estate close to shops and matatu stages. The room gets good morning light and has a tiled floor and a built-in shelf.\n\nElectricity is on a prepaid meter, so you pay only for what you use. Ideal for a student or someone starting a first job in town.',
  'A one-bedroom bungalow with its own fenced compound in Mamboleo. There is space to dry clothes, keep a small garden and let children play in sight of the door.\n\nThe house has a separate kitchen, an indoor bathroom and a water tank. The road is reached on foot in a few minutes.',
  'A three-bedroom maisonette on the slopes of Riat Hills, with views towards Lake Victoria. The living area is downstairs, the bedrooms upstairs, and the main bedroom has its own balcony.\n\nThere is covered parking, perimeter security and a steady water supply. It suits a family that wants space and quiet outside the busy centre.',
  'An affordable single room in a tidy row of rooms in Nyalenda, with a lockable door, a window and electricity. A shared water point and washing area serve the compound.\n\nShops, a market and public transport are close by. Good for anyone keeping monthly costs low.',
  'A modern two-bedroom flat in a low-rise block in Lolwe. The open sitting and dining area leads to a fitted kitchen, and large windows keep the rooms cool and bright.\n\nThe building has a security gate, Wi-Fi ready cabling and a reliable water supply. Close to schools and the main road.',
];
let i = 0;
for (const [owner, title, location, price, beds, features, colour] of homes) {
  const name = `home-${++i}`;
  const mine = use(name);
  const photo = mine ?? `${name}.svg`;
  if (!mine) fs.writeFileSync(`storage/photos/${photo}`, drawing(i, colour));
  await db.execute('INSERT INTO properties (owner_id,title,location,price,bedrooms,features,description,photo) VALUES (?,?,?,?,?,?,?,?)',
    [owner, title, location, price, beds, features, about[i - 1], photo]);
}
await db.execute('INSERT INTO contact_releases (tenant_id,property_id) VALUES (?,?)', [faith, 1]);
await db.execute('INSERT INTO ratings (rater_id,ratee_id,stars,comment) VALUES (?,?,?,?)', [faith, mary, 5, 'The house matched the listing.']);
for (const [tenant, home, advertiser, stars, comment] of [
  [faith, 4, kevin, 4, 'The agent showed me exactly the house in the pictures and explained the costs before I travelled.'],
  [brian, 2, mary, 5, 'I got the number, called, and viewed the same day. No viewing fee was asked.'],
]) {
  await db.execute('INSERT INTO contact_releases (tenant_id,property_id) VALUES (?,?)', [tenant, home]);
  await db.execute('INSERT INTO ratings (rater_id,ratee_id,stars,comment) VALUES (?,?,?,?)', [tenant, advertiser, stars, comment]);
}
await db.end();
console.log('Database reset with demo data. Password for every account: Demo@2026');
