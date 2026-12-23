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

### Development Database Seeding

Plugin Central includes optional development data for
testing project discovery and community relationships.

Enable seeding in your private `.env` file:

    SEED_DEMO_DATA=true

Start PostgreSQL and prepare the database:

    npm run db:up
    npm run db:deploy
    npm run db:generate

Insert development data:

    npm run db:seed

The seed can be executed multiple times without creating
duplicate demonstration records or resetting the
configured platform commission.

Development seed data includes:

- Example creator and player identities
- Four public demonstration projects
- One private draft project
- Draft release metadata
- Minecraft and Java compatibility records
- Tags, likes, favorites, and comments

Seed users do not have login credentials.

No real files, financial transactions, licenses,
download events, or payout requests are generated.

Never enable demonstration seeding in production.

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

### User Profiles and Account Settings

Public user profiles are available at:

    /users/[username]

Profiles display:

- Username and display username
- Profile picture
- Join date
- Published projects
- Creator download and like statistics

Authenticated users can manage their accounts at:

    /account/settings

Account settings support:

- Display username capitalization changes
- Supported external profile picture URLs
- Profile picture removal
- Private account information
- Password changes

Permanent usernames cannot be changed.

Profile mutations are validated on the authentication
server, including checks for banned accounts.

Changing a password requires the existing password and
revokes all other active sessions.

Uploaded profile pictures will be implemented with the
file storage infrastructure in Phase 6.

Email changes and account deletion remain disabled.

### Project Architecture

Projects support plugins and mods, multiple releases,
file metadata, Minecraft compatibility, optional Java
compatibility, and external project links.

Prices are stored as integer USD cents.

PostgreSQL constraints enforce:

- Mods must always be free.
- Prices cannot be negative.
- Project slugs must use a valid lowercase format.
- Project summaries cannot exceed 256 characters.
- Download counters cannot be negative.
- Uploaded files must have valid sizes and SHA-256 hashes.
- Ready files must have scan and storage metadata.

Custom SQL constraints are maintained through committed
Prisma migrations.

Actual uploaded files will be stored in object storage.

### Community Architecture

Plugin Central supports reusable user-generated project tags,
comments, likes, favorites, and download tracking.

Database constraints enforce:

- A maximum of 25 unique tags per project.
- One like per user per project.
- One favorite per user per project.
- Non-empty comments with a maximum of 2,000 characters.
- Positive download point awards.
- One point award per recorded download.

Download events preserve the creator and advertising
configuration at the time of download.

Download point eligibility, advertising verification,
anti-abuse protection, and reward processing will be
implemented in later development phases.

Community and project database constraints are verified
through:

    npm run test:integration

### Marketplace Architecture

Plugin Central supports premium plugin purchases,
lifetime project licenses, and creator payout records.

The platform commission is configurable through
PlatformSettings, with an initial rate of 15%.

Commission rates are stored in integer basis points.
Each purchase preserves its original commission rate
and monetary allocation.

Mods must always remain free.

Guest and registered user downloads are eligible for
creator download points when advertising is enabled
and all eligibility checks pass.

Payout destinations are private. Public project pages
may expose payout dates and non-sensitive status data.

Payment processing, license activation, financial
reconciliation, payout execution, and administrative
settings management will be implemented in later phases.

### Authentication Architecture

Plugin Central uses Better Auth with Prisma and PostgreSQL.

Authentication supports email/password credentials and
case-insensitive usernames.

Required environment variables:

    BETTER_AUTH_URL=http://localhost:3000
    BETTER_AUTH_SECRET=<private generated secret>

Generate a secret using:

    node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

The authentication API is mounted at:

    /api/auth/[...all]

The authentication engine uses the existing users,
accounts, sessions, and verifications tables.

Check schema compatibility with:

    npx auth@1.7 check schema --config ./scripts/auth-config.ts

Staff roles, VIP entitlements, and moderation permissions
are managed separately by Plugin Central.

Public registration remains disabled until registration
validation is implemented.

Never commit authentication secrets to GitHub.

### Account Registration

Development account registration is available at:

    /sign-up

Enable registration in the private environment file:

    AUTH_REGISTRATION_ENABLED=true

Registration is currently restricted to local authentication
origins and the CI test environment.

Usernames contain 3–30 letters, numbers, or underscores.
Passwords contain 12–128 characters.

Registration is validated on both the client and server.
New users receive the USER role and no VIP privileges.

Passwords are hashed through Better Auth.

New accounts require email verification before signing in.
Email verification delivery and the sign-in interface
remain under development.

### Account Authentication

Users can sign in at:

    /sign-in

Authentication supports email addresses and
case-insensitive usernames.

The application supports:

- Password-based authentication
- Remember me
- Authenticated navigation
- Account dropdown
- Sign-out and current session invalidation
- Email verification enforcement
- Banned account session restrictions

Sessions are managed through Better Auth and stored
in PostgreSQL.

Automated authentication tests create temporary local
test accounts and remove them afterward.

Email verification delivery, password recovery,
multi-device session management, and user profiles
remain under development.

### Session Management

Authenticated users can manage their sessions at:

    /account/security

The security page provides:

- Active session listings
- Browser and operating system information
- Current session identification
- Individual session revocation
- Revocation of all other sessions

Sessions are stored in PostgreSQL and managed through
Better Auth.

Protected application operations validate the authenticated
session and retrieve current account permissions directly
from the database.

Expired, revoked, banned, and unverified accounts cannot
access protected application pages.

Session management operations validate ownership on
the server. Other devices' session tokens are not passed
into the security page.

Authentication tests use reusable temporary account
fixtures located in tests/fixtures/auth.ts.

### Email Verification and Password Recovery

Plugin Central uses Nodemailer for transactional
email delivery through SMTP.

Mailpit captures development emails locally.

Start the development infrastructure:

    npm run db:up

The Mailpit inbox is available at:

    http://localhost:8025

Authentication routes:

- /sign-up
- /sign-in
- /verify-email
- /forgot-password
- /reset-password
- /account/security

Verification links expire after one hour.

Password reset links expire after 30 minutes.
Successful password recovery invalidates all existing
sessions belonging to the account.

Run all browser and email authentication tests with:

    npm run test:e2e:all

The development Mailpit instance must never be exposed
publicly.

Production SMTP credentials belong in private
environment variables.

### Database Integration Testing

Start PostgreSQL and apply all migrations before running:

    npm run test:integration

Integration tests use temporary records within a
transaction and roll back their changes afterward.

Never run integration tests against production.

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

### Database-Powered Discovery

The homepage, Discover, Plugins, and Mods pages query
PostgreSQL through Prisma.

Public queries are restricted to published projects.

Discovery supports:

- Case-insensitive keyword searching
- Project name, creator, summary, slug, and tag matching
- Plugin and mod filtering
- Sorting by downloads, publication date, likes, and name
- Pagination with 12 projects per page
- Actual database statistics

Start the development infrastructure before running
the application:

    npm run db:up
    npm run db:deploy
    npm run db:generate
    npm run dev

Optional development data can be inserted with:

    npm run db:seed

The database must be seeded with the expected fixtures
before running browser tests.

Hardcoded demonstration projects are retained only
for the development UI showcase.

Authentication, publishing, actual file hosting,
payment processing, and production security enforcement
remain under development.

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
- [X] Phase 3 - Database architecture
- [ ] Phase 4 - Authentication and permissions
- [ ] Phase 5 - Project management
- [ ] Phase 6 - File hosting
- [ ] Phase 7 - Community features
- [ ] Phase 8 - Marketplace
- [ ] Phase 9 - Advanced features
- [ ] Phase 10 - Production readiness

## Development Status

The website uses PostgreSQL for public project discovery.
Optional development seed records are available for
testing.

Authentication, file hosting, payments, and publishing
are not yet implemented.

## Disclaimer

Plugin Central is an independent platform and is not
affiliated with Mojang or Microsoft.
