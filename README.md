# SkillTwin AI simulation studio

Two interactive practice laboratories for BTEC students, with five IT Networking missions and three Business Finance missions. The server calculates simulation consequences and submits real evidence to Maria’s assessment service.

## Run locally

Use Node 24 or later and pnpm 11 or later. Run these commands from a local clone of this repository.

```powershell
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

Open [the studio](http://127.0.0.1:4173). The application serves the built React app and its API from the same origin. Start Maria’s service separately at `http://127.0.0.1:8000`. Simulations remain usable during an engine outage, and submitted evidence is retained for retry.

For frontend development, run `pnpm start` and `pnpm dev` in separate terminals. Vite proxies the API to port 4173.

Run the team's existing assessment engine in a separate process. On Linux and Replit use the engine's documented `bash engine/rag/start.sh` entry point. See the [team handoff](docs/TEAM_HANDOFF.md) for the other supported configuration and for the approved engine compatibility patch.

For a Windows checkout with an already prepared virtual environment and local model cache, run from the assessment engine's `rag` directory.

```powershell
$env:HF_HOME = (Join-Path (Get-Location) '.model-cache')
$env:HF_HUB_OFFLINE = '1'
$env:EMBED_BACKEND = 'local'
$env:OMP_NUM_THREADS = '2'
.\.venv\Scripts\python.exe -m uvicorn skilltwin_rag.api:app --host 127.0.0.1 --port 8000
```

## Checks

```powershell
pnpm test
pnpm build
node tests/live.mjs
node tests/early.mjs
node tests/browser.mjs
node tests/accessibility-browser.mjs
node tests/demo-browser.mjs
```

The live and early checks launch in-memory simulator instances and require the real assessment service. Browser checks require Google Chrome and a running simulator, with `SIM_TEST_URL` defaulting to `http://127.0.0.1:4173`. Set `SIM_DB=:memory:` when starting a dedicated browser test instance to keep test attempts out of the normal database. The live report and demo browser checks also require the real engine.

The inspected upstream engine required a one-line empty-claim compatibility fix. The user-approved fix is committed locally as 2b2bf1c in the adjacent engine checkout and supplied in docs/engine-empty-claims.patch. `node tests/early.mjs` verifies incomplete, complete and corrected claim-free submissions against that service.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| ENGINE_URL | http://127.0.0.1:8000 | Private assessment service |
| ENGINE_TIMEOUT_MS | 180000 | Timeout for each engine request |
| SIM_HOST | 127.0.0.1 | Simulation bind address |
| SIM_PORT | 4173 | Simulation HTTP port |
| SIM_DB | .local/practice.sqlite | SQLite file |
| COOKIE_SECURE | unset | Set to 1 behind HTTPS |

API keys belong to the engine process. The browser only calls the simulation service.

## Read next

- [Development progress](DEVELOPMENT_PROGRESS.md) records milestones, commit history and the next step.
- [Architecture and API](docs/ARCHITECTURE.md) describes state, evidence and assumptions.
- [Team handoff](docs/TEAM_HANDOFF.md) describes integration boundaries and startup.
- [Testing and audit](docs/TESTING.md) reports executed checks and unresolved gates.
- [UI handoff](docs/UI_HANDOFF.md) describes screens, components and states.

