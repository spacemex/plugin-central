# Plugin Central

A community-driven Minecraft plugin and mod hosting platform.

Plugin Central is currently under active development.

## Planned Features

- Free Minecraft plugins and mods
- Premium plugins with lifetime purchase licenses
- Project publishing and version management
- Secure file uploads and malware scanning
- Community comments, likes, and favorites
- Personal access tokens and public API
- Creator dashboards and payout management
- Moderation and administration tools

## Technology Stack

- Node.js 24
- npm
- TypeScript
- Next.js
- React
- Tailwind CSS
- Catppuccin
- Lucide React
- Playwright
- Docker Compose
- PostgreSQL 17
- Prisma ORM 7

## Getting Started

### Requirements

- Node.js 24
- npm
- Git
- Docker with Docker Compose

### Installation

    git clone https://github.com/spacemex/plugin-central.git
    cd plugin-central
    npm ci

### Local Database

Plugin Central uses PostgreSQL 17 running through Docker Compose.

Copy `.env.example` to `.env` and configure a private database
password before starting the database.

Start PostgreSQL:

    npm run db:up

Check database status:

    npm run db:status

Open the PostgreSQL shell:

    npm run db:shell

View database logs:

    npm run db:logs

Stop PostgreSQL:

    npm run db:stop

The local database is accessible at 127.0.0.1:5433.

Database files are stored in a persistent Docker volume.

Never commit the `.env` file or real credentials.

Do not run `docker compose down -v` unless you intend
to permanently delete the local database.

### Prisma ORM

Generate the Prisma Client after installing dependencies:

    npm run db:generate

Apply existing database migrations:

    npm run db:deploy

Verify database connectivity:

    npm run db:check

Open the graphical database explorer:

    npm run db:studio

### User Architecture

Plugin Central uses a Better Auth-compatible database schema
with separate users, accounts, sessions, and verification
records.

Staff roles:

- USER
- MOD
- ADMIN
- SUPER_ADMIN

VIP is an independent user entitlement rather than a
staff role.

Authorization rules are centralized in:

    src/lib/auth/permissions.ts

Personal access tokens will use hashed credentials,
scoped permissions, expiration, and revocation.

Authentication and authorization enforcement are planned
for Phase 4.

### Unit Testing

Run the application logic and permissions tests:

    npm run test:unit

### Modifying the Database Schema

Edit `prisma/schema.prisma`, then run:

    npm run db:format
    npm run db:validate
    npm run db:migrate -- --name descriptive_migration_name
    npm run db:generate
    npm run db:check

Commit all schema and migration changes.

Do not commit generated Prisma Client files or private
environment variables.

Never reset a database unless you intend to erase its data.

### Development

    npm run dev

Open http://localhost:3000.

### Development UI Showcase

The component showcase is available at:

http://localhost:3000/dev/ui

This page is unavailable in production mode.

## Code Quality

    npm run lint
    npm run typecheck
    npm run build

## Browser Testing

Install the required browser:

    npx playwright install chromium

Build the application and run the tests:

    npm run build
    npm run test:e2e

Open the interactive test runner:

    npm run test:e2e:ui

View the generated test report:

    npm run test:e2e:report

## Development Roadmap

- [x] Phase 1 - Project initialization
- [x] Phase 2 - Website foundation
- [ ] Phase 3 - Database architecture
- [ ] Phase 4 - Authentication and permissions
- [ ] Phase 5 - Project management
- [ ] Phase 6 - File hosting
- [ ] Phase 7 - Community features
- [ ] Phase 8 - Marketplace
- [ ] Phase 9 - Advanced features
- [ ] Phase 10 - Production readiness

## Development Status

The website currently uses demonstration project data.
Authentication, file hosting, payments, and publishing
are not yet implemented.

## Disclaimer

Plugin Central is an independent platform and is not
affiliated with Mojang or Microsoft.
