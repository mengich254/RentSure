#!/bin/sh
# Starts RentSure on http://localhost:3000
cd "$(dirname "$0")" || exit 1
if ! /opt/lampp/bin/mysqladmin --protocol=tcp -uroot ping >/dev/null 2>&1; then
  echo "Starting XAMPP MySQL..."; sudo /opt/lampp/lampp startmysql || exit 1
fi
[ -f .next/BUILD_ID ] || npm run build || exit 1
echo "Open http://localhost:3000  (Ctrl+C to stop)"
exec npm start
