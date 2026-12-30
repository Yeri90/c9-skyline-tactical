/**
 * C9 SKYLINE — Coach Tactical Workbench & Client-Side `.jsonl.zst` Streaming Engine
 * Built for Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 (Category 1).
 */
(function () {
  const ABILITY_SPECS = {
    "trapwire": { cat: "placeable", mode: "ray", reach: 1050, label: "Cypher Trapwire" },
    "cyber-cage": { cat: "placeable", mode: "ballistic", speed: 1650, grav: 980, label: "Cypher Cyber Cage" },
    "spycam": { cat: "placeable", mode: "ray", reach: 1450, label: "Cypher Spycam" },
    "alarmbot": { cat: "placeable", mode: "ray", reach: 950, label: "Killjoy Alarmbot" },
    "turret": { cat: "placeable", mode: "ray", reach: 1000, label: "Killjoy Turret" },
    "nanoswarm": { cat: "placeable", mode: "ballistic", speed: 1850, grav: 980, label: "Killjoy Nanoswarm" },
    "lockdown": { cat: "placeable", mode: "ray", reach: 450, label: "Killjoy Lockdown" },
    "shear": { cat: "placeable", mode: "ray", reach: 950, label: "Vyse Shear Wall-Trap" },
    "arc-rose": { cat: "placeable", mode: "ray", reach: 1400, label: "Vyse Arc Rose" },
    "razorvine": { cat: "placeable", mode: "ballistic", speed: 1800, grav: 980, label: "Vyse Razorvine" },
    "trademark": { cat: "placeable", mode: "ray", reach: 1250, label: "Chamber Trademark" },
    "rendezvous": { cat: "placeable", mode: "ray", reach: 1300, label: "Chamber Rendezvous" },
    "sonic-sensor": { cat: "placeable", mode: "ray", reach: 1100, label: "Deadlock Sonic Sensor" },
    "barrier-mesh": { cat: "placeable", mode: "ballistic", speed: 1750, grav: 980, label: "Deadlock Barrier Mesh" },
    "gravnet": { cat: "placeable", mode: "ballistic", speed: 1900, grav: 980, label: "Deadlock GravNet" },
    "haunt": { cat: "recon", mode: "ballistic", speed: 2100, grav: 920, label: "Fade Haunt" },
    "prowler": { cat: "recon", mode: "ray", reach: 1500, label: "Fade Prowler" },
    "recon-bolt": { cat: "recon", mode: "ballistic", speed: 2950, grav: 620, label: "Sova Recon Bolt" },
    "zero-point": { cat: "recon", mode: "ballistic", speed: 2350, grav: 860, label: "KAY/O ZERO/point" },
    "dark-cover": { cat: "smoke", mode: "ray", reach: 2400, label: "Omen Dark Cover" },
    "stars": { cat: "smoke", mode: "ray", reach: 2600, label: "Astra Astral Star" },
    "nebula-dissipate": { cat: "smoke", mode: "ray", reach: 2400, label: "Astra Nebula" },
    "toxic-screen": { cat: "smoke", mode: "ray", reach: 2800, label: "Viper Toxic Screen" },
    "poison-cloud": { cat: "smoke", mode: "ballistic", speed: 1850, grav: 980, label: "Viper Poison Cloud" },
    "fast-lane": { cat: "smoke", mode: "ray", reach: 2200, label: "Neon Fast Lane" },
    "hot-hands": { cat: "stall", mode: "ballistic", speed: 1950, grav: 980, label: "Phoenix Hot Hands" },
    "snake-bite": { cat: "stall", mode: "ballistic", speed: 2150, grav: 940, label: "Viper Snake Bite" },
    "mosh-pit": { cat: "stall", mode: "ballistic", speed: 1850, grav: 980, label: "Gekko Mosh Pit" },
    "seize": { cat: "stall", mode: "ballistic", speed: 1950, grav: 980, label: "Fade Seize" },
    "fragment": { cat: "stall", mode: "ballistic", speed: 1850, grav: 980, label: "KAY/O FRAG/ment" },
    "shock-bolt": { cat: "stall", mode: "ballistic", speed: 2850, grav: 650, label: "Sova Shock Bolt" },
    "paint-shells": { cat: "stall", mode: "ballistic", speed: 1950, grav: 960, label: "Raze Paint Shells" },
    "curveball": { cat: "flash", mode: "ray", reach: 900, label: "Phoenix Curveball" },
    "relay-bolt": { cat: "flash", mode: "ray", reach: 2100, label: "Neon Relay Bolt" },
    "flash-drive": { cat: "flash", mode: "ballistic", speed: 1850, grav: 960, label: "KAY/O FLASH/drive" },
    "guiding-light": { cat: "flash", mode: "ray", reach: 1750, label: "Skye Guiding Light" },
    "paranoia": { cat: "flash", mode: "ray", reach: 2000, label: "Omen Paranoia" },
  };

  const CAT_COLORS = {
    placeable: "#10b981", // Emerald Sentinel Priority
    recon: "#38bdf8",     // Sky Cyan
    smoke: "#a78bfa",     // Tactical Violet
    stall: "#fb923c",     // Molotov Orange
    flash: "#facc15",     // Flash Gold
    mobility_other: "#64748b",
  };

  // Architectural Map Zone Schematics (Normalized [0..1] tactical callouts & lanes)
  const MAP_SCHEMATICS = {
    haven: {
      sites: [
        { label: "A SITE", x: 0.14, y: 0.68, w: 0.16, h: 0.16 },
        { label: "B SITE", x: 0.44, y: 0.56, w: 0.14, h: 0.14 },
        { label: "C SITE", x: 0.75, y: 0.66, w: 0.16, h: 0.16 },
      ],
      lanes: [
        { label: "A LONG", x: 0.18, y: 0.42 },
        { label: "A SEWER", x: 0.28, y: 0.48 },
        { label: "MID WINDOW", x: 0.49, y: 0.39 },
        { label: "GARAGE", x: 0.63, y: 0.48 },
        { label: "C LONG", x: 0.83, y: 0.41 },
        { label: "DEFENDER SPAWN", x: 0.50, y: 0.84 },
        { label: "ATTACKER SPAWN", x: 0.50, y: 0.15 },
      ],
    },
    pearl: {
      sites: [
        { label: "A SITE", x: 0.16, y: 0.66, w: 0.17, h: 0.16 },
        { label: "B SITE", x: 0.73, y: 0.67, w: 0.17, h: 0.16 },
      ],
      lanes: [
        { label: "A MAIN", x: 0.22, y: 0.42 },
        { label: "A ART", x: 0.36, y: 0.51 },
        { label: "MID PLAZA", x: 0.50, y: 0.46 },
        { label: "B LINK", x: 0.63, y: 0.56 },
        { label: "B LONG / PILLARS", x: 0.82, y: 0.38 },
        { label: "DEFENDER SPAWN", x: 0.50, y: 0.84 },
        { label: "ATTACKER SPAWN", x: 0.50, y: 0.15 },
      ],
    },
    ascent: {
      sites: [
        { label: "A SITE", x: 0.16, y: 0.67, w: 0.17, h: 0.16 },
        { label: "B SITE", x: 0.73, y: 0.65, w: 0.17, h: 0.16 },
      ],
      lanes: [
        { label: "A MAIN", x: 0.21, y: 0.44 },
        { label: "A TREE", x: 0.34, y: 0.57 },
        { label: "MID COURTYARD", x: 0.50, y: 0.47 },
        { label: "MARKET", x: 0.63, y: 0.58 },
        { label: "B MAIN", x: 0.81, y: 0.43 },
      ],
    },
  };

  const state = {
    seriesList: [],
    currentSeries: null,
    selectedGameIdx: 0,
    teamFilter: "all",       // all | opp | c9
    sideFilter: "all",       // all | defender | attacker
    catFilter: "placeable",  // all | placeable | recon | smoke | stall | flash | snipers_only
    phaseFilter: "all",      // all | pre_barrier_setup | early_exec_0_15s | mid_round_15_45s | late_postplant_45s+
    showHeatmap: true,
    showAimRays: true,
    showSightlines: true,
    hoveredItem: null,
    renderedPoints: [],
    localApiAvailable: false,
    localApiSeries: [],
  };

  function classifyAbilityJS(id) {
    const aid = String(id || "unknown").toLowerCase();
    if (ABILITY_SPECS[aid]) return Object.assign({ id: aid }, ABILITY_SPECS[aid]);
    const pretty = aid.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    if (/(trap|wire|turret|alarm|rose|shear|sensor|trademark|cam)/.test(aid))
      return { id: aid, cat: "placeable", mode: "ray", reach: 1050, label: pretty };
    if (/(smoke|cloud|nebula|screen|cover|tide|ruse)/.test(aid))
      return { id: aid, cat: "smoke", mode: "ray", reach: 2200, label: pretty };
    if (/(recon|haunt|drone|dart|prowler)/.test(aid))
      return { id: aid, cat: "recon", mode: "ballistic", speed: 2200, grav: 850, label: pretty };
    if (/(flash|blind|bolt|stun|paranoia)/.test(aid))
      return { id: aid, cat: "flash", mode: "ray", reach: 1500, label: pretty };
    return { id: aid, cat: "mobility_other", mode: "ray", reach: 650, label: pretty };
  }

  function classifyZoneJS(nx, ny) {
    const col = nx < 0.36 ? "West / A-Side" : nx <= 0.64 ? "Mid / Central" : "East / C-B Side";
    const row = ny > 0.66 ? "North Deep" : ny >= 0.34 ? "Choke / Main" : "South Spawn";
    return `${col} · ${row}`;
  }

  function synthesizePlaybooksJS(series) {
    if (series.coach_playbooks && series.coach_playbooks.length) return series.coach_playbooks;
    const cards = [];
    const trapMap = new Map();
    series.utility_casts.forEach((c) => {
      if (c.category !== "placeable" || !c.side) return;
      const k = `${c.team_name}||${c.map_name}||${c.side}||${c.ability_label}||${c.zone}`;
      if (!trapMap.has(k)) trapMap.set(k, []);
      trapMap.get(k).push(c);
    });
    Array.from(trapMap.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 6)
      .forEach(([k, arr]) => {
        if (arr.length < 3) return;
        const [team, mp, side, lbl, zone] = k.split("||");
        const wr = ((100 * arr.filter((x) => x.round_won).length) / arr.length).toFixed(1);
        const prePct = Math.round((100 * arr.filter((x) => x.t_since_barrier_s <= 2.0).length) / arr.length);
        const isC9 = team.toLowerCase().includes("cloud9");
        cards.push({
          type: isC9 ? "self_scout_sentinel" : "opponent_sentinel_tell",
          badge: isC9 ? "C9 SELF-SCOUT AUDIT" : "SENTINEL TRAP HABIT",
          team,
          map: mp.toUpperCase(),
          side: side.toUpperCase(),
          title: `${team} anchors ${lbl} in ${zone} (${arr.length} casts)`,
          sample_size: arr.length,
          winrate_pct: Number(wr),
          confidence: arr.length >= 7 ? "HIGH" : "MEDIUM",
          evidence: `Placed ${arr.length}x on ${mp.toUpperCase()} (${side}), ${prePct}% committed pre-barrier. Converts ${wr}% of rounds when active.`,
          prescription: isC9
            ? `C9 Variation Alert: Shift ${lbl} angle/elevation after Round 4 — ${prePct}% pre-barrier repetition in ${zone} invites pre-aimed Shock Bolt / Nade.`
            : `Counter-Protocol: Clear ${zone} with early Shock Bolt / KAY/O FRAG/ment before 1:28, or fast-hit opposite site when ${arr[0].player_name} anchors here.`,
        });
      });

    const sniperMap = new Map();
    series.sniper_rounds.forEach((sr) => {
      const k = `${sr.team_name}||${sr.player_name}||${sr.weapon}`;
      if (!sniperMap.has(k)) sniperMap.set(k, []);
      sniperMap.get(k).push(sr);
    });
    Array.from(sniperMap.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 4)
      .forEach(([k, arr]) => {
        const [team, player, weapon] = k.split("||");
        const wr = ((100 * arr.filter((x) => x.round_won).length) / arr.length).toFixed(1);
        const handoffs = arr.filter((x) => x.handoff_from).length;
        const engs = series.sniper_engagements.filter((e) => e.player_name === player && e.weapon === weapon);
        const agg = engs.filter((e) => e.archetype === "aggressive_early_peek").length;
        const openPicks = engs.filter((e) => e.is_opening_pick).length;
        const zone = engs[0] ? engs[0].zone : "Primary Long Sightline";
        const isC9 = team.toLowerCase().includes("cloud9");
        cards.push({
          type: "sniper_profile",
          badge: isC9 ? `C9 ${weapon.toUpperCase()} AUDIT` : `${weapon.toUpperCase()} THREAT PROFILE`,
          team,
          map: "SERIES-WIDE",
          side: "DEF / ATK",
          title: `${player} (${team}) — ${arr.length} ${weapon.toUpperCase()} Rounds (${wr}% WR)`,
          sample_size: arr.length,
          winrate_pct: Number(wr),
          confidence: arr.length >= 4 ? "HIGH" : "SAMPLE-WATCH",
          evidence: `Deployed in ${arr.length} rounds (${handoffs} teammate rifle-to-sniper handoffs). ${engs.length} sightline engagements (${agg} aggressive <10.5s peeks, ${openPicks} opening picks) centered on ${zone}.`,
          prescription: isC9
            ? `Pair ${player}'s ${zone} hold with reactive flash/smoke cover against double-initiator clears.`
            : `Economy Trigger Alert: Expect ${player} ${weapon.toUpperCase()} at >= 4,900 bank or hero handoff. Jump-spot & smoke ${zone} before +5.5s post-barrier.`,
        });
      });

    series.coach_playbooks = cards;
    return cards;
  }

  // -------------------------------------------------------------------------
  // Client-Side `.jsonl.zst` Decompression & Full GRID + 5Hz Supplement Parser
  // -------------------------------------------------------------------------
  async function decodeFileLines(file) {
    const buf = new Uint8Array(await file.arrayBuffer());
    let textBytes = buf;
    if (file.name.endsWith(".zst") || (buf.length >= 4 && buf[0] === 0x28 && buf[1] === 0xb5 && buf[2] === 0x2f && buf[3] === 0xfd)) {
      if (!window.fzstd || typeof window.fzstd.decompress !== "function") {
        throw new Error("fzstd WebAssembly/JS decoder not loaded; connect internet once or use `python backend/skyline_engine.py --serve`.");
      }
      textBytes = window.fzstd.decompress(buf);
    }
    const text = new TextDecoder("utf-8").decode(textBytes);
    return text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  }

  async function parseLocalGridFiles(fileList) {
    const files = Array.from(fileList);
    let feedFile = files.find((f) => f.name.includes("events_") || f.name.includes("_grid"));
    let suppFile = files.find((f) => f !== feedFile);
    if (!feedFile && files.length === 1) feedFile = files[0];
    if (!feedFile) throw new Error("Select a GRID `events_{seriesId}_grid.jsonl.zst` file (plus optional `{seriesId}.jsonl.zst` supplement).");

    setStatusBanner(`Decompressing & streaming ${feedFile.name}${suppFile ? " + " + suppFile.name : ""} locally in browser RAM...`);
    await new Promise((r) => setTimeout(r, 30));

    const suppById = new Map();
    const suppQual = {};
    if (suppFile) {
      const sLines = await decodeFileLines(suppFile);
      for (const ln of sLines) {
        const row = JSON.parse(ln);
        suppQual[row.quality || "ok"] = (suppQual[row.quality || "ok"] || 0) + 1;
        if (row.in_grid && row.grid_event_id) suppById.set(String(row.grid_event_id), row);
      }
    }

    const fLines = await decodeFileLines(feedFile);
    const gamesInfo = new Map();
    const players = new Map();
    const teams = new Map();
    let curGameId = null;
    let curRound = 0;
    let freezeEndTs = null;
    const utility_casts = [];
    const sniper_rounds = [];
    const sniper_engagements = [];
    const roundWinners = new Map();
    const firstKillSeen = new Set();
    let activeSnipers = new Map();
    let droppedSnipers = [];
    let seriesId = feedFile.name.replace(/^events_/, "").replace(/_grid.*$/, "").replace(/\.jsonl.*$/, "");

    for (const ln of fLines) {
      const env = JSON.parse(ln);
      if (env.seriesId) seriesId = String(env.seriesId);
      const ts = env.occurredAt ? Date.parse(env.occurredAt) / 1000.0 : 0;
      for (const e of env.events || []) {
        const et = e.type || "";
        if (et === "player-!purchased-item") {
          const pid = String((e.actor || {}).id || "");
          activeSnipers.delete(pid);
          continue;
        }
        if (e.includesFullState && e.seriesState) {
          for (const g of e.seriesState.games || []) {
            const gid = String(g.id);
            const mp = g.map || {};
            for (const tm of g.teams || []) {
              teams.set(String(tm.id), tm.name || String(tm.id));
              for (const pl of tm.players || []) {
                const ch = ((pl.character || {}).id || (pl.character || {}).name || "unknown").toLowerCase();
                players.set(String(pl.id), { name: pl.name || String(pl.id), team_id: String(tm.id), team_name: tm.name || "", agent: ch });
              }
            }
            gamesInfo.set(gid, {
              game_id: gid,
              game_number: Number(g.sequenceNumber || gamesInfo.size + 1),
              map_name: String(mp.name || "unknown").toLowerCase(),
              bounds: mp.bounds || { min: { x: -5000, y: -5000 }, max: { x: 8000, y: 8000 } },
              teams: (g.teams || []).map((t) => ({ team_id: String(t.id), team_name: t.name || "", score: Number(t.score || 0), side: t.side || "" })),
            });
            if (!g.finished) curGameId = gid;
          }
        }
        if (et === "series-started-game") {
          curGameId = String((e.target || {}).id || curGameId || "");
          curRound = 0;
        } else if (et === "game-started-round") {
          curGameId = String((e.actor || {}).id || curGameId || "");
          curRound = Number(((e.target || {}).state || {}).sequenceNumber || curRound + 1);
          freezeEndTs = null;
          activeSnipers = new Map();
          droppedSnipers = [];
        } else if (et === "round-ended-freezetime") {
          freezeEndTs = ts;
          activeSnipers = new Map();
          if (e.includesFullState && e.seriesState) {
            const glist = e.seriesState.games || [];
            const ag = glist.find((gg) => String(gg.id) === curGameId) || glist[glist.length - 1];
            if (ag) {
              curGameId = String(ag.id);
              for (const tm of ag.teams || []) {
                const tid = String(tm.id);
                const tLoad = (tm.players || []).reduce((a, p) => a + Number(p.loadoutValue || 0), 0);
                for (const pl of tm.players || []) {
                  const pid = String(pl.id);
                  const items = ((pl.inventory || {}).items) || [];
                  for (const it of items) {
                    const iid = String(it.id || "").toLowerCase();
                    if (iid === "operator" || iid === "odin") {
                      const rec = {
                        game_id: curGameId,
                        round: curRound,
                        player_id: pid,
                        player_name: pl.name || pid,
                        agent: String(((pl.character || {}).id || "unknown")).toLowerCase(),
                        team_id: tid,
                        team_name: tm.name || teams.get(tid) || tid,
                        side: tm.side || "",
                        weapon: iid,
                        player_money_after: Number(pl.money || 0),
                        player_loadout: Number(pl.loadoutValue || 0),
                        team_loadout: tLoad,
                        econ_tier: tLoad < 17500 ? "half_buy" : "full_buy",
                        handoff_from: null,
                      };
                      activeSnipers.set(pid, rec);
                      sniper_rounds.push(rec);
                    }
                  }
                }
              }
            }
          }
        } else if (et === "player-dropped-item") {
          const iid = String((e.target || {}).id || "").toLowerCase();
          if (iid === "operator" || iid === "odin") {
            const pid = String((e.actor || {}).id || "");
            droppedSnipers.push({ weapon: iid, from_pid: pid, from_name: (players.get(pid) || {}).name || pid });
          }
        } else if (et === "player-pickedUp-item") {
          const iid = String((e.target || {}).id || "").toLowerCase();
          if ((iid === "operator" || iid === "odin") && curGameId) {
            const pid = String((e.actor || {}).id || "");
            const pinfo = players.get(pid) || {};
            const donor = droppedSnipers.slice().reverse().find((d) => d.weapon === iid && d.from_pid !== pid);
            if (!activeSnipers.has(pid)) {
              const rec = {
                game_id: curGameId,
                round: curRound,
                player_id: pid,
                player_name: pinfo.name || pid,
                agent: pinfo.agent || "unknown",
                team_id: pinfo.team_id || "",
                team_name: pinfo.team_name || "",
                side: ((e.actor || {}).state || {}).side || "",
                weapon: iid,
                team_loadout: 20000,
                econ_tier: "handoff_or_scavenge",
                handoff_from: donor ? donor.from_name : "ground_scavenge",
              };
              activeSnipers.set(pid, rec);
              sniper_rounds.push(rec);
            } else if (donor) {
              activeSnipers.get(pid).handoff_from = donor.from_name;
            }
          }
        } else if (et === "player-used-ability" && curGameId) {
          const eid = String(e.id || "");
          const pid = String((e.actor || {}).id || "");
          const astate = (e.actor || {}).state || {};
          const abilId = String((e.target || {}).id || "").toLowerCase();
          const spec = classifyAbilityJS(abilId);
          const pinfo = players.get(pid) || {};
          const ginfo = gamesInfo.get(curGameId) || {};
          const b = ginfo.bounds || { min: { x: -5000, y: -5000 }, max: { x: 8000, y: 8000 } };

          let cPos = null, vAim = { x: 0, y: 0, z: 0 }, vel = { x: 0, y: 0, z: 0 }, has3d = false, qual = "grid_2d_fallback";
          const srow = suppById.get(eid);
          if (srow) {
            qual = srow.quality || "ok";
            let chosen = srow.interpolated;
            if (qual === "gap_exceeded") {
              const cands = [srow.frame_before, srow.frame_after].filter((f) => f && f.position && f.view);
              chosen = cands.sort((a, b2) => Math.abs(a.offset_ms) - Math.abs(b2.offset_ms))[0];
            }
            if (chosen && chosen.position && chosen.view) {
              cPos = chosen.position;
              vAim = chosen.view;
              vel = chosen.velocity || vel;
              has3d = true;
            }
          }
          if (!cPos) {
            const rp = (astate.game || {}).position || astate.position;
            if (!rp || rp.x == null) continue;
            cPos = { x: Number(rp.x), y: Number(rp.y), z: 0 };
          }

          let lx = cPos.x, ly = cPos.y;
          if (has3d) {
            const vn = Math.hypot(vAim.x, vAim.y, vAim.z) || 1;
            const vx = vAim.x / vn, vy = vAim.y / vn, vz = vAim.z / vn;
            if (spec.mode === "ballistic") {
              const spd = spec.speed || 1900, grav = spec.grav || 960;
              const ivx = spd * vx + 0.32 * Number(vel.x || 0);
              const ivy = spd * vy + 0.32 * Number(vel.y || 0);
              const ivz = spd * vz;
              const tf = Math.max(0.18, Math.min(2.85, (ivz + Math.sqrt(Math.max(0, ivz * ivz + 2 * grav * 64))) / grav));
              lx = cPos.x + ivx * tf;
              ly = cPos.y + ivy * tf;
            } else {
              const reach = spec.reach || 1100;
              const tr = vz < -0.065 ? Math.min(reach, Math.max(110, 64 / -vz)) : reach * 0.78;
              lx = cPos.x + vx * tr;
              ly = cPos.y + vy * tr;
            }
            lx = Math.max(b.min.x + 80, Math.min(b.max.x - 80, lx));
            ly = Math.max(b.min.y + 80, Math.min(b.max.y - 80, ly));
          }

          const tBar = freezeEndTs != null ? Number((ts - freezeEndTs).toFixed(1)) : -1;
          const phase = tBar < 0 ? "pre_barrier_setup" : tBar <= 15 ? "early_exec_0_15s" : tBar <= 45 ? "mid_round_15_45s" : "late_postplant_45s+";
          utility_casts.push({
            event_id: eid,
            game_id: curGameId,
            map_name: ginfo.map_name || "unknown",
            round: curRound,
            player_id: pid,
            player_name: astate.name || pinfo.name || pid,
            team_id: String(astate.teamId || pinfo.team_id || ""),
            team_name: teams.get(String(astate.teamId || "")) || pinfo.team_name || "",
            side: astate.side || "",
            agent: pinfo.agent || "unknown",
            ability: abilId,
            ability_label: spec.label,
            category: spec.cat,
            t_since_barrier_s: tBar,
            phase,
            cast_x: cPos.x,
            cast_y: cPos.y,
            land_x: lx,
            land_y: ly,
            throw_dist_m: Number((Math.hypot(lx - cPos.x, ly - cPos.y) / 100).toFixed(2)),
            has_3d_ray: has3d,
            quality: qual,
            damage_verified: false,
          });
        } else if ((et === "player-damaged-player" || et === "player-killed-player") && curGameId) {
          const astate = (e.actor || {}).state || {};
          const tstate = (e.target || {}).state || {};
          const pid = String((e.actor || {}).id || "");
          const pinfo = players.get(pid) || {};
          const sp = (astate.game || {}).position || astate.position;
          const vp = (tstate.game || {}).position || tstate.position;
          const srcs = (((astate.round || {}).damageDealtSources) || []).map((s) => String(((s.source || {}).name || "")).toLowerCase());
          const isKill = et === "player-killed-player";
          const rk = `${curGameId}:${curRound}`;
          let isOpen = false;
          if (isKill && !firstKillSeen.has(rk)) {
            firstKillSeen.add(rk);
            isOpen = true;
          }
          const weap = srcs.includes("operator") ? "operator" : srcs.includes("odin") ? "odin" : (isKill && activeSnipers.has(pid) ? activeSnipers.get(pid).weapon : null);
          if (weap && sp && vp && sp.x != null && vp.x != null) {
            const tEng = freezeEndTs != null ? Number((ts - freezeEndTs).toFixed(1)) : 15;
            sniper_engagements.push({
              game_id: curGameId,
              map_name: (gamesInfo.get(curGameId) || {}).map_name || "unknown",
              round: curRound,
              player_id: pid,
              player_name: astate.name || pinfo.name || pid,
              team_id: String(astate.teamId || pinfo.team_id || ""),
              team_name: teams.get(String(astate.teamId || "")) || pinfo.team_name || "",
              side: astate.side || "",
              agent: pinfo.agent || "unknown",
              weapon: weap,
              is_kill: isKill,
              is_opening_pick: isOpen,
              t_since_barrier_s: tEng,
              archetype: tEng < 10.5 ? "aggressive_early_peek" : tEng <= 25 ? "standard_angle_hold" : "passive_pixel_or_retake",
              shooter_x: Number(sp.x),
              shooter_y: Number(sp.y),
              target_x: Number(vp.x),
              target_y: Number(vp.y),
              sightline_len_m: Number((Math.hypot(vp.x - sp.x, vp.y - sp.y) / 100).toFixed(2)),
            });
          }
        } else if (et === "team-won-round" && curGameId) {
          roundWinners.set(`${curGameId}:${curRound}`, String((e.actor || {}).id || ""));
        }
      }
    }

    const games = Array.from(gamesInfo.values());
    utility_casts.forEach((c) => {
      const g = gamesInfo.get(c.game_id);
      const b = (g && g.bounds) || { min: { x: -5000, y: -5000 }, max: { x: 8000, y: 8000 } };
      const sx = Math.max(1, b.max.x - b.min.x), sy = Math.max(1, b.max.y - b.min.y);
      c.cast_nx = (c.cast_x - b.min.x) / sx;
      c.cast_ny = (c.cast_y - b.min.y) / sy;
      c.land_nx = (c.land_x - b.min.x) / sx;
      c.land_ny = (c.land_y - b.min.y) / sy;
      c.zone = classifyZoneJS(c.land_nx, c.land_ny);
      c.round_won = roundWinners.get(`${c.game_id}:${c.round}`) === c.team_id;
    });
    sniper_rounds.forEach((sr) => {
      sr.round_won = roundWinners.get(`${sr.game_id}:${sr.round}`) === sr.team_id;
    });
    sniper_engagements.forEach((se) => {
      const g = gamesInfo.get(se.game_id);
      const b = (g && g.bounds) || { min: { x: -5000, y: -5000 }, max: { x: 8000, y: 8000 } };
      const sx = Math.max(1, b.max.x - b.min.x), sy = Math.max(1, b.max.y - b.min.y);
      se.shooter_nx = (se.shooter_x - b.min.x) / sx;
      se.shooter_ny = (se.shooter_y - b.min.y) / sy;
      se.target_nx = (se.target_x - b.min.x) / sx;
      se.target_ny = (se.target_y - b.min.y) / sy;
      se.zone = classifyZoneJS(se.shooter_nx, se.shooter_ny);
      se.round_won = roundWinners.get(`${se.game_id}:${se.round}`) === se.team_id;
    });

    const teamNames = Array.from(teams.values());
    const parsedSeries = {
      series_id: seriesId,
      is_synthetic: false,
      meta: {
        series_id: seriesId,
        event: "Local GRID `.jsonl.zst` Stream (Zero Upload)",
        stage: suppFile ? "GRID + 5Hz 3D Spatial Supplement Joined" : "GRID Event Stream",
        teams: teamNames.join(" vs ") || `Series ${seriesId}`,
      },
      games,
      summary: {
        total_maps: games.length,
        total_rounds: roundWinners.size,
        total_utility_casts: utility_casts.length,
        placeable_sentinel_casts: utility_casts.filter((c) => c.category === "placeable").length,
        supplement_3d_joined: utility_casts.filter((c) => c.has_3d_ray).length,
        supplement_qualities: suppQual,
        sniper_deployments: sniper_rounds.length,
        sniper_handoffs: sniper_rounds.filter((s) => s.handoff_from).length,
        sniper_engagements: sniper_engagements.length,
      },
      utility_casts,
      sniper_rounds,
      sniper_engagements,
    };
    synthesizePlaybooksJS(parsedSeries);
    return parsedSeries;
  }

  // -------------------------------------------------------------------------
  // Rendering: HiDPI Tactical Map Canvas, KPIs, Sniper Table & Coach Playbook
  // -------------------------------------------------------------------------
  function setStatusBanner(msg, isLiveGrid) {
    const el = document.getElementById("dataSourceBadge");
    if (!el) return;
    el.textContent = msg;
    el.className = isLiveGrid ? "source-pill live-grid" : "source-pill sim-mode";
  }

  function getFilteredData() {
    const s = state.currentSeries;
    if (!s || !s.games.length) return { game: null, casts: [], snipers: [], sniperRounds: [] };
    const game = s.games[state.selectedGameIdx] || s.games[0];
    const matchTeam = (tname) => {
      const isC9 = String(tname || "").toLowerCase().includes("cloud9");
      if (state.teamFilter === "c9") return isC9;
      if (state.teamFilter === "opp") return !isC9;
      return true;
    };

    const casts = s.utility_casts.filter((c) => {
      if (c.game_id !== game.game_id) return false;
      if (state.catFilter === "snipers_only") return false;
      if (state.catFilter !== "all" && c.category !== state.catFilter) return false;
      if (state.sideFilter !== "all" && c.side !== state.sideFilter) return false;
      if (state.phaseFilter !== "all" && c.phase !== state.phaseFilter) return false;
      return matchTeam(c.team_name);
    });

    const snipers = s.sniper_engagements.filter((se) => {
      if (se.game_id !== game.game_id) return false;
      if (state.sideFilter !== "all" && se.side !== state.sideFilter) return false;
      return matchTeam(se.team_name);
    });

    const sniperRounds = s.sniper_rounds.filter((sr) => sr.game_id === game.game_id && matchTeam(sr.team_name));
    return { game, casts, snipers, sniperRounds };
  }

  function drawTacticalCanvas() {
    const canvas = document.getElementById("tacticalCanvas");
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(520, Math.floor(rect.width));
    const H = Math.max(460, Math.floor(rect.height));
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);

    // Background tactical radar grid
    ctx.fillStyle = "#07101d";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
    ctx.lineWidth = 1;
    const step = 42;
    for (let x = step; x < W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = step; y < H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const { game, casts, snipers } = getFilteredData();
    if (!game) {
      ctx.restore();
      return;
    }

    const pad = 38;
    const toPx = (nx, ny) => ({
      x: pad + Math.min(1, Math.max(0, nx)) * (W - 2 * pad),
      y: H - pad - Math.min(1, Math.max(0, ny)) * (H - 2 * pad),
    });

    // Map architectural zones & callouts
    const schem = MAP_SCHEMATICS[game.map_name] || {
      sites: [
        { label: "A SITE", x: 0.16, y: 0.66, w: 0.16, h: 0.16 },
        { label: "B SITE", x: 0.72, y: 0.66, w: 0.16, h: 0.16 },
      ],
      lanes: [
        { label: "WEST CHOKE", x: 0.22, y: 0.45 },
        { label: "MID CENTRAL", x: 0.50, y: 0.48 },
        { label: "EAST CHOKE", x: 0.79, y: 0.45 },
      ],
    };

    // Quadrant guide lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
    ctx.setLineDash([4, 6]);
    [0.36, 0.64].forEach((qx) => {
      const p1 = toPx(qx, 0), p2 = toPx(qx, 1);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    });
    [0.34, 0.66].forEach((qy) => {
      const p1 = toPx(0, qy), p2 = toPx(1, qy);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    });
    ctx.setLineDash([]);

    schem.sites.forEach((st) => {
      const tl = toPx(st.x, st.y + st.h);
      const br = toPx(st.x + st.w, st.y);
      ctx.fillStyle = "rgba(0, 174, 239, 0.08)";
      ctx.strokeStyle = "rgba(0, 174, 239, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      ctx.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y);
      ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.fillText(st.label, tl.x + 8, tl.y + 16);
    });

    schem.lanes.forEach((ln) => {
      const p = toPx(ln.x, ln.y);
      ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(ln.label, p.x, p.y);
    });
    ctx.textAlign = "left";

    // Layer 1: Gaussian KDE Landing Density Heatmap
    if (state.showHeatmap && casts.length > 0) {
      casts.forEach((c) => {
        const lp = toPx(c.land_nx, c.land_ny);
        const col = CAT_COLORS[c.category] || "#38bdf8";
        const grad = ctx.createRadialGradient(lp.x, lp.y, 2, lp.x, lp.y, 34);
        grad.addColorStop(0, col + "44");
        grad.addColorStop(0.55, col + "19");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 34, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    state.renderedPoints = [];

    // Layer 2: 3D Caster -> Reconstructed Landing Aim-Ray Vectors & Placement Nodes
    casts.forEach((c) => {
      const cp = toPx(c.cast_nx, c.cast_ny);
      const lp = toPx(c.land_nx, c.land_ny);
      const col = CAT_COLORS[c.category] || "#38bdf8";

      if (state.showAimRays && c.has_3d_ray && Math.hypot(lp.x - cp.x, lp.y - cp.y) > 5) {
        ctx.strokeStyle = col + "88";
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(cp.x, cp.y);
        ctx.lineTo(lp.x, lp.y);
        ctx.stroke();

        // Caster origin ring
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Reconstructed placement diamond / marker
      ctx.fillStyle = col;
      ctx.beginPath();
      if (c.category === "placeable") {
        const r = 4.6;
        ctx.moveTo(lp.x, lp.y - r);
        ctx.lineTo(lp.x + r, lp.y);
        ctx.lineTo(lp.x, lp.y + r);
        ctx.lineTo(lp.x - r, lp.y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.arc(lp.x, lp.y, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (c.damage_verified) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 6.4, 0, Math.PI * 2);
        ctx.stroke();
      }

      state.renderedPoints.push({ x: lp.x, y: lp.y, kind: "cast", data: c });
    });

    // Layer 3: Operator & Odin Lethal Sightline Vectors
    if (state.showSightlines || state.catFilter === "snipers_only") {
      snipers.forEach((se) => {
        const sp = toPx(se.shooter_nx, se.shooter_ny);
        const tp = toPx(se.target_nx, se.target_ny);
        const isAgg = se.archetype === "aggressive_early_peek";
        const beamCol = se.weapon === "odin" ? "#f59e0b" : isAgg ? "#f43f5e" : "#fb7185";

        ctx.save();
        ctx.strokeStyle = beamCol;
        ctx.lineWidth = se.is_opening_pick ? 2.6 : 1.9;
        ctx.setLineDash(se.weapon === "odin" ? [3, 4] : [8, 4]);
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(tp.x, tp.y);
        ctx.stroke();
        ctx.restore();

        // Shooter setup crosshair
        ctx.fillStyle = beamCol;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#08111f";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Victim impact X
        ctx.strokeStyle = "#ffe4e6";
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(tp.x - 4, tp.y - 4); ctx.lineTo(tp.x + 4, tp.y + 4);
        ctx.moveTo(tp.x + 4, tp.y - 4); ctx.lineTo(tp.x - 4, tp.y + 4);
        ctx.stroke();

        state.renderedPoints.push({ x: sp.x, y: sp.y, kind: "sniper", data: se });
      });
    }

    // Top-left map HUD overlay
    ctx.fillStyle = "rgba(8, 15, 28, 0.86)";
    ctx.fillRect(12, 10, 315, 44);
    ctx.strokeStyle = "rgba(0, 174, 239, 0.45)";
    ctx.strokeRect(12, 10, 315, 44);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "800 13px 'Inter', sans-serif";
    ctx.fillText(`MAP ${game.game_number}: ${game.map_name.toUpperCase()}`, 22, 28);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 11px 'JetBrains Mono', monospace";
    const scoreTxt = game.teams.map((t) => `${t.team_name} (${t.score})`).join(" vs ");
    ctx.fillText(`${scoreTxt} · n=${casts.length} casts · ${snipers.length} sightlines`, 22, 45);

    ctx.restore();
  }

  function renderDashboardPanels() {
    const s = state.currentSeries;
    if (!s) return;
    synthesizePlaybooksJS(s);
    const { game, casts, snipers, sniperRounds } = getFilteredData();

    // Update KPI Cards
    document.getElementById("kpiTotalCasts").textContent = s.summary.total_utility_casts.toLocaleString();
    document.getElementById("kpiSentinelCasts").textContent = s.summary.placeable_sentinel_casts.toLocaleString();
    const joinPct = s.summary.total_utility_casts
      ? Math.round((100 * s.summary.supplement_3d_joined) / s.summary.total_utility_casts)
      : 0;
    document.getElementById("kpi3dJoin").textContent = `${joinPct}% (${s.summary.supplement_3d_joined.toLocaleString()})`;
    document.getElementById("kpiSniperStats").textContent = `${s.summary.sniper_deployments} Buys · ${s.summary.sniper_engagements} Sightlines`;

    // Map Tabs
    const tabsEl = document.getElementById("mapTabs");
    tabsEl.innerHTML = "";
    s.games.forEach((g, idx) => {
      const btn = document.createElement("button");
      btn.className = idx === state.selectedGameIdx ? "map-tab active" : "map-tab";
      btn.textContent = `G${g.game_number}: ${g.map_name.toUpperCase()} (${g.teams.map((t) => t.score).join("-")})`;
      btn.onclick = () => {
        state.selectedGameIdx = idx;
        renderDashboardPanels();
      };
      tabsEl.appendChild(btn);
    });

    // Top Placeable & Utility Cluster Breakdown for Active Map
    const clusterEl = document.getElementById("utilityClusterList");
    const grp = new Map();
    casts.forEach((c) => {
      const k = `${c.team_name}||${c.ability_label}||${c.category}||${c.zone}`;
      if (!grp.has(k)) grp.set(k, { count: 0, wins: 0, distSum: 0, verified: 0 });
      const o = grp.get(k);
      o.count++;
      if (c.round_won) o.wins++;
      o.distSum += Number(c.throw_dist_m || 0);
      if (c.damage_verified) o.verified++;
    });
    const topClusters = Array.from(grp.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 7);

    clusterEl.innerHTML = topClusters.length
      ? topClusters
          .map(([k, v]) => {
            const [team, abil, cat, zone] = k.split("||");
            const wr = Math.round((100 * v.wins) / v.count);
            const avgM = (v.distSum / v.count).toFixed(1);
            const col = CAT_COLORS[cat] || "#38bdf8";
            return `<div class="cluster-row">
              <div>
                <span class="cat-dot" style="background:${col}"></span>
                <strong>${abil}</strong> <span class="muted">(${team})</span>
                <div class="zone-sub">${zone} · Avg 3D Proj: ${avgM}m${v.verified ? ` · ✓ ${v.verified} Dmg-Calibrated` : ""}</div>
              </div>
              <div class="cluster-metrics">
                <span class="sample-pill">n=${v.count}</span>
                <span class="wr-pill ${wr >= 52 ? "good" : "warn"}">${wr}% WR</span>
              </div>
            </div>`;
          })
          .join("")
      : `<div class="empty-note">No utility casts match the current filter on this map.</div>`;

    // Operator & Odin Economy + Archetype Profiler
    const aggCnt = snipers.filter((e) => e.archetype === "aggressive_early_peek").length;
    const stdCnt = snipers.filter((e) => e.archetype === "standard_angle_hold").length;
    const pasCnt = snipers.filter((e) => e.archetype === "passive_pixel_or_retake").length;
    const totEng = Math.max(1, snipers.length);

    document.getElementById("archBars").innerHTML = `
      <div class="arch-row"><span>Aggressive Early-Peek (&lt;10.5s)</span><strong>${aggCnt} (${Math.round((100 * aggCnt) / totEng)}%)</strong></div>
      <div class="bar-track"><div class="bar-fill crimson" style="width:${(100 * aggCnt) / totEng}%"></div></div>
      <div class="arch-row"><span>Standard Angle Hold (10.5–25s)</span><strong>${stdCnt} (${Math.round((100 * stdCnt) / totEng)}%)</strong></div>
      <div class="bar-track"><div class="bar-fill sky" style="width:${(100 * stdCnt) / totEng}%"></div></div>
      <div class="arch-row"><span>Passive Pixel / Retake (&gt;25s)</span><strong>${pasCnt} (${Math.round((100 * pasCnt) / totEng)}%)</strong></div>
      <div class="bar-track"><div class="bar-fill amber" style="width:${(100 * pasCnt) / totEng}%"></div></div>
    `;

    const sRowsByPlayer = new Map();
    sniperRounds.forEach((sr) => {
      const k = `${sr.player_name} (${sr.team_name})||${sr.weapon.toUpperCase()}`;
      if (!sRowsByPlayer.has(k)) sRowsByPlayer.set(k, { rds: 0, wins: 0, handoffs: 0, minTeamLoad: 99999 });
      const o = sRowsByPlayer.get(k);
      o.rds++;
      if (sr.round_won) o.wins++;
      if (sr.handoff_from) o.handoffs++;
      if (sr.team_loadout && sr.team_loadout < o.minTeamLoad) o.minTeamLoad = sr.team_loadout;
    });

    document.getElementById("sniperTableBody").innerHTML = sRowsByPlayer.size
      ? Array.from(sRowsByPlayer.entries())
          .sort((a, b) => b[1].rds - a[1].rds)
          .map(([k, o]) => {
            const [pl, wp] = k.split("||");
            const wr = Math.round((100 * o.wins) / o.rds);
            return `<tr>
              <td><strong>${pl}</strong></td>
              <td><span class="wp-tag ${wp.toLowerCase()}">${wp}</span></td>
              <td>n=${o.rds}</td>
              <td>${o.minTeamLoad < 90000 ? o.minTeamLoad.toLocaleString() + " cr" : "Scavenge"}</td>
              <td>${o.handoffs}x</td>
              <td><strong>${wr}%</strong></td>
            </tr>`;
          })
          .join("")
      : `<tr><td colspan="6" class="empty-note">No Operator/Odin deployments on this map filter.</td></tr>`;

    // Coach Anti-Strat & Self-Scouting Playbook Cards
    const pbEl = document.getElementById("playbookGrid");
    pbEl.innerHTML = (s.coach_playbooks || [])
      .map((c) => {
        const isSelf = c.badge.includes("C9");
        return `<div class="playbook-card ${isSelf ? "self-scout" : "anti-strat"}">
          <div class="pb-top">
            <span class="pb-badge ${isSelf ? "c9" : "opp"}">${c.badge}</span>
            <span class="pb-meta">${c.map} · ${c.side} · <b>n=${c.sample_size}</b> · <b>${c.winrate_pct}% WR</b> (${c.confidence})</span>
          </div>
          <h4>${c.title}</h4>
          <p class="pb-ev">${c.evidence}</p>
          <div class="pb-rx">${c.prescription}</div>
        </div>`;
      })
      .join("");

    drawTacticalCanvas();
  }

  function exportCoachBriefing() {
    const s = state.currentSeries;
    if (!s) return;
    const lines = [
      `# C9 SKYLINE — Pre-Match Tactical Scouting & Anti-Strat Briefing`,
      `- **Series:** ${s.meta.teams || s.series_id} (${s.meta.event || ""})`,
      `- **Maps Analyzed:** ${s.summary.total_maps} | **Rounds:** ${s.summary.total_rounds} | **3D Ray-Cast Utility Joins:** ${s.summary.supplement_3d_joined}/${s.summary.total_utility_casts}`,
      `- **Placeable Sentinel Setups:** ${s.summary.placeable_sentinel_casts} | **Operator/Odin Deployments:** ${s.summary.sniper_deployments} (${s.summary.sniper_engagements} sightlines)`,
      ``,
      `## Evidence-Backed Coach Action Items`,
      ...(s.coach_playbooks || []).map(
        (c, i) =>
          `### ${i + 1}. [${c.badge}] ${c.title}\n- **Sample Size:** n=${c.sample_size} | **Conversion Winrate:** ${c.winrate_pct}% | **Confidence:** ${c.confidence}\n- **Telemetry Evidence:** ${c.evidence}\n- **Coach Prescription:** ${c.prescription}\n`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `C9_SKYLINE_Coach_Briefing_${s.series_id}.md`;
    a.click();
  }

  function loadSeriesObject(seriesObj) {
    state.currentSeries = seriesObj;
    state.selectedGameIdx = 0;
    setStatusBanner(
      seriesObj.is_synthetic
        ? `SIMULATION MODE · ${seriesObj.meta.teams} (Zero Proprietary Data Bundled)`
        : `LIVE GRID 5Hz TELEMETRY · ${seriesObj.meta.teams} (Decoded Locally)`,
      !seriesObj.is_synthetic
    );
    renderDashboardPanels();
  }

  async function probeLocalPythonBridge() {
    try {
      const resp = await fetch("http://127.0.0.1:8765/api/series", { mode: "cors" });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data && Array.isArray(data.series) && data.series.length) {
        state.localApiAvailable = true;
        state.localApiSeries = data.series;
        const sel = document.getElementById("seriesSelect");
        const grp = document.createElement("optgroup");
        grp.label = "Local STL_DATA_DIR Matches (Python Bridge Connected!)";
        data.series.slice(0, 35).forEach((sr) => {
          const opt = document.createElement("option");
          opt.value = `local:${sr.series_id}`;
          opt.textContent = `${sr.downloaded_locally ? "🟢 " : "⚪ "}[${sr.series_id}] ${sr.teams} — ${sr.event}`;
          grp.appendChild(opt);
        });
        sel.prepend(grp);
      }
    } catch (_) {
      // Running standalone on GitHub Pages; drag & drop `.jsonl.zst` remains 100% active.
    }
  }

  function initUI() {
    state.seriesList = (window.SKYLINE_SYNTHETIC_SERIES || []).slice();
    const sel = document.getElementById("seriesSelect");
    state.seriesList.forEach((sr, idx) => {
      const opt = document.createElement("option");
      opt.value = `sim:${idx}`;
      opt.textContent = `[SYNTHETIC DEMO] ${sr.meta.teams} (${sr.games.map((g) => g.map_name.toUpperCase()).join(", ")})`;
      sel.appendChild(opt);
    });

    sel.onchange = async () => {
      const v = sel.value;
      if (v.startsWith("sim:")) {
        loadSeriesObject(state.seriesList[Number(v.split(":")[1])]);
      } else if (v.startsWith("custom:")) {
        loadSeriesObject(state.seriesList[Number(v.split(":")[1])]);
      } else if (v.startsWith("local:")) {
        const sid = v.split(":")[1];
        setStatusBanner(`Streaming real GRID series ${sid} from local STL_DATA_DIR...`, true);
        const r = await fetch(`http://127.0.0.1:8765/api/series/${sid}`);
        const js = await r.json();
        if (js.error) {
          alert(js.error);
          return;
        }
        js.is_synthetic = false;
        loadSeriesObject(js);
      }
    };

    // Filter bindings
    const bindSelect = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.onchange = () => { state[key] = el.value; renderDashboardPanels(); };
    };
    bindSelect("teamFilter", "teamFilter");
    bindSelect("sideFilter", "sideFilter");
    bindSelect("catFilter", "catFilter");
    bindSelect("phaseFilter", "phaseFilter");

    const bindCheck = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.onchange = () => { state[key] = el.checked; drawTacticalCanvas(); };
    };
    bindCheck("chkHeatmap", "showHeatmap");
    bindCheck("chkAimRays", "showAimRays");
    bindCheck("chkSightlines", "showSightlines");

    document.getElementById("btnExportBrief").onclick = exportCoachBriefing;

    // Local `.jsonl.zst` File Input & Drag-and-Drop Zone
    const fileInput = document.getElementById("zstFileInput");
    const dropZone = document.getElementById("dropZone");
    const handleFiles = async (fl) => {
      try {
        const parsed = await parseLocalGridFiles(fl);
        const idx = state.seriesList.length;
        state.seriesList.push(parsed);
        const opt = document.createElement("option");
        opt.value = `custom:${idx}`;
        opt.textContent = `🟢 [LOCAL .ZST] ${parsed.meta.teams} (${parsed.series_id})`;
        sel.prepend(opt);
        sel.value = `custom:${idx}`;
        loadSeriesObject(parsed);
      } catch (err) {
        alert("GRID .jsonl.zst parse error: " + err.message);
      }
    };

    fileInput.onchange = (ev) => { if (ev.target.files.length) handleFiles(ev.target.files); };
    dropZone.onclick = () => fileInput.click();
    window.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragging"); });
    window.addEventListener("dragleave", () => dropZone.classList.remove("dragging"));
    window.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragging");
      if (e.dataTransfer && e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    });

    // Interactive Canvas Hover Tooltip
    const canvas = document.getElementById("tacticalCanvas");
    const tip = document.getElementById("canvasTooltip");
    canvas.addEventListener("mousemove", (ev) => {
      const r = canvas.getBoundingClientRect();
      const mx = ev.clientX - r.left;
      const my = ev.clientY - r.top;
      let best = null, bestD = 14;
      for (const pt of state.renderedPoints) {
        const d = Math.hypot(pt.x - mx, pt.y - my);
        if (d < bestD) { bestD = d; best = pt; }
      }
      if (!best) {
        tip.style.display = "none";
        return;
      }
      tip.style.display = "block";
      tip.style.left = `${Math.min(r.width - 260, mx + 14)}px`;
      tip.style.top = `${Math.max(10, my - 18)}px`;
      if (best.kind === "cast") {
        const c = best.data;
        tip.innerHTML = `<strong>${c.ability_label}</strong> · R${c.round}<br>
          <span>${c.player_name} (${c.team_name} · ${c.side})</span><br>
          <span>Timing: <b>${c.t_since_barrier_s >= 0 ? "+" + c.t_since_barrier_s + "s" : c.t_since_barrier_s + "s (Setup)"}</b> · 3D Proj: <b>${c.throw_dist_m}m</b></span><br>
          <span>5Hz Quality: <b>${c.quality}</b>${c.damage_verified ? " · <b>✓ Damage Verified</b>" : ""}</span>`;
      } else {
        const se = best.data;
        tip.innerHTML = `<strong style="color:#fb7185">${se.weapon.toUpperCase()} SIGHTLINE</strong> · R${se.round}<br>
          <span>${se.player_name} (${se.team_name} · ${se.side})</span><br>
          <span>Engage: <b>+${se.t_since_barrier_s}s</b> (${se.archetype.replace(/_/g, " ")})</span><br>
          <span>Range: <b>${se.sightline_len_m}m</b>${se.is_opening_pick ? " · <b>★ OPENING PICK</b>" : ""}</span>`;
      }
    });
    canvas.addEventListener("mouseleave", () => { tip.style.display = "none"; });
    window.addEventListener("resize", drawTacticalCanvas);

    if (state.seriesList.length) loadSeriesObject(state.seriesList[0]);
    probeLocalPythonBridge();
  }

  window.addEventListener("DOMContentLoaded", initUI);
})();
