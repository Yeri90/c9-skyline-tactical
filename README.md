# C9 SKYLINE // VALORANT 3D Utility Ray-Caster, Operator Profiler & Anti-Strat Workbench

[![License: MIT](https://img.shields.io/badge/License-MIT-00AEEF.svg)](LICENSE)
[![Hackathon](https://img.shields.io/badge/Cloud9_x_JetBrains-Sky's_The_Limit_2026-0284c7.svg)](https://cloud9.devpost.com/)
[![JetBrains Tooling](https://img.shields.io/badge/Built_With-PyCharm_%26_Junie_CLI-10b981.svg)](AI_SHOWCASE.md)

**Live Interactive Workbench (Zero Install):** **`https://yeri90.github.io/c9-skyline-tactical/`**  
**AI Workflow Case Study (`$1,000` Bonus Entry):** **[`AI_SHOWCASE.md`](AI_SHOWCASE.md)**

**C9 SKYLINE** is a coach-first tactical scouting, 3D utility landing reconstruction, and Operator/Odin sightline profiling platform built for **Cloud9 VALORANT & Game Changers** coaching staffs (**Category 1**). Designed explicitly as an intuitive visual tactical board—**not** a chatbot—it turns raw GRID `.jsonl.zst` match streams and 5Hz 3D spatial ability supplements into sample-size-backed heatmaps, aim-ray overlays, sniper economy triggers, and 1-click pre-match counter-strat briefings.

---

## Key Capabilities Built for Cloud9 Coaches

### 1. Priority-Ranked 3D Utility Placement & Ballistic Landing Engine
GRID feeds record *when* an ability is used, and the hackathon's 5Hz spatial supplement provides *where the caster stood and aimed (`x, y, z` + unit `view` vector + `velocity`)*—but **neither feed provides final landing coordinates**.
- **Placeable Sentinel Priority (#1 Coach Need):** Prioritizes **Cypher** (*Trapwire, Cyber Cage, Spycam*), **Killjoy** (*Alarmbot, Turret, Nanoswarm*), **Vyse** (*Shear, Arc Rose, Razorvine*), **Chamber** (*Trademark, Rendezvous*), and **Deadlock** (*Sonic Sensor, Barrier Mesh*) ahead of Recon, Smokes, Reactive Stall, and Flashes.
- **3D Ray-Cast & Parabolic Flight Reconstruction:** Projects 3D eye-height rays (`z + 64 cm`) onto floor/wall planes within ability deployment reach for placeable traps, and integrates 3D parabolic ballistic equations for thrown lineups—empirically cross-checked against real `player-damaged-player` (`damageDealtSources`) impact coordinates.
- **Ghost-Frame & 1Hz/5Hz Telemetry Protection:** Strictly enforces `val-ability-supplements` quality rules—discarding post-death cross-round `interpolated` vectors on `gap_exceeded` casts in favor of `min(|frame_before.offset_ms|, |frame_after.offset_ms|)`, rolling back undone `!purchased-item` events, and weighting 1Hz VCT 2025 feeds vs. 5Hz 2026 feeds.

### 2. Operator & Odin Economy, Possession Handoff & Sightline Profiler
- **Economy & Teammate Handoff Tracking:** Combines `round-ended-freezetime` full-state inventories (`money`, `loadoutValue`) with mid-round `player-dropped-item` → `player-pickedUp-item` chains to detect minimum bank triggers, Round-3 bonus Ops, and hero rifle-to-Operator teammate handoffs.
- **Lethal Sightline Lasers & Post-Barrier Timing Archetypes:** Maps exact `(shooter_x, shooter_y) → (victim_x, victim_y)` engagement vectors and classifies sniper habits into **Aggressive Early-Peeks (`< 10.5s` post-barrier)**, **Standard Holds (`10.5–25s`)**, and **Passive Pixel / Retake Anchors (`> 25s`)**.

### 3. Deterministic Anti-Strat & Cloud9 Self-Scouting Playbook
- Automatically synthesizes **Opponent Counter-Strat Cards** and **Cloud9 Self-Scouting Variation Alerts**—every single card backed by exact sample size (`n`), round conversion winrate (`WR %`), timing window, and a downloadable **1-Click `.MD` Pre-Match Coach Briefing**.

---

## Strict GRID Data License Compliance (`0` Proprietary Bytes Bundled)

Per the official `stl-hackathon-2026-grid-starter` license, **zero `.zst`, `.jsonl`, `meta/*.csv`, or derived extracts are committed to this repository**. Judges can evaluate `C9 SKYLINE` in three seamless ways:

1. **Instant Browser Evaluation (Zero Setup):** Open **`https://yeri90.github.io/c9-skyline-tactical/`** to explore the built-in **100% Procedural Synthetic Pro-Scrim Pack** (`docs/synthetic_scrim_pack.js`).
2. **Zero-Upload Client-Side `.jsonl.zst` Drag & Drop:** Drag any real `val/events_{seriesId}_grid.jsonl.zst` + `val-ability-supplements/{seriesId}.jsonl.zst` from your local `stl-hackathon-2026-grid-starter` clone directly onto the live web page. `C9 SKYLINE` decompresses and analyzes both `.zst` streams **100% locally in browser RAM** via `fzstd` (zero bytes uploaded anywhere).
3. **Local Python `STL_DATA_DIR` Server / CLI (PyCharm 1-Click Run Config Included):**

```bash
# Clone next to your official stl-hackathon-2026-grid-starter directory:
# workspace/
# ├── stl-hackathon-2026-grid-starter/
# └── c9-skyline-tactical/

pip install zstandard

# Run automated physics + protocol unit & live Cloud9 integration tests:
python -m unittest discover -s tests -v

# Analyze a specific Cloud9 / Cloud9 GC series from STL_DATA_DIR in CLI:
python backend/skyline_engine.py --series-id 2972883

# Launch the local web workbench + STL_DATA_DIR API bridge at http://127.0.0.1:8765:
python backend/skyline_engine.py --serve --port 8765
```

---

## JetBrains Tooling Integration

- **JetBrains PyCharm (`2025.2.6.1`):** Pre-configured [`.idea/runConfigurations/`](.idea/runConfigurations/) (`Run_Skyline_Server` & `Run_Skyline_Unit_Tests`) and static Python inspections.
- **JetBrains Junie CLI (`26.12.2 / 4327.12`):** Project-scoped agent guardrails in [`.junie/guidelines.md`](.junie/guidelines.md) enforcing license compliance and 5Hz spatial telemetry invariants. Full narrative in **[`AI_SHOWCASE.md`](AI_SHOWCASE.md)**.

## License
Released under the [MIT License](LICENSE).
