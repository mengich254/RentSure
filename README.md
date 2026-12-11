# RentSure

Verified rental listings, landlord verification and controlled contact release (BSc IT project, Jesse Okal, 25/09844).

## Run
    ./start.sh            # then open http://localhost:3000
    npm run db:reset      # restore the demo data
    npm run db:backup     # dump the database to backups/

## Demo accounts (password: Demo@2026)
| Role | Email |
|---|---|
| Administrator | admin@rentsure.test |
| Landlord (verified) | landlord@rentsure.test |
| Agent (verified) | agent@rentsure.test |
| Landlord awaiting approval | pending@rentsure.test |
| Tenant | tenant@rentsure.test |
| Tenant with one contact release | tenant2@rentsure.test |

## Layout
- `seed-images/` your own home-1..6 and hero pictures (jpg, png or webp); run db:reset after adding
- `db/schema.sql` database tables
- `app/actions.js` every write operation and its permission check
- `lib/auth.js` sessions and roles
- `lib/listings.js` the rule for which listings are public

## Set up on a new computer
Needs Node.js 20 or newer and XAMPP (MySQL/MariaDB running).

    git clone https://github.com/mengich254/RentSure.git
    cd RentSure
    npm install
    npm run db:reset      # creates the database with demo data and photos
    npm run build
    npm start             # http://localhost:3000

Database settings are in `.env.local` (user `root`, no password, XAMPP default).
`db/rentsure.sql` is a ready-made dump for importing through phpMyAdmin instead;
`db:reset` is the better route because it also creates the photos and sample documents.
`start.sh` assumes XAMPP is installed in /opt/lampp.
