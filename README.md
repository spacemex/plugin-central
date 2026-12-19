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

## Getting Started

### Requirements

- Node.js 24
- npm
- Git

### Installation

    git clone https://github.com/spacemex/plugin-central.git
    cd plugin-central
    npm ci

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
