# C9 SKYLINE — JetBrains Junie Agent Guidelines

## Project Mission
**C9 SKYLINE** is a coach-first **VALORANT & Game Changers Tactical Utility Ray-Caster, Operator Sightline Profiler & Anti-Strat Workbench** built for **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 (Category 1 + Best AI-Powered Workflow Story)**.

## Non-Negotiable Data & License Guardrails
1. **Zero Proprietary Data Redistribution (`STL_DATA_DIR`):**
   - Never stage, commit, bundle, or push any `.zst`, `.jsonl`, `.parquet`, `.sqlite`, `.duckdb`, or `meta/*.csv` / `series.csv` file from `stl-hackathon-2026-grid-starter`.
   - Before every `git commit`, verify `git diff --cached --name-only` contains zero GRID data or derived extracts.
   - Load local match corpora strictly via `STL_DATA_DIR` (default `../stl-hackathon-2026-grid-starter`) in `backend/skyline_engine.py`, or via client-side in-memory Zstandard streaming (`fzstd`) drag-and-drop in `docs/index.html` (never transmitted over the network).
   - Provide a 100% synthetic pro-scrim simulation pack (`docs/synthetic_scrim_pack.js`) for zero-install live web judging on GitHub Pages.

## Technical Invariants (GRID + 5Hz Spatial Supplement)
1. **Feed Session & Rollback Integrity:**
   - Filter out invalid sessions (`session_valid == false` / `seriesState.valid == false`).
   - Handle `sequenceNumber` resets on multi-session feeds (`grid-started-feed`).
   - Reverse undone events prefixed with `!` (`player-!purchased-item`, `series-!started-game`).
2. **Quality-Aware 5Hz Supplement Resolution:**
   - Join `val-ability-supplements/{seriesId}.jsonl.zst` to GRID `player-used-ability` via `grid_event_id == events[].id`.
   - When `quality == "ok"`, use `interpolated.{position, view, velocity}`.
   - When `quality == "gap_exceeded"`, discard `interpolated` and select whichever of `frame_before` / `frame_after` has smaller `abs(offset_ms)`.
   - Down-weight 1Hz low-rate series (`frame_after.offset_ms - frame_before.offset_ms >= 800`).
3. **3D Utility Landing Reconstruction & Operator Sightline Profiling:**
   - Reconstruct placeable sentinel setups (Cypher, Killjoy, Vyse, Chamber, Deadlock) via clamped 3D aim-ray floor/wall projection (`P_eye + t * V_aim`), and ballistic lineups via parabolic throw trajectories calibrated against `player-damaged-player` `damageDealtSources`.
   - Reconstruct Operator & Odin economy triggers (`round-ended-freezetime` `inventory.items`, `money`, `loadoutValue`), teammate rifle-to-Op handoffs (`player-dropped-item` -> `player-pickedUp-item`), lethal sightline vectors (`shooter_pos -> victim_pos`), and post-barrier engagement timing archetypes (`<10s` Aggressive Early-Peek, `10-25s` Standard Hold, `>25s` Passive Pixel/Retake).
