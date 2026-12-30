# AI-Powered Workflow Case Study: Engineering C9 SKYLINE with JetBrains PyCharm & Junie CLI

> **Bonus Prize Submission — Best AI-Powered Workflow Story**  
> **Hackathon:** Cloud9 x JetBrains: *Sky's The Limit 2026* (Category 1: VALORANT & Game Changers Tactical Scouting)  
> **JetBrains Tooling Stack:** **JetBrains PyCharm (`2025.2.6.1`)** + **JetBrains Junie CLI (`26.12.2 / build 4327.12`)** + **Project-Scoped `.junie/guidelines.md` & `.idea/runConfigurations`**

---

## 1. The Challenge: Turning 160 GB of Raw Esports Event Streams into Zero-Prompt Coaching Clarity

Cloud9's VALORANT and Game Changers coaching staffs highlighted two concrete pain points:
1. **Manual VOD Fatigue on Placeable Utility & Operator Tendencies:** Coaches spend hours scrubbing VODs just to map where an opposing Cypher, Killjoy, or Vyse places pre-barrier sentinel utility, or when an opposing Jett/Chamber forces an early Operator via a teammate rifle handoff.
2. **Two Non-Trivial Telemetry Obstacles in Official GRID Feeds:**
   - **No Landing Coordinates:** Neither GRID (`events_*_grid.jsonl.zst`) nor the 5Hz spatial supplement (`val-ability-supplements/*.jsonl.zst`) records *where* an ability lands—only the caster's 3D position, unit aim vector, and velocity at release.
   - **Strict Proprietary Data License:** Under Cloud9 & GRID's hackathon license, committing even a single `.zst`, `.jsonl`, `meta/*.csv`, or derived `.parquet`/`.sqlite` extract to a Git repository constitutes prohibited redistribution.

---

## 2. How JetBrains PyCharm & Junie CLI Powered Our Build

Rather than using ad-hoc chat snippets that lose sight of repository constraints, we anchored our entire engineering workflow around **project-scoped agent rules (`.junie/guidelines.md`)**, **Junie CLI (`4327.12`)**, and **JetBrains PyCharm (`2025.2.6.1`)** inspections & run configurations.

```mermaid
flowchart LR
    A["GRID Specs & Caveats<br/>(AGENTS.md + Supplement Docs)"] --> B[".junie/guidelines.md<br/>License & Physics Invariants"]
    B --> C["JetBrains Junie CLI (4327.12)<br/>Dual-Engine Plan & Implementation"]
    C --> D["JetBrains PyCharm 2025.2.6.1<br/>Static Inspections & Run Configs"]
    D --> E["unittest Verification<br/>Real Cloud9 VCT & GC Feeds"]
    E --> F["Zero-Redistribution Git Audit<br/>Live GitHub Pages Workbench"]
```

### Breakthrough #1: Encoding Zero-Redistribution License Guardrails in `.junie/guidelines.md`
The easiest mistake in an esports data hackathon is accidentally staging a derived `.jsonl` cache or bundling proprietary match rows inside a static web frontend so GitHub Pages has data to render.
- **How JetBrains Tooling Solved It:** Before writing application code, we codified the exact `STL_DATA_DIR` separation contract inside [`.junie/guidelines.md`](.junie/guidelines.md) alongside a hardened [`.gitignore`](.gitignore).
- **Architectural Outcome:** Instead of bundling proprietary excerpts, we engineered a **tri-modal zero-redistribution architecture**:
  1. **100% Procedural Synthetic Pro-Scrim Simulation (`docs/synthetic_scrim_pack.js`)** so judges visiting the live GitHub Pages deployment experience every heatmap, 3D aim ray, and Operator sightline immediately with zero proprietary bytes in Git history.
  2. **Client-Side In-Memory `.jsonl.zst` Decompression (`fzstd` in `docs/app.js`)** so judges can drag-and-drop real `.jsonl.zst` series + 5Hz supplements from their local `stl-hackathon-2026-grid-starter` clone directly into the browser without uploading data to any external server.
  3. **Local Python Streaming Bridge (`backend/skyline_engine.py --serve`)** wired directly into PyCharm via `.idea/runConfigurations/Run_Skyline_Server.xml`.

### Breakthrough #2: Eliminating Cross-Round Ghost Interpolation (`gap_exceeded` & `!`-Rollbacks)
While inspecting the 5Hz spatial supplement schema (`val-ability-supplements/README.md`) against real Cloud9 matches (`2972883` *Cloud9 GC vs. FlyQuest Red* and `2843069` *Cloud9 vs. NRG*), two subtle telemetry bugs surfaced:
1. When a player casts an ability and dies immediately, `frame_after` can come from the *next round's spawn* (`offset_ms > 500ms`, flagged `quality: "gap_exceeded"`), pulling naive linear interpolation across the entire map.
2. In VCT Americas 2025 series (`2843069`), movement sampling runs at **1Hz (`~1000ms` frame gap)** rather than **5Hz (`~200ms`)**, and buy-phase misclicks generate explicit `player-!purchased-item` undo events.

- **How JetBrains Tooling Solved It:** Using PyCharm's test runner (`Run_Skyline_Unit_Tests.xml`) and structured invariants in `.junie/guidelines.md`, we wrote deterministic regression tests in [`tests/test_skyline_engine.py`](tests/test_skyline_engine.py) (`test_gap_exceeded_discards_interpolated_ghost_frame`, `test_1hz_low_rate_series_detection`) *before* finalizing the parser.
- **Measured Result on Real Cloud9 Data:**
  - Across **1,704 ability casts** in `Cloud9 GC vs. FlyQuest Red` (`2972883`) and **2,192 ability casts** in `Cloud9 vs. NRG` (`2843069`), `C9 SKYLINE` achieved a **100% valid 3D supplement join rate**, cleanly isolated the `gap_exceeded` records, down-weighted 1Hz samples automatically, and cross-validated ballistic trajectories against **948 real `player-damaged-player` impact coordinates**.

### Breakthrough #3: Dual-Runtime Physics Parity (Python 3.13 + Browser JS)
Maintaining identical 3D floor-plane ray intersections (for placeable Cypher/Killjoy/Vyse/Chamber traps) and parabolic projectile trajectories (for Nanoswarms, Cyber Cages, Razorvines, Recon Bolts, and Haunts) across a Python backend and a zero-dependency browser canvas normally introduces drift.
- **How JetBrains Tooling Solved It:** PyCharm's side-by-side inspection of `reconstruct_3d_landing` in `backend/skyline_engine.py` and `parseLocalGridFiles` in `docs/app.js` let us keep identical eye-height offsets (`+64 cm`), downward pitch thresholds (`view.z < -0.065`), ability reach clamps, and map-bounds clipping across both runtimes.

---

## 3. Impact Summary

| Engineering Metric | Result Achieved |
| :--- | :--- |
| **Proprietary Data Bytes Committed to Git** | **`0 bytes`** (Verified via `git ls-files` audit) |
| **Real Cloud9 VCT & GC Casts Verified Locally** | **`3,896` casts** (`866` placeable sentinel setups, `86` Op/Odin sightlines) |
| **Automated Test Execution Time** | **`4.76s`** (5/5 unit + live `STL_DATA_DIR` integration tests passing) |
| **Coach Prep Time per BO3 Series** | **`< 1.5 seconds`** streaming `.jsonl.zst` → 1-click `.MD` Pre-Match Briefing |
