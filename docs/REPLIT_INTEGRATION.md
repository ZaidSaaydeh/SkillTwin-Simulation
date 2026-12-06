# Replit integration for the final release

This guide accompanies the final release prepared from `0195e6f5e470cd0ce3f1a078b7a5d4bdf29eef04`. It covers setup and acceptance in a future Replit workspace. The shared Replit application has not been inspected or deployed during this release.

## Obtain and build the simulator

For a separate integration workspace, clone the simulation repository and use its `main` branch. Existing team work should be integrated through the team's reviewed branch workflow.

```bash
git clone https://github.com/ZaidSaaydeh/SkillTwin-Simulation.git
cd SkillTwin-Simulation
git switch main
git log -1 --format='%H'
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm build
pnpm test
```

Use Node 24+ for built-in `node:sqlite` and pnpm 11+. The production command is `pnpm start`, which serves both `dist/` and `/api/sim/`. The frontend includes the teacher dashboard, local fonts, brand assets, images and eight missions. Build from the repository root so Vite copies `public/` assets into `dist/`.

## Connect the existing assessment engine

The simulation repository contains an HTTP adapter and the reviewed compatibility patch. Obtain Maria's existing engine through the team's authorized checkout and retain its configuration, corpus and model setup separately.

For the inspected Linux engine layout, its startup is `bash engine/rag/start.sh` from the parent directory containing `engine`. Adapt that path to the actual team checkout. Start one engine process on loopback port 8000 using the team's existing supervisor. Its startup manages its Python environment and Linux library configuration.

```bash
curl --fail http://127.0.0.1:8000/health
```

Check model readiness before submitting assessments. The local tests used the multilingual embedding index and NLI model. Confirm the shared engine's configured models and resource requirements. The no-claim compatibility change is documented in [the team handoff](TEAM_HANDOFF.md) and `docs/engine-empty-claims.patch`. Its target path is `rag/skilltwin_rag/nli.py`, relative to the engine repository root. Coordinate that change with the engine owner if it is still absent.

Set engine credentials in the engine process's Replit Secrets. A configured Gemini key enables testing that generation path. Without a key, the locally tested engine returns its reviewed templates. Keep assessment and feedback requests server-to-server.

## Configure the simulator

| Setting | Integration value |
| --- | --- |
| ENGINE_URL | `http://127.0.0.1:8000` when both processes share the workspace |
| ENGINE_TIMEOUT_MS | `180000` by default |
| SIM_HOST | `0.0.0.0` for the Replit preview listener |
| SIM_PORT | `3000` in the example below, or the internal port selected by the shared app |
| SIM_DB | A writable SQLite path. `.local/replit-preview.sqlite` is suitable for fictional workspace testing. |
| COOKIE_SECURE | `1` when accessed through the HTTPS Replit URL |

```bash
ENGINE_URL=http://127.0.0.1:8000 \
SIM_HOST=0.0.0.0 SIM_PORT=3000 \
SIM_DB=.local/replit-preview.sqlite COOKIE_SECURE=1 \
pnpm start
```

Use the HTTPS Preview URL with secure cookies. Select the simulator's internal port in Preview. The following optional configuration illustrates the port mapping for an independently imported workspace. Merge an equivalent mapping into the shared project's existing configuration when integrating. Replit documents the relationship between local and external ports. [Replit port configuration](https://docs.replit.com/features/project-setup/ports)

```toml
[[ports]]
localPort = 3000
externalPort = 80
```

Keep the engine on loopback without a public external mapping. Expose the simulator HTTP listener and preserve same-origin API calls. If mounting inside the shared Node application, retain its supervisor and route `/api/sim/` to this handler. Review the shared router before adopting its root static-file handler.

## Persistence and future publishing

The current storage adapter uses SQLite directly. Run one simulation process per database. Preserve the database and its associated write-ahead-log state when backing up, and verify attempt restoration through restart. Authentication and school roster authorization must be integrated before giving teachers access to other users' records.

Replit states that published-app filesystem writes are not durable across publishing. A custom `SIM_DB` filename alone does not provide production persistence. Before a future production deployment, provide a durable database integration that preserves transactions, revisions, request keys and frozen snapshots. The current adapter does not consume `DATABASE_URL`. This storage integration is a deployment prerequisite and is unverified on the shared project. [Replit persistence guidance](https://docs.replit.com/build/troubleshooting)

For a later publishing workflow, review production Secrets separately from workspace Secrets and confirm the selected build/start commands and port. This app requires its Node server. [Replit publishing setup](https://docs.replit.com/build/troubleshooting), [Replit Secrets](https://docs.replit.com/core-concepts/project-editor/app-setup/secrets)

## Acceptance in the team workspace

1. Verify `GET /` and `GET /api/sim/units`, engine health and local font/image loading.
2. Exercise all five Networking and three Finance missions. Confirm manual financial entry, signed balances and intervention calculations.
3. Save a fictional attempt, restart, reopen its URL and verify its evidence sequence and field values.
4. Submit through the existing engine. Check evidence IDs, citations, actual practice levels and feedback origins.
5. Test an engine interruption and retry the original saved submission after recovery.
6. Verify English, Arabic RTL and technical LTR fields, both themes and mobile layouts.
7. Switch to Teacher and back while a student draft is open. Check private practice scope, demo labels, notes, signature evidence and comparisons.
8. Confirm cookie behavior through the actual HTTPS domain, persistent storage and available model memory.

Run the existing browser suites with Chrome available and `SIM_TEST_URL` set to the staging URL. The source release's local tests are recorded in [the release report](RELEASE_2026_12_06.md). Record the separate workspace results before any deployment decision.
