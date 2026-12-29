# Prismatix

Source export of the Prismatix application from its Zite workspace.

## Structure
- `apps/prismatix/` — Prismatix application source and configuration.
- `packages/components/` — shared UI components used by the app.
- Root configuration and Zite metadata are included where relevant.

## Running
This is a ZiteJS application. Some server functions, authentication, database access, and AI features depend on Zite services and configured integrations. A source export alone does not migrate those hosted services or their credentials. Do not commit secrets; configure required services in the target runtime.
