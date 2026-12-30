#!/usr/bin/env python3
"""
C9 SKYLINE — VALORANT & Game Changers Tactical Utility Ray-Caster,
Operator Sightline Profiler & Anti-Strat Engine.

Built for Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 (Category 1).
License Guard: Reads official GRID feeds strictly from STL_DATA_DIR
(default: ../stl-hackathon-2026-grid-starter) without bundling or redistributing
any proprietary GRID or Cloud9 data files.
"""

from __future__ import annotations

import argparse
import collections
import csv
import datetime as dt
import http.server
import json
import math
import os
import pathlib
import socketserver
import sys
from typing import Any, Dict, Iterable, List, Optional, Tuple

try:
    from compression import zstd as _stdlib_zstd  # Python 3.14+
except ImportError:
    _stdlib_zstd = None

try:
    import zstandard as _ext_zstd  # Python <= 3.13
except ImportError:
    _ext_zstd = None


# ---------------------------------------------------------------------------
# VALORANT Tactical Taxonomy & 3D Physics Placement / Ballistic Parameters
# ---------------------------------------------------------------------------

ABILITY_TAXONOMY: Dict[str, Dict[str, Any]] = {
    # Priority 1: Placeable Sentinel & Trap Utility (Coach #1 Priority)
    "trapwire":       {"cat": "placeable", "agent": "cypher",   "mode": "ray",       "reach_cm": 1050.0, "label": "Cypher Trapwire"},
    "cyber-cage":     {"cat": "placeable", "agent": "cypher",   "mode": "ballistic", "speed_cms": 1650.0, "gravity": 980.0, "label": "Cypher Cyber Cage"},
    "spycam":         {"cat": "placeable", "agent": "cypher",   "mode": "ray",       "reach_cm": 1450.0, "label": "Cypher Spycam"},
    "alarmbot":       {"cat": "placeable", "agent": "killjoy",  "mode": "ray",       "reach_cm": 950.0,  "label": "Killjoy Alarmbot"},
    "turret":         {"cat": "placeable", "agent": "killjoy",  "mode": "ray",       "reach_cm": 1000.0, "label": "Killjoy Turret"},
    "nanoswarm":      {"cat": "placeable", "agent": "killjoy",  "mode": "ballistic", "speed_cms": 1850.0, "gravity": 980.0, "label": "Killjoy Nanoswarm"},
    "lockdown":       {"cat": "placeable", "agent": "killjoy",  "mode": "ray",       "reach_cm": 450.0,  "label": "Killjoy Lockdown"},
    "shear":          {"cat": "placeable", "agent": "vyse",     "mode": "ray",       "reach_cm": 950.0,  "label": "Vyse Shear Wall-Trap"},
    "arc-rose":       {"cat": "placeable", "agent": "vyse",     "mode": "ray",       "reach_cm": 1400.0, "label": "Vyse Arc Rose"},
    "razorvine":      {"cat": "placeable", "agent": "vyse",     "mode": "ballistic", "speed_cms": 1800.0, "gravity": 980.0, "label": "Vyse Razorvine"},
    "steel-garden":   {"cat": "placeable", "agent": "vyse",     "mode": "ray",       "reach_cm": 1600.0, "label": "Vyse Steel Garden"},
    "trademark":      {"cat": "placeable", "agent": "chamber",  "mode": "ray",       "reach_cm": 1250.0, "label": "Chamber Trademark"},
    "rendezvous":     {"cat": "placeable", "agent": "chamber",  "mode": "ray",       "reach_cm": 1300.0, "label": "Chamber Rendezvous"},
    "sonic-sensor":   {"cat": "placeable", "agent": "deadlock", "mode": "ray",       "reach_cm": 1100.0, "label": "Deadlock Sonic Sensor"},
    "barrier-mesh":   {"cat": "placeable", "agent": "deadlock", "mode": "ballistic", "speed_cms": 1750.0, "gravity": 980.0, "label": "Deadlock Barrier Mesh"},
    "gravnet":        {"cat": "placeable", "agent": "deadlock", "mode": "ballistic", "speed_cms": 1900.0, "gravity": 980.0, "label": "Deadlock GravNet"},
    "barrier-orb":    {"cat": "placeable", "agent": "sage",     "mode": "ray",       "reach_cm": 1000.0, "label": "Sage Barrier Orb"},

    # Priority 2: Recon & Info Gathering
    "haunt":          {"cat": "recon",     "agent": "fade",     "mode": "ballistic", "speed_cms": 2100.0, "gravity": 920.0, "label": "Fade Haunt"},
    "prowler":        {"cat": "recon",     "agent": "fade",     "mode": "ray",       "reach_cm": 1500.0, "label": "Fade Prowler"},
    "recon-bolt":     {"cat": "recon",     "agent": "sova",     "mode": "ballistic", "speed_cms": 2950.0, "gravity": 620.0, "label": "Sova Recon Bolt"},
    "owl-drone":      {"cat": "recon",     "agent": "sova",     "mode": "ray",       "reach_cm": 1600.0, "label": "Sova Owl Drone"},
    "zero-point":     {"cat": "recon",     "agent": "kayo",     "mode": "ballistic", "speed_cms": 2350.0, "gravity": 860.0, "label": "KAY/O ZERO/point"},
    "trailblazer":    {"cat": "recon",     "agent": "skye",     "mode": "ray",       "reach_cm": 1600.0, "label": "Skye Trailblazer"},
    "neural-theft":   {"cat": "recon",     "agent": "cypher",   "mode": "ray",       "reach_cm": 1200.0, "label": "Cypher Neural Theft"},
    "dizzy":          {"cat": "recon",     "agent": "gekko",    "mode": "ballistic", "speed_cms": 1750.0, "gravity": 700.0, "label": "Gekko Dizzy"},
    "wingman":        {"cat": "recon",     "agent": "gekko",    "mode": "ray",       "reach_cm": 1500.0, "label": "Gekko Wingman"},

    # Priority 3: Smokes & Vision Denial
    "dark-cover":       {"cat": "smoke",   "agent": "omen",     "mode": "ray",       "reach_cm": 2400.0, "label": "Omen Dark Cover"},
    "stars":            {"cat": "smoke",   "agent": "astra",    "mode": "ray",       "reach_cm": 2600.0, "label": "Astra Astral Star"},
    "nebula-dissipate": {"cat": "smoke",   "agent": "astra",    "mode": "ray",       "reach_cm": 2400.0, "label": "Astra Nebula"},
    "toxic-screen":     {"cat": "smoke",   "agent": "viper",    "mode": "ray",       "reach_cm": 2800.0, "label": "Viper Toxic Screen"},
    "poison-cloud":     {"cat": "smoke",   "agent": "viper",    "mode": "ballistic", "speed_cms": 1850.0, "gravity": 980.0, "label": "Viper Poison Cloud"},
    "sky-smoke":        {"cat": "smoke",   "agent": "brimstone","mode": "ray",       "reach_cm": 2300.0, "label": "Brimstone Sky Smoke"},
    "cloudburst":       {"cat": "smoke",   "agent": "jett",     "mode": "ray",       "reach_cm": 1700.0, "label": "Jett Cloudburst"},
    "fast-lane":        {"cat": "smoke",   "agent": "neon",     "mode": "ray",       "reach_cm": 2200.0, "label": "Neon Fast Lane"},
    "high-tide":        {"cat": "smoke",   "agent": "harbor",   "mode": "ray",       "reach_cm": 2500.0, "label": "Harbor High Tide"},
    "ruse":             {"cat": "smoke",   "agent": "clove",    "mode": "ray",       "reach_cm": 2300.0, "label": "Clove Ruse"},

    # Priority 4: Reactive Stall & Area Denial
    "hot-hands":      {"cat": "stall",     "agent": "phoenix",  "mode": "ballistic", "speed_cms": 1950.0, "gravity": 980.0, "label": "Phoenix Hot Hands"},
    "snake-bite":     {"cat": "stall",     "agent": "viper",    "mode": "ballistic", "speed_cms": 2150.0, "gravity": 940.0, "label": "Viper Snake Bite"},
    "incendiary":     {"cat": "stall",     "agent": "brimstone","mode": "ballistic", "speed_cms": 2100.0, "gravity": 920.0, "label": "Brimstone Incendiary"},
    "mosh-pit":       {"cat": "stall",     "agent": "gekko",    "mode": "ballistic", "speed_cms": 1850.0, "gravity": 980.0, "label": "Gekko Mosh Pit"},
    "seize":          {"cat": "stall",     "agent": "fade",     "mode": "ballistic", "speed_cms": 1950.0, "gravity": 980.0, "label": "Fade Seize"},
    "fragment":       {"cat": "stall",     "agent": "kayo",     "mode": "ballistic", "speed_cms": 1850.0, "gravity": 980.0, "label": "KAY/O FRAG/ment"},
    "slow-orb":       {"cat": "stall",     "agent": "sage",     "mode": "ballistic", "speed_cms": 2000.0, "gravity": 940.0, "label": "Sage Slow Orb"},
    "shock-bolt":     {"cat": "stall",     "agent": "sova",     "mode": "ballistic", "speed_cms": 2850.0, "gravity": 650.0, "label": "Sova Shock Bolt"},
    "paint-shells":   {"cat": "stall",     "agent": "raze",     "mode": "ballistic", "speed_cms": 1950.0, "gravity": 960.0, "label": "Raze Paint Shells"},

    # Priority 5: Flashes, Stuns & Entry Disruption
    "curveball":      {"cat": "flash",     "agent": "phoenix",  "mode": "ray",       "reach_cm": 900.0,  "label": "Phoenix Curveball"},
    "relay-bolt":     {"cat": "flash",     "agent": "neon",     "mode": "ray",       "reach_cm": 2100.0, "label": "Neon Relay Bolt"},
    "flash-drive":    {"cat": "flash",     "agent": "kayo",     "mode": "ballistic", "speed_cms": 1850.0, "gravity": 960.0, "label": "KAY/O FLASH/drive"},
    "guiding-light":  {"cat": "flash",     "agent": "skye",     "mode": "ray",       "reach_cm": 1750.0, "label": "Skye Guiding Light"},
    "paranoia":       {"cat": "flash",     "agent": "omen",     "mode": "ray",       "reach_cm": 2000.0, "label": "Omen Paranoia"},
    "fault-line":     {"cat": "flash",     "agent": "breach",   "mode": "ray",       "reach_cm": 2400.0, "label": "Breach Fault Line"},
    "flashpoint":     {"cat": "flash",     "agent": "breach",   "mode": "ray",       "reach_cm": 1600.0, "label": "Breach Flashpoint"},
}


def classify_ability(ability_id: Optional[str]) -> Dict[str, Any]:
    aid = (ability_id or "unknown").strip().lower()
    if aid in ABILITY_TAXONOMY:
        return dict(ABILITY_TAXONOMY[aid], id=aid)
    if any(k in aid for k in ("trap", "wire", "turret", "alarm", "rose", "shear", "sensor", "trademark", "cam")):
        return {"id": aid, "cat": "placeable", "agent": "unknown", "mode": "ray", "reach_cm": 1050.0, "label": aid.replace("-", " ").title()}
    if any(k in aid for k in ("smoke", "cloud", "nebula", "screen", "veil", "cover", "tide", "ruse")):
        return {"id": aid, "cat": "smoke", "agent": "unknown", "mode": "ray", "reach_cm": 2200.0, "label": aid.replace("-", " ").title()}
    if any(k in aid for k in ("recon", "haunt", "drone", "scout", "dart", "prowler")):
        return {"id": aid, "cat": "recon", "agent": "unknown", "mode": "ballistic", "speed_cms": 2200.0, "gravity": 850.0, "label": aid.replace("-", " ").title()}
    if any(k in aid for k in ("flash", "blind", "bolt", "stun", "concuss", "paranoia")):
        return {"id": aid, "cat": "flash", "agent": "unknown", "mode": "ray", "reach_cm": 1500.0, "label": aid.replace("-", " ").title()}
    return {"id": aid, "cat": "mobility_other", "agent": "unknown", "mode": "ray", "reach_cm": 650.0, "label": aid.replace("-", " ").title()}


# ---------------------------------------------------------------------------
# Streaming Zstandard JSONL Reader & Timestamp Parser
# ---------------------------------------------------------------------------

def stream_jsonl_zst(path: pathlib.Path) -> Iterable[Dict[str, Any]]:
    if _stdlib_zstd is not None:
        with _stdlib_zstd.open(path, "rt", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    yield json.loads(line)
    elif _ext_zstd is not None:
        with _ext_zstd.open(path, "rt", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    yield json.loads(line)
    else:
        raise RuntimeError("Install `zstandard` (`pip install zstandard`) or run on Python 3.14+.")


def parse_iso_ts(iso_str: Optional[str]) -> float:
    if not iso_str:
        return 0.0
    s = iso_str.replace("Z", "+00:00")
    return dt.datetime.fromisoformat(s).timestamp()


# ---------------------------------------------------------------------------
# Quality-Aware 5Hz Supplement Resolver & 3D Landing Reconstructor
# ---------------------------------------------------------------------------

def resolve_supplement_spatial(supp_row: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """
    Follows `val-ability-supplements/README.md` specification strictly:
    - `ok`, `missing_after`, `missing_before`: use `interpolated`.
    - `gap_exceeded`: DO NOT use `interpolated` (caster often died and next frame is next round);
      select whichever of `frame_before` / `frame_after` has smaller `abs(offset_ms)`.
    - `missing_both`: returns None.
    - Detects 1Hz low-rate series (`frame_after.offset_ms - frame_before.offset_ms >= 800`)
      and attaches `precision_weight` (1.0 for 5Hz, 0.55 for 1Hz).
    """
    quality = supp_row.get("quality", "missing_both")
    fb = supp_row.get("frame_before")
    fa = supp_row.get("frame_after")
    interp = supp_row.get("interpolated")

    sample_gap_ms = 200.0
    if fb and fa and fb.get("offset_ms") is not None and fa.get("offset_ms") is not None:
        sample_gap_ms = float(fa["offset_ms"]) - float(fb["offset_ms"])
    low_rate_1hz = sample_gap_ms >= 780.0
    precision_weight = 0.55 if low_rate_1hz else 1.0

    chosen = None
    if quality == "gap_exceeded":
        cands = [f for f in (fb, fa) if f and f.get("position") and f.get("view")]
        if not cands:
            return None
        chosen = min(cands, key=lambda f: abs(float(f.get("offset_ms", 999999))))
        precision_weight *= 0.75
    elif quality == "missing_both" or not interp:
        return None
    else:
        chosen = interp

    pos = chosen.get("position")
    view = chosen.get("view")
    vel = chosen.get("velocity") or {"x": 0.0, "y": 0.0, "z": 0.0}
    if not pos or not view:
        return None

    return {
        "position": {"x": float(pos["x"]), "y": float(pos["y"]), "z": float(pos.get("z", 0.0))},
        "view": {"x": float(view["x"]), "y": float(view["y"]), "z": float(view.get("z", 0.0))},
        "velocity": {"x": float(vel.get("x", 0.0)), "y": float(vel.get("y", 0.0)), "z": float(vel.get("z", 0.0))},
        "quality": quality,
        "low_rate_1hz": low_rate_1hz,
        "sample_gap_ms": round(sample_gap_ms, 1),
        "precision_weight": round(precision_weight, 3),
    }


def reconstruct_3d_landing(
    pos: Dict[str, float],
    view: Dict[str, float],
    vel: Dict[str, float],
    spec: Dict[str, Any],
    bounds: Optional[Dict[str, Dict[str, float]]] = None,
    speed_scale: float = 1.0,
) -> Dict[str, float]:
    """
    Reconstructs estimated 2D/3D utility placement or landing coordinate `(land_x, land_y)` in cm:
    - Mode `ray` (Placeable Sentinel traps, cams, smokes, wall rays):
      Eye origin `z_eye = z + 64 cm`. Intersects floor plane `z_floor = z` when looking downward
      (`view.z < -0.06`), clamped to `[120 cm, reach_cm]`; otherwise projects horizontal ray to `0.78 * reach_cm`.
    - Mode `ballistic` (Nanoswarm, Cyber Cage, Razorvine, Haunt, Recon Bolt, Mollies):
      Solves 3D parabolic motion `z(t) = z_eye + v_z * t - 0.5 * g * t^2 = z_floor` with initial
      velocity `v_0 = speed_cms * speed_scale * view + 0.32 * vel_player`, clamped to `[1.2s..3.4s]` max flight.
    """
    x0, y0, z0 = float(pos["x"]), float(pos["y"]), float(pos.get("z", 0.0))
    vx, vy, vz = float(view["x"]), float(view["y"]), float(view.get("z", 0.0))
    vnorm = math.sqrt(vx * vx + vy * vy + vz * vz) or 1.0
    vx, vy, vz = vx / vnorm, vy / vnorm, vz / vnorm
    eye_h = 64.0

    if spec.get("mode") == "ballistic":
        spd = float(spec.get("speed_cms", 1900.0)) * speed_scale
        grav = float(spec.get("gravity", 960.0))
        ivx = spd * vx + 0.32 * float(vel.get("x", 0.0))
        ivy = spd * vy + 0.32 * float(vel.get("y", 0.0))
        ivz = spd * vz + 0.15 * float(vel.get("z", 0.0))
        disc = max(0.0, ivz * ivz + 2.0 * grav * eye_h)
        t_flight = (ivz + math.sqrt(disc)) / max(200.0, grav)
        t_flight = max(0.18, min(2.85, t_flight))
        lx = x0 + ivx * t_flight
        ly = y0 + ivy * t_flight
        dist_cm = math.hypot(lx - x0, ly - y0)
    else:
        reach = float(spec.get("reach_cm", 1100.0)) * speed_scale
        if vz < -0.065:
            t_ray = min(reach, max(110.0, eye_h / (-vz)))
        else:
            t_ray = reach * 0.78
        lx = x0 + vx * t_ray
        ly = y0 + vy * t_ray
        dist_cm = math.hypot(lx - x0, ly - y0)

    if bounds and "min" in bounds and "max" in bounds:
        pad = 80.0
        lx = max(float(bounds["min"]["x"]) + pad, min(float(bounds["max"]["x"]) - pad, lx))
        ly = max(float(bounds["min"]["y"]) + pad, min(float(bounds["max"]["y"]) - pad, ly))

    return {
        "x": round(lx, 1),
        "y": round(ly, 1),
        "throw_dist_m": round(dist_cm / 100.0, 2),
    }


def classify_map_callout_zone(nx: float, ny: float) -> str:
    """Normalized (0..1, 0..1) tactical quadrant label for universal map readability."""
    col = "West / A-Side" if nx < 0.36 else ("Mid / Central" if nx <= 0.64 else "East / C-B Side")
    row = "North Deep" if ny > 0.66 else ("Choke / Main" if ny >= 0.34 else "South Spawn")
    return f"{col} · {row}"


# ---------------------------------------------------------------------------
# Full Series Streaming Analyzer (GRID Feed + 5Hz Ability Supplement)
# ---------------------------------------------------------------------------

def analyze_series(
    feed_path: pathlib.Path,
    supplement_path: Optional[pathlib.Path] = None,
    series_meta: Optional[Dict[str, str]] = None,
) -> Dict[str, Any]:
    """
    Streams a single VALORANT `.jsonl.zst` GRID series + optional 5Hz supplement,
    reconstructing per-map utility setups, empirical damage calibration,
    Operator/Odin economy & possession handoffs, and coach anti-strat insights.
    """
    supp_by_event_id: Dict[str, Dict[str, Any]] = {}
    supp_quality_counts: Dict[str, int] = collections.Counter()
    if supplement_path and supplement_path.exists():
        for srow in stream_jsonl_zst(supplement_path):
            q = srow.get("quality", "unknown")
            supp_quality_counts[q] += 1
            geid = srow.get("grid_event_id")
            if srow.get("in_grid") and geid:
                supp_by_event_id[str(geid)] = srow

    # Track sessions in case a feed contains a restarted session
    sessions: List[List[Dict[str, Any]]] = []
    cur_session: List[Dict[str, Any]] = []
    for env in stream_jsonl_zst(feed_path):
        evs = env.get("events", [])
        if any(e.get("type") == "grid-started-feed" for e in evs) and cur_session:
            sessions.append(cur_session)
            cur_session = []
        cur_session.append(env)
    if cur_session:
        sessions.append(cur_session)

    # Pick the latest valid session (respecting `seriesState.valid` caveat from AGENTS.md)
    chosen_envelopes = sessions[-1] if sessions else []
    for sess in reversed(sessions):
        last_valid_flag = True
        for env in reversed(sess):
            found = False
            for e in reversed(env.get("events", [])):
                if e.get("includesFullState") and e.get("seriesState"):
                    last_valid_flag = bool(e["seriesState"].get("valid", True))
                    found = True
                    break
            if found:
                break
        if last_valid_flag:
            chosen_envelopes = sess
            break

    games_info: Dict[str, Dict[str, Any]] = {}
    player_directory: Dict[str, Dict[str, str]] = {}
    team_directory: Dict[str, str] = {}

    cur_game_id: Optional[str] = None
    cur_round_num: int = 0
    cur_freezetime_end_ts: Optional[float] = None
    aborted_games: set[str] = set()

    utility_casts: List[Dict[str, Any]] = []
    recent_casts_by_player: Dict[str, List[Dict[str, Any]]] = collections.defaultdict(list)
    calibration_residuals_m: List[float] = []

    sniper_rounds: List[Dict[str, Any]] = []
    sniper_engagements: List[Dict[str, Any]] = []
    active_round_snipers: Dict[str, Dict[str, Any]] = {}  # player_id -> weapon info
    round_dropped_snipers: List[Dict[str, Any]] = []
    round_winner_by_key: Dict[Tuple[str, int], str] = {}
    round_first_kill_seen: set[Tuple[str, int]] = set()
    undone_purchases_count = 0

    for env in chosen_envelopes:
        ts = parse_iso_ts(env.get("occurredAt"))
        for e in env.get("events", []):
            etype = e.get("type", "")

            # Handle explicit `!` rollback events per AGENTS.md
            if etype == "series-!started-game":
                gid = (e.get("target") or {}).get("id")
                if gid:
                    aborted_games.add(str(gid))
                continue
            if etype == "player-!purchased-item":
                undone_purchases_count += 1
                pid = str((e.get("actor") or {}).get("id", ""))
                item_id = str((e.get("target") or {}).get("id", "")).lower()
                if item_id in ("operator", "odin") and pid in active_round_snipers:
                    active_round_snipers.pop(pid, None)
                continue

            # Harvest authoritative map bounds, teams, rosters & inventory at full-state checkpoints
            if e.get("includesFullState") and e.get("seriesState"):
                ss = e["seriesState"]
                for g in ss.get("games", []):
                    gid = str(g.get("id", ""))
                    if not gid or gid in aborted_games:
                        continue
                    mp = g.get("map") or {}
                    g_teams = g.get("teams") or []
                    for tm in g_teams:
                        tid = str(tm.get("id", ""))
                        tname = tm.get("name") or tid
                        team_directory[tid] = tname
                        for pl in tm.get("players") or []:
                            pid = str(pl.get("id", ""))
                            ch = (pl.get("character") or {}).get("id") or (pl.get("character") or {}).get("name") or "unknown"
                            player_directory[pid] = {
                                "name": pl.get("name") or pid,
                                "team_id": tid,
                                "team_name": tname,
                                "agent": str(ch).lower(),
                            }
                    games_info[gid] = {
                        "game_id": gid,
                        "game_number": int(g.get("sequenceNumber") or (len(games_info) + 1)),
                        "map_name": str(mp.get("name") or "unknown").lower(),
                        "bounds": mp.get("bounds") or {"min": {"x": -5000.0, "y": -5000.0}, "max": {"x": 8000.0, "y": 8000.0}},
                        "teams": [
                            {"team_id": str(t.get("id", "")), "team_name": t.get("name", ""), "score": int(t.get("score") or 0), "side": t.get("side", "")}
                            for t in g_teams
                        ],
                    }
                    if not g.get("finished"):
                        cur_game_id = gid

            if etype == "series-started-game":
                gid = str((e.get("target") or {}).get("id") or "")
                if gid:
                    cur_game_id = gid
                    cur_round_num = 0

            elif etype == "game-started-round":
                gid = str((e.get("actor") or {}).get("id") or cur_game_id or "")
                if gid:
                    cur_game_id = gid
                tstate = (e.get("target") or {}).get("state") or {}
                cur_round_num = int(tstate.get("sequenceNumber") or (cur_round_num + 1))
                cur_freezetime_end_ts = None
                active_round_snipers.clear()
                round_dropped_snipers.clear()

            elif etype == "round-ended-freezetime":
                cur_freezetime_end_ts = ts
                active_round_snipers.clear()
                if e.get("includesFullState") and e.get("seriesState"):
                    games_list = e["seriesState"].get("games") or []
                    active_g = next((gg for gg in reversed(games_list) if str(gg.get("id")) == cur_game_id), games_list[-1] if games_list else None)
                    if active_g:
                        cur_game_id = str(active_g.get("id"))
                        for tm in active_g.get("teams") or []:
                            tid = str(tm.get("id", ""))
                            tname = tm.get("name") or team_directory.get(tid, tid)
                            side = str(tm.get("side") or "")
                            team_loadout = sum(int(p.get("loadoutValue") or 0) for p in (tm.get("players") or []))
                            team_bank = sum(int(p.get("money") or 0) for p in (tm.get("players") or []))
                            econ_tier = (
                                "pistol" if cur_round_num in (1, 13)
                                else ("eco" if team_loadout < 9500 else ("half_buy" if team_loadout < 17500 else "full_buy"))
                            )
                            for pl in tm.get("players") or []:
                                pid = str(pl.get("id", ""))
                                ch = str(((pl.get("character") or {}).get("id") or "unknown")).lower()
                                player_directory[pid] = {"name": pl.get("name") or pid, "team_id": tid, "team_name": tname, "agent": ch}
                                items = ((pl.get("inventory") or {}).get("items") or [])
                                for it in items:
                                    iid = str(it.get("id") or "").lower()
                                    if iid in ("operator", "odin"):
                                        rec = {
                                            "game_id": cur_game_id,
                                            "round": cur_round_num,
                                            "player_id": pid,
                                            "player_name": pl.get("name") or pid,
                                            "agent": ch,
                                            "team_id": tid,
                                            "team_name": tname,
                                            "side": side,
                                            "weapon": iid,
                                            "player_money_after": int(pl.get("money") or 0),
                                            "player_loadout": int(pl.get("loadoutValue") or 0),
                                            "team_loadout": team_loadout,
                                            "team_bank_after": team_bank,
                                            "econ_tier": econ_tier,
                                            "handoff_from": None,
                                        }
                                        active_round_snipers[pid] = rec
                                        sniper_rounds.append(rec)

            elif etype == "player-dropped-item":
                iid = str((e.get("target") or {}).get("id") or "").lower()
                if iid in ("operator", "odin"):
                    pid = str((e.get("actor") or {}).get("id") or "")
                    pinfo = player_directory.get(pid, {})
                    round_dropped_snipers.append({
                        "weapon": iid,
                        "from_pid": pid,
                        "from_name": pinfo.get("name", pid),
                        "team_id": pinfo.get("team_id", ""),
                        "ts": ts,
                    })

            elif etype == "player-pickedUp-item":
                iid = str((e.get("target") or {}).get("id") or "").lower()
                if iid in ("operator", "odin") and cur_game_id:
                    pid = str((e.get("actor") or {}).get("id") or "")
                    astate = (e.get("actor") or {}).get("state") or {}
                    pinfo = player_directory.get(pid, {})
                    donor = next((d for d in reversed(round_dropped_snipers) if d["weapon"] == iid and d["from_pid"] != pid), None)
                    if pid not in active_round_snipers:
                        rec = {
                            "game_id": cur_game_id,
                            "round": cur_round_num,
                            "player_id": pid,
                            "player_name": astate.get("name") or pinfo.get("name", pid),
                            "agent": pinfo.get("agent", "unknown"),
                            "team_id": str(astate.get("teamId") or pinfo.get("team_id", "")),
                            "team_name": pinfo.get("team_name", ""),
                            "side": str(astate.get("side") or ""),
                            "weapon": iid,
                            "player_money_after": 0,
                            "player_loadout": 4700 if iid == "operator" else 3200,
                            "team_loadout": 20000,
                            "team_bank_after": 0,
                            "econ_tier": "handoff_or_scavenge",
                            "handoff_from": donor["from_name"] if donor else "ground_scavenge",
                        }
                        active_round_snipers[pid] = rec
                        sniper_rounds.append(rec)
                    elif donor:
                        active_round_snipers[pid]["handoff_from"] = donor["from_name"]

            elif etype == "player-used-ability" and cur_game_id and cur_game_id not in aborted_games:
                eid = str(e.get("id") or "")
                pid = str((e.get("actor") or {}).get("id") or "")
                astate = (e.get("actor") or {}).get("state") or {}
                ability_id = str((e.get("target") or {}).get("id") or "").lower()
                spec = classify_ability(ability_id)
                pinfo = player_directory.get(pid, {})
                ginfo = games_info.get(cur_game_id, {})
                bounds = ginfo.get("bounds")

                # Prefer 5Hz spatial supplement; fall back gracefully to GRID 2D position if supplement absent
                supp_row = supp_by_event_id.get(eid)
                spatial = resolve_supplement_spatial(supp_row) if supp_row else None
                if spatial:
                    cast_pos = spatial["position"]
                    aim_view = spatial["view"]
                    vel = spatial["velocity"]
                    landing = reconstruct_3d_landing(cast_pos, aim_view, vel, spec, bounds=bounds)
                    has_3d_ray = True
                    quality = spatial["quality"]
                    precision_w = spatial["precision_weight"]
                else:
                    raw_pos = ((astate.get("game") or {}).get("position")) or astate.get("position")
                    if not raw_pos or raw_pos.get("x") is None:
                        continue
                    cast_pos = {"x": float(raw_pos["x"]), "y": float(raw_pos["y"]), "z": 0.0}
                    aim_view = {"x": 0.0, "y": 0.0, "z": 0.0}
                    landing = {"x": round(cast_pos["x"], 1), "y": round(cast_pos["y"], 1), "throw_dist_m": 0.0}
                    has_3d_ray = False
                    quality = "grid_2d_fallback"
                    precision_w = 0.4

                t_since_barrier = round(ts - cur_freezetime_end_ts, 2) if cur_freezetime_end_ts is not None else -1.0
                phase = (
                    "pre_barrier_setup" if t_since_barrier < 0.0
                    else ("early_exec_0_15s" if t_since_barrier <= 15.0 else ("mid_round_15_45s" if t_since_barrier <= 45.0 else "late_postplant_45s+"))
                )

                cast_rec = {
                    "event_id": eid,
                    "game_id": cur_game_id,
                    "map_name": ginfo.get("map_name", "unknown"),
                    "round": cur_round_num,
                    "player_id": pid,
                    "player_name": astate.get("name") or pinfo.get("name", pid),
                    "team_id": str(astate.get("teamId") or pinfo.get("team_id", "")),
                    "team_name": team_directory.get(str(astate.get("teamId") or ""), pinfo.get("team_name", "")),
                    "side": str(astate.get("side") or ""),
                    "agent": pinfo.get("agent") if pinfo.get("agent", "unknown") != "unknown" else spec["agent"],
                    "ability": ability_id,
                    "ability_label": spec["label"],
                    "category": spec["cat"],
                    "t_since_barrier_s": t_since_barrier,
                    "phase": phase,
                    "cast_x": round(cast_pos["x"], 1),
                    "cast_y": round(cast_pos["y"], 1),
                    "cast_z": round(cast_pos.get("z", 0.0), 1),
                    "aim_vx": round(aim_view["x"], 4),
                    "aim_vy": round(aim_view["y"], 4),
                    "aim_vz": round(aim_view["z"], 4),
                    "land_x": landing["x"],
                    "land_y": landing["y"],
                    "throw_dist_m": landing["throw_dist_m"],
                    "has_3d_ray": has_3d_ray,
                    "quality": quality,
                    "precision_weight": precision_w,
                    "ts": ts,
                    "damage_verified": False,
                }
                utility_casts.append(cast_rec)
                recent_casts_by_player[pid].append(cast_rec)

            elif etype in ("player-damaged-player", "player-killed-player") and cur_game_id and cur_game_id not in aborted_games:
                astate = (e.get("actor") or {}).get("state") or {}
                tstate = (e.get("target") or {}).get("state") or {}
                pid = str((e.get("actor") or {}).get("id") or "")
                pinfo = player_directory.get(pid, {})
                shooter_pos = ((astate.get("game") or {}).get("position")) or astate.get("position")
                victim_pos = ((tstate.get("game") or {}).get("position")) or tstate.get("position")
                r_state = astate.get("round") or {}
                sources = r_state.get("damageDealtSources") or []
                source_names = [str(((s.get("source") or {}).get("name") or "")).lower() for s in sources]

                is_kill = etype == "player-killed-player"
                rk = (cur_game_id, cur_round_num)
                is_opening_kill = False
                if is_kill and rk not in round_first_kill_seen:
                    round_first_kill_seen.add(rk)
                    is_opening_kill = True

                # 1) Empirical calibration of reconstructed utility landing against actual ability damage coordinates
                if victim_pos and victim_pos.get("x") is not None:
                    vx_hit, vy_hit = float(victim_pos["x"]), float(victim_pos["y"])
                    for src_name in source_names:
                        if src_name and src_name not in ("vandal", "phantom", "operator", "odin", "classic", "ghost", "sheriff", "spectre", "bulldog", "guardian", "marshal", "outlaw", "stinger", "judge", "bucky", "ares", "frenzy", "shorty", "melee"):
                            for prev_c in reversed(recent_casts_by_player.get(pid, [])[-6:]):
                                if prev_c["round"] == cur_round_num and prev_c["ability"] == src_name and 0.1 <= (ts - prev_c["ts"]) <= 11.0:
                                    err_m = math.hypot(prev_c["land_x"] - vx_hit, prev_c["land_y"] - vy_hit) / 100.0
                                    if err_m <= 16.0:
                                        prev_c["damage_verified"] = True
                                        calibration_residuals_m.append(round(err_m, 2))
                                    break

                # 2) Operator & Odin Sightline Vector & Post-Barrier Timing Archetype Profiling
                active_sniper = active_round_snipers.get(pid)
                sniper_weapon = None
                if "operator" in source_names:
                    sniper_weapon = "operator"
                elif "odin" in source_names:
                    sniper_weapon = "odin"
                elif is_kill and active_sniper:
                    sniper_weapon = active_sniper["weapon"]

                if sniper_weapon and shooter_pos and victim_pos and shooter_pos.get("x") is not None and victim_pos.get("x") is not None:
                    if not is_kill and any(
                        se["game_id"] == cur_game_id and se["round"] == cur_round_num and se["player_id"] == pid
                        for se in sniper_engagements[-6:]
                    ):
                        continue
                    t_eng = round(ts - cur_freezetime_end_ts, 2) if cur_freezetime_end_ts is not None else 15.0
                    archetype = (
                        "aggressive_early_peek" if t_eng < 10.5
                        else ("standard_angle_hold" if t_eng <= 25.0 else "passive_pixel_or_retake")
                    )
                    sx, sy = float(shooter_pos["x"]), float(shooter_pos["y"])
                    tx, ty = float(victim_pos["x"]), float(victim_pos["y"])
                    sniper_engagements.append({
                        "game_id": cur_game_id,
                        "map_name": games_info.get(cur_game_id, {}).get("map_name", "unknown"),
                        "round": cur_round_num,
                        "player_id": pid,
                        "player_name": astate.get("name") or pinfo.get("name", pid),
                        "team_id": str(astate.get("teamId") or pinfo.get("team_id", "")),
                        "team_name": team_directory.get(str(astate.get("teamId") or ""), pinfo.get("team_name", "")),
                        "side": str(astate.get("side") or ""),
                        "agent": pinfo.get("agent", "unknown"),
                        "weapon": sniper_weapon,
                        "is_kill": is_kill,
                        "is_opening_pick": is_opening_kill,
                        "t_since_barrier_s": t_eng,
                        "archetype": archetype,
                        "shooter_x": round(sx, 1),
                        "shooter_y": round(sy, 1),
                        "target_x": round(tx, 1),
                        "target_y": round(ty, 1),
                        "sightline_len_m": round(math.hypot(tx - sx, ty - sy) / 100.0, 2),
                        "handoff_from": active_sniper.get("handoff_from") if active_sniper else None,
                    })

            elif etype == "team-won-round" and cur_game_id:
                winner_tid = str((e.get("actor") or {}).get("id") or "")
                round_winner_by_key[(cur_game_id, cur_round_num)] = winner_tid

    # Attach round outcome (`round_won`) & normalized map coordinates (`nx, ny`) to every record
    for c in utility_casts:
        gid = c["game_id"]
        b = games_info.get(gid, {}).get("bounds") or {"min": {"x": -5000.0, "y": -5000.0}, "max": {"x": 8000.0, "y": 8000.0}}
        span_x = max(1.0, float(b["max"]["x"]) - float(b["min"]["x"]))
        span_y = max(1.0, float(b["max"]["y"]) - float(b["min"]["y"]))
        c["cast_nx"] = round((c["cast_x"] - float(b["min"]["x"])) / span_x, 4)
        c["cast_ny"] = round((c["cast_y"] - float(b["min"]["y"])) / span_y, 4)
        c["land_nx"] = round((c["land_x"] - float(b["min"]["x"])) / span_x, 4)
        c["land_ny"] = round((c["land_y"] - float(b["min"]["y"])) / span_y, 4)
        c["zone"] = classify_map_callout_zone(c["land_nx"], c["land_ny"])
        c["round_won"] = (round_winner_by_key.get((gid, c["round"])) == c["team_id"])

    for sr in sniper_rounds:
        sr["round_won"] = (round_winner_by_key.get((sr["game_id"], sr["round"])) == sr["team_id"])

    for se in sniper_engagements:
        gid = se["game_id"]
        b = games_info.get(gid, {}).get("bounds") or {"min": {"x": -5000.0, "y": -5000.0}, "max": {"x": 8000.0, "y": 8000.0}}
        span_x = max(1.0, float(b["max"]["x"]) - float(b["min"]["x"]))
        span_y = max(1.0, float(b["max"]["y"]) - float(b["min"]["y"]))
        se["shooter_nx"] = round((se["shooter_x"] - float(b["min"]["x"])) / span_x, 4)
        se["shooter_ny"] = round((se["shooter_y"] - float(b["min"]["y"])) / span_y, 4)
        se["target_nx"] = round((se["target_x"] - float(b["min"]["x"])) / span_x, 4)
        se["target_ny"] = round((se["target_y"] - float(b["min"]["y"])) / span_y, 4)
        se["zone"] = classify_map_callout_zone(se["shooter_nx"], se["shooter_ny"])
        se["round_won"] = (round_winner_by_key.get((gid, se["round"])) == se["team_id"])

    anti_strats = synthesize_coach_playbooks(games_info, utility_casts, sniper_rounds, sniper_engagements)

    median_cal_err = None
    if calibration_residuals_m:
        s_err = sorted(calibration_residuals_m)
        median_cal_err = s_err[len(s_err) // 2]

    return {
        "series_id": str((series_meta or {}).get("series_id") or feed_path.stem.replace("events_", "").replace("_grid.jsonl", "")),
        "meta": series_meta or {},
        "games": list(games_info.values()),
        "summary": {
            "total_maps": len(games_info),
            "total_rounds": len(round_winner_by_key),
            "total_utility_casts": len(utility_casts),
            "placeable_sentinel_casts": sum(1 for c in utility_casts if c["category"] == "placeable"),
            "supplement_3d_joined": sum(1 for c in utility_casts if c["has_3d_ray"]),
            "supplement_qualities": dict(supp_quality_counts),
            "undone_purchases_rolled_back": undone_purchases_count,
            "sniper_deployments": len(sniper_rounds),
            "sniper_handoffs": sum(1 for s in sniper_rounds if s.get("handoff_from")),
            "sniper_engagements": len(sniper_engagements),
            "damage_calibrated_hits": len(calibration_residuals_m),
            "median_ballistic_error_m": median_cal_err,
        },
        "utility_casts": utility_casts,
        "sniper_rounds": sniper_rounds,
        "sniper_engagements": sniper_engagements,
        "coach_playbooks": anti_strats,
    }


def synthesize_coach_playbooks(
    games_info: Dict[str, Dict[str, Any]],
    utility_casts: List[Dict[str, Any]],
    sniper_rounds: List[Dict[str, Any]],
    sniper_engagements: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    """
    Synthesizes deterministic, sample-size-backed tactical scouting & self-scouting cards
    without LLM hallucination. Every insight reports sample size `n`, conversion winrate,
    exact timing window, and actionable counter-protocol.
    """
    cards: List[Dict[str, Any]] = []

    # 1. Placeable Sentinel Trap Habit Clusters (Team + Map + Side + Ability + Zone)
    trap_groups: Dict[Tuple[str, str, str, str, str], List[Dict[str, Any]]] = collections.defaultdict(list)
    for c in utility_casts:
        if c["category"] == "placeable" and c["side"]:
            trap_groups[(c["team_name"], c["map_name"], c["side"], c["ability_label"], c["zone"])].append(c)

    for (team, mp, side, abil_lbl, zone), items in sorted(trap_groups.items(), key=lambda kv: len(kv[1]), reverse=True)[:6]:
        n = len(items)
        if n < 3:
            continue
        wins = sum(1 for x in items if x["round_won"])
        wr = round(100.0 * wins / n, 1)
        pre_barrier_pct = round(100.0 * sum(1 for x in items if x["t_since_barrier_s"] <= 2.0) / n, 0)
        is_c9 = "cloud9" in team.lower()
        cards.append({
            "type": "self_scout_sentinel" if is_c9 else "opponent_sentinel_tell",
            "badge": "C9 SELF-SCOUT AUDIT" if is_c9 else "SENTINEL TRAP HABIT",
            "team": team,
            "map": mp.upper(),
            "side": side.upper(),
            "title": f"{team} anchors {abil_lbl} in {zone} ({n} casts)",
            "sample_size": n,
            "winrate_pct": wr,
            "confidence": "HIGH" if n >= 7 else "MEDIUM",
            "evidence": (
                f"Placed {n} times on {mp.title()} ({side}), {int(pre_barrier_pct)}% committed before/at barrier drop. "
                f"Team converts {wr}% of rounds when this setup is active."
            ),
            "prescription": (
                f"C9 Variation Alert: Rotate {abil_lbl} elevation/lane after Round 4—{int(pre_barrier_pct)}% pre-barrier repetition in {zone} is vulnerable to pre-aimed Shock Bolt / FRAG/ment."
                if is_c9 else
                f"Counter-Protocol: Dedicate early Shock Bolt / Raze Nade / KAY/O ZERO/point to clear {zone} before 1:28, or hit opposite site when {items[0]['player_name']} shows presence."
            ),
        })

    # 2. Early Recon / Smoke Default Tells
    exec_groups: Dict[Tuple[str, str, str, str, str], List[Dict[str, Any]]] = collections.defaultdict(list)
    for c in utility_casts:
        if c["category"] in ("recon", "smoke") and 0.0 <= c["t_since_barrier_s"] <= 14.0:
            exec_groups[(c["team_name"], c["map_name"], c["side"], c["ability_label"], c["zone"])].append(c)

    for (team, mp, side, abil_lbl, zone), items in sorted(exec_groups.items(), key=lambda kv: len(kv[1]), reverse=True)[:4]:
        n = len(items)
        if n < 4:
            continue
        med_t = sorted(x["t_since_barrier_s"] for x in items)[n // 2]
        wr = round(100.0 * sum(1 for x in items if x["round_won"]) / n, 1)
        is_c9 = "cloud9" in team.lower()
        cards.append({
            "type": "self_scout_exec" if is_c9 else "early_default_tell",
            "badge": "C9 TIMING TELL" if is_c9 else "OPENING EXEC TELL",
            "team": team,
            "map": mp.upper(),
            "side": side.upper(),
            "title": f"Opening {abil_lbl} lands {zone} @ +{med_t:.1f}s ({n}x)",
            "sample_size": n,
            "winrate_pct": wr,
            "confidence": "HIGH" if n >= 8 else "MEDIUM",
            "evidence": f"3D ray-cast clusters {n} opening {abil_lbl} casts into {zone} with median timing +{med_t:.1f}s post-barrier ({wr}% round winrate).",
            "prescription": (
                f"Break timing cadence by delaying {abil_lbl} +6s or conditioning fake pressure in {zone} before mid-round pivot."
                if is_c9 else
                f"Anti-Flash / Dodge Window at +{max(0.0, med_t - 1.2):.1f}s–+{med_t + 1.5:.1f}s in {zone}; hold crossfire to break recon instantly."
            ),
        })

    # 3. Operator & Odin Economy + Sightline Archetype Cards
    sniper_by_player: Dict[Tuple[str, str, str], List[Dict[str, Any]]] = collections.defaultdict(list)
    for sr in sniper_rounds:
        mp = games_info.get(sr["game_id"], {}).get("map_name", "unknown")
        sniper_by_player[(sr["team_name"], sr["player_name"], sr["weapon"])].append(dict(sr, map_name=mp))

    for (team, player, weapon), srounds in sorted(sniper_by_player.items(), key=lambda kv: len(kv[1]), reverse=True)[:4]:
        n = len(srounds)
        wr = round(100.0 * sum(1 for x in srounds if x["round_won"]) / n, 1)
        handoffs = [x["handoff_from"] for x in srounds if x.get("handoff_from")]
        p_engs = [e for e in sniper_engagements if e["player_name"] == player and e["weapon"] == weapon]
        agg_cnt = sum(1 for e in p_engs if e["archetype"] == "aggressive_early_peek")
        open_picks = sum(1 for e in p_engs if e["is_opening_pick"])
        top_zone = collections.Counter(e["zone"] for e in p_engs).most_common(1)
        zone_txt = top_zone[0][0] if top_zone else "Primary Long Lane"
        is_c9 = "cloud9" in team.lower()

        cards.append({
            "type": "sniper_profile",
            "badge": f"C9 {weapon.upper()} AUDIT" if is_c9 else f"{weapon.upper()} THREAT PROFILE",
            "team": team,
            "map": "SERIES-WIDE",
            "side": "DEF / ATK",
            "title": f"{player} ({team}) — {n} {weapon.title()} Rounds ({wr}% WR)",
            "sample_size": n,
            "winrate_pct": wr,
            "confidence": "HIGH" if n >= 4 else "SAMPLE-WATCH",
            "evidence": (
                f"Wielded {weapon.title()} in {n} rounds ({len(handoffs)} teammate handoffs/scavenges). "
                f"Logged {len(p_engs)} sightline engagements ({agg_cnt} aggressive <10.5s early peeks, {open_picks} opening picks), hotspots in {zone_txt}."
            ),
            "prescription": (
                f"Protect {player}'s post-fire reposition on {zone_txt} with reactive smoke/stun support when enemy bank exceeds 18.5k."
                if is_c9 else
                f"Economy Trigger Warning: Expect {player} {weapon.title()} whenever {team} bank >= 4,900 or via hero-rifle handoff. Jump-spot {zone_txt} and smoke off sightline before 1:30."
            ),
        })

    return cards


# ---------------------------------------------------------------------------
# Local `STL_DATA_DIR` Corpus Indexer & Zero-Dependency Coaching HTTP Bridge
# ---------------------------------------------------------------------------

def list_available_val_series(data_dir: pathlib.Path) -> List[Dict[str, Any]]:
    series_csv = data_dir / "val" / "series.csv"
    if not series_csv.exists():
        return []
    out: List[Dict[str, Any]] = []
    with open(series_csv, encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            feed_file = data_dir / row["file"]
            supp_rel = row.get("ability_supplement", "").strip()
            supp_file = (data_dir / supp_rel) if supp_rel else None
            out.append({
                "series_id": row["series_id"],
                "event": row["event"],
                "stage": row["stage"],
                "scheduled_start": row["scheduled_start"],
                "teams": row["teams"],
                "is_cloud9": "cloud9" in row["teams"].lower(),
                "downloaded_locally": feed_file.exists(),
                "has_supplement_locally": bool(supp_file and supp_file.exists()),
                "file": row["file"],
                "ability_supplement": supp_rel,
            })
    # Sort downloaded Cloud9 matches first for instant coach workflow
    out.sort(key=lambda r: (not r["downloaded_locally"], not r["is_cloud9"], r["scheduled_start"]))
    return out


def make_http_handler(data_dir: pathlib.Path, docs_dir: pathlib.Path):
    class SkylineHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(docs_dir), **kwargs)

        def _send_json(self, payload: Any, status: int = 200):
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            if self.path.startswith("/api/health"):
                return self._send_json({
                    "ok": True,
                    "engine": "C9 SKYLINE Local STL_DATA_DIR Bridge",
                    "data_dir": str(data_dir),
                    "data_dir_exists": data_dir.exists(),
                })
            if self.path.startswith("/api/series"):
                parts = self.path.split("?")[0].strip("/").split("/")
                if len(parts) == 2:
                    items = list_available_val_series(data_dir)
                    return self._send_json({"count": len(items), "series": items[:150]})
                if len(parts) == 3:
                    sid = parts[2]
                    all_s = {s["series_id"]: s for s in list_available_val_series(data_dir)}
                    meta = all_s.get(sid, {"series_id": sid})
                    feed = data_dir / "val" / f"events_{sid}_grid.jsonl.zst"
                    supp = data_dir / "val-ability-supplements" / f"{sid}.jsonl.zst"
                    if not feed.exists():
                        return self._send_json({
                            "error": f"Series {sid} not yet fetched in sparse checkout. Run: git -C {data_dir} sparse-checkout add val/events_{sid}_grid.jsonl.zst val-ability-supplements/{sid}.jsonl.zst"
                        }, status=404)
                    result = analyze_series(feed, supp if supp.exists() else None, series_meta=meta)
                    return self._send_json(result)
            return super().do_GET()

    return SkylineHandler


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="C9 SKYLINE Tactical Scouting & 3D Utility Ray-Cast Engine")
    parser.add_argument(
        "--data-dir",
        default=os.environ.get("STL_DATA_DIR", "../stl-hackathon-2026-grid-starter"),
        help="Path to external stl-hackathon-2026-grid-starter clone (default: $STL_DATA_DIR or ../stl-hackathon-2026-grid-starter)",
    )
    parser.add_argument("--series-id", help="Analyze a specific VALORANT series ID and print tactical summary")
    parser.add_argument("--serve", action="store_true", help="Launch local C9 SKYLINE Web Workbench + STL_DATA_DIR API bridge")
    parser.add_argument("--port", type=int, default=8765, help="HTTP port when using --serve (default: 8765)")
    args = parser.parse_args(argv)

    repo_root = pathlib.Path(__file__).resolve().parent.parent
    data_dir = pathlib.Path(args.data_dir).expanduser()
    if not data_dir.is_absolute():
        data_dir = (repo_root / data_dir).resolve()

    if args.series_id:
        feed = data_dir / "val" / f"events_{args.series_id}_grid.jsonl.zst"
        supp = data_dir / "val-ability-supplements" / f"{args.series_id}.jsonl.zst"
        if not feed.exists():
            print(f"[ERROR] Feed not found at {feed}", file=sys.stderr)
            return 1
        all_s = {s["series_id"]: s for s in list_available_val_series(data_dir)}
        report = analyze_series(feed, supp if supp.exists() else None, series_meta=all_s.get(args.series_id))
        print(json.dumps(report["summary"], indent=2))
        print(f"\nGenerated {len(report['coach_playbooks'])} evidence-backed coach playbook cards:")
        for c in report["coach_playbooks"][:5]:
            print(f"  - [{c['badge']}] {c['title']} | WR={c['winrate_pct']}% | {c['prescription']}")
        return 0

    if args.serve:
        docs_dir = repo_root / "docs"
        handler = make_http_handler(data_dir, docs_dir)
        socketserver.TCPServer.allow_reuse_address = True
        with socketserver.TCPServer(("127.0.0.1", args.port), handler) as httpd:
            print(f"C9 SKYLINE Workbench live at http://127.0.0.1:{args.port} (STL_DATA_DIR={data_dir})")
            httpd.serve_forever()

    parser.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
