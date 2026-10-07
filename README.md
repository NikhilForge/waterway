# Waterway

Waterway is a full-stack logistics planning application for managing smart waterway operations, routing, fleet coordination, and operational workflows. The app combines a React front end with an Express + tRPC server to provide a responsive dashboard for planning and monitoring logistics tasks.

## Features

- Dashboard-driven logistics workflow management
- Responsive web UI built with React and Vite
- API layer powered by Express and tRPC
- Secure server-side runtime configuration for platform variables
- Testing with Vitest and TypeScript checks
- Production build output for deployment
- AI Agent and Chatbot

## Tech Stack

- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express, tRPC
- Data and auth integrations: Supabase, AWS S3, MySQL
- LLM Gemini Model
- Validation: Zod
- Testing: Vitest
- Build tooling: TypeScript, esbuild

## Prerequisites

- Node.js 22+
- pnpm 10+
- Access to required environment variables for platform integration

## Getting Started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a local environment file if needed and configure the required variables:

   ```bash
   MANUS_PROJECT_ID=
   MANUS_OAUTH_PORTAL_URL=
   MANUS_API_URL=
   MANUS_API_BROWSER_KEY=
   ```

3. Start the development server:

   ```bash
   pnpm dev
   ```

   The app serves on the default port defined by `PORT` (or `3000` if unset).

4. Build for production:

   ```bash
   pnpm build
   ```

5. Start the built app:

   ```bash
   pnpm start
   ```

## Available Scripts

```bash
pnpm dev          # start the development server with file watching
pnpm build        # build the client and server bundles
pnpm start        # run the production build
pnpm check        # run TypeScript checks
pnpm test         # run the Vitest test suite
pnpm format       # format the project with Prettier
pnpm dev:static   # run the Vite frontend in static mode
pnpm build:static # build the frontend assets only
```

## Project Structure

```text
.
├── client/              # frontend application
├── server/              # backend and API implementation
├── shared/              # shared types/utilities
├── dist/                # production build output
├── package.json         # project scripts and dependencies
├── vite.config.ts       # Vite configuration
├── vitest.config.ts     # test configuration
├── Dockerfile           # container build configuration
├── tsconfig.json        # TypeScript configuration
├── pnpm-lock.yaml       # lockfile
├── README.md            # project documentation
└── TODO.md              # project notes/tasks
```

## Environment and Runtime Notes

- Public browser configuration is intentionally limited to a small set of runtime values via `server/_core/publicConfig.ts`.
- Server-side secrets and private configuration should remain off the client and outside public serialization.
- The project can be deployed in a containerized environment using the provided `Dockerfile`.

## License

This project is licensed under the MIT License.

SCreenShot

<img width="1600" height="900" alt="WhatsApp Image 2026-10-07 at 4 56 19 PM" src="https://github.com/user-attachments/assets/77fd5abd-45c2-482b-997b-2b1fbe5a6495" />
<img width="1600" height="900" alt="WhatsApp Image 2026-10-07 at 4 56 25 PM" src="https://github.com/user-attachments/assets/89a928ba-c612-4fbd-9d3a-866935b5abe9" />
<img width="1600" height="900" alt="WhatsApp Image 2026-10-07 at 4 56 32 PM" src="https://github.com/user-attachments/assets/efe25834-0d2f-4aff-8718-e9268f5e4fee" />
<img width="1600" height="900" alt="WhatsApp Image 2026-10-07 at 4 56 47 PM" src="https://github.com/user-attachments/assets/f6538430-dd3a-4fa0-a081-7783e0528cd8" />
<img width="1600" height="900" alt="WhatsApp Image 2026-10-07 at 4 56 53 PM" src="https://github.com/user-attachments/assets/eb112288-5227-4507-86fd-3858b4b152dd" />


