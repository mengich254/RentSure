import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
const dump = fs.existsSync('/opt/lampp/bin/mysqldump') ? '/opt/lampp/bin/mysqldump' : 'mysqldump';
fs.mkdirSync('backups', { recursive: true });
const file = `backups/rentsure-${new Date().toISOString().replace(/[:.]/g, '-')}.sql`;
execFileSync(dump, [`--host=${DB_HOST}`, `--port=${DB_PORT}`, `--user=${DB_USER}`, `--result-file=${file}`, DB_NAME],
  { env: { ...process.env, MYSQL_PWD: DB_PASSWORD } });
console.log(`Backup written to ${file}`);
