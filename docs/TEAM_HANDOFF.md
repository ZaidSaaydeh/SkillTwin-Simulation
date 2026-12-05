# Team integration handoff

## Prepared component

This standalone simulator is prepared for delivery on the private SkillTwin-Simulation repository. The local development branch retains the checkpoint history. The shared Replit application awaits inspection after the team supplies access.

The component contains the server, src, tests, docs and public/media trees, package manifest, lockfile and Vite configuration. React, React DOM and Lucide are runtime dependencies. Vite, TypeScript, Playwright and Prettier are development dependencies. Node 24 supplies SQLite. The lockfile and pnpm workspace policy allow esbuild’s installation script.

## Merge approach

Inspect the shared React and Node application before merging. Reuse its existing page router, component shell and backend entry point. Mount or adapt the simulation request handler at /api/sim and keep browser requests same-origin. Reuse its suitable persistence layer only if transactions, revision checks and frozen snapshots are preserved.

Keep the existing engine/ directory and its virtual environment. Its Linux startup is `bash engine/rag/start.sh`, including the existing Nix libstdc++ handling. Set ENGINE_URL to the internal service URL. Configure simulation startup separately or have the team’s supervisor start both processes. Set SIM_HOST=0.0.0.0 and the assigned external application port only when deploying with authorization. Keep the engine private.

Use COOKIE_SECURE=1 behind HTTPS and a writable persistent SIM_DB path. Ensure only one simulation process owns the database until worker leases are added. The deployment platform’s disk lifetime, restart behavior and memory allowance need verification. The NLI and local embedding models are substantial. Avoid duplicate warm-ups in multiple engine processes.

### Replit setup sequence

1. Select Node 24+ in the shared application environment. From the simulator checkout run `pnpm install --frozen-lockfile` and `pnpm build`.
2. Configure the existing engine startup to listen on port 8000. Check `GET /health` from the same workspace. Keep the engine's credentials in Replit Secrets.
3. Set `ENGINE_URL=http://127.0.0.1:8000`, `SIM_HOST=0.0.0.0`, `SIM_PORT` to the application’s assigned port, and `COOKIE_SECURE=1` for HTTPS. Provision a writable persistent `SIM_DB` path before accepting real student activity.
4. Start the integrated app using the existing supervisor. For a standalone staging instance, run `pnpm start` from this checkout and route the public preview to the simulator port.
5. Submit a fictional attempt and verify the displayed report, evidence IDs and feedback. Restart and reopen the saved attempt, then switch the report to Arabic. The guided demo should produce two actual engine reports.

Maria’s own public repository .replit file describes a Python-only engine project. It is different from the team-reported shared Node application. Do not replace the shared .replit file with that reference configuration.

## Engine verification and open issue

Current inspected commit is 4d80168581b3f509ec9da9cfb74d25b353a916d2. Both approved units contain 11 requirements. Topology and scenario data match the master prompt.

The reference engine’s no-premise nli.check branch omitted a conflict property. assess.py read that property and raised KeyError for claim-free attempts. The user approved adding `"conflict": False` to that result. The isolated checkout contains commit 2b2bf1c with this one-line change. Claim-free incomplete, complete and corrected NET1 submissions now return real reports. docs/engine-empty-claims.patch contains the exact change for Maria’s review and authorized integration. Its reverse applicability was checked against the local engine.

The public handoff prompt suggests logging connect on every graph change and altering unit JSON if topology differs. This simulator follows the later master prompt. Removal is an internal action with an updated topology record. The engine configuration stays authoritative. Its optional Unit 12 and teacher dashboard proposal remain outside this component’s scope.

## Teacher integration

Import classSummary from server/teacher.mjs within the team’s authorized server context. It submits actual latest reports per session to Maria’s /class-summary endpoint. Demo cohorts are selected explicitly with includeDemo. No teacher route is exposed to student capabilities. The existing dashboard should supply its own authorization, roster selection and UI.

## Deployment acceptance

When access and authorization are available, verify cold boot, engine readiness, model memory, same-origin cookies, persistent storage across restart, reassessment, Arabic feedback, and the full student journey. Local verification does not establish Replit deployment success.

