/**
 * C9 SKYLINE — 100% Synthetic Pro-Scrim Simulation Pack
 * -------------------------------------------------------------------------
 * LICENSE COMPLIANCE NOTICE:
 * Contains ZERO proprietary GRID or Cloud9 match records. All coordinates,
 * timings, economy curves, and player handles below are procedurally synthesized
 * tactical simulations so judges can test every visualization on GitHub Pages
 * immediately with zero data redistribution.
 *
 * To analyze real hackathon matches, drag & drop any local `.jsonl.zst` feed +
 * ability supplement from `stl-hackathon-2026-grid-starter` onto the browser
 * (decoded 100% locally in RAM via `fzstd`), or run `python backend/skyline_engine.py --serve`.
 */
(function () {
  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildSyntheticSeries(cfg) {
    const rng = mulberry32(cfg.seed);
    const games = [];
    const utility_casts = [];
    const sniper_rounds = [];
    const sniper_engagements = [];

    cfg.maps.forEach((m, gIdx) => {
      const gid = `${cfg.series_id}-g${gIdx + 1}`;
      const b = m.bounds;
      const spanX = b.max.x - b.min.x;
      const spanY = b.max.y - b.min.y;

      const toWorld = (nx, ny) => ({
        x: Math.round((b.min.x + nx * spanX) * 10) / 10,
        y: Math.round((b.min.y + ny * spanY) * 10) / 10,
      });

      const classifyZone = (nx, ny) => {
        const col = nx < 0.36 ? "West / A-Side" : nx <= 0.64 ? "Mid / Central" : "East / C-B Side";
        const row = ny > 0.66 ? "North Deep" : ny >= 0.34 ? "Choke / Main" : "South Spawn";
        return `${col} · ${row}`;
      };

      games.push({
        game_id: gid,
        game_number: gIdx + 1,
        map_name: m.name,
        bounds: b,
        teams: [
          { team_id: "t_c9", team_name: cfg.c9_team, score: m.c9_score, side: "defender" },
          { team_id: "t_opp", team_name: cfg.opp_team, score: m.opp_score, side: "attacker" },
        ],
      });

      const totalRounds = m.c9_score + m.opp_score;
      for (let r = 1; r <= totalRounds; r++) {
        const c9Side = r <= 12 ? "defender" : "attacker";
        const oppSide = c9Side === "defender" ? "attacker" : "defender";
        const c9Won = r % 23 === 0 ? true : rng() < m.c9_score / totalRounds;

        // Synthesize structured Sentinel Trap Setups, Recon/Smoke Defaults, and Ballistic Lineups
        m.templates.forEach((tpl) => {
          const teamIsC9 = tpl.team === "c9";
          const activeSide = teamIsC9 ? c9Side : oppSide;
          if (tpl.side !== "both" && tpl.side !== activeSide) return;
          if (rng() > tpl.prob) return;

          const jitterC = () => (rng() - 0.5) * tpl.spread;
          const jitterL = () => (rng() - 0.5) * (tpl.spread * 0.85);
          const cnx = Math.min(0.95, Math.max(0.05, tpl.cast_nx + jitterC()));
          const cny = Math.min(0.95, Math.max(0.05, tpl.cast_ny + jitterC()));
          const lnx = Math.min(0.96, Math.max(0.04, tpl.land_nx + jitterL()));
          const lny = Math.min(0.96, Math.max(0.04, tpl.land_ny + jitterL()));

          const cw = toWorld(cnx, cny);
          const lw = toWorld(lnx, lny);
          const dx = lw.x - cw.x;
          const dy = lw.y - cw.y;
          const distCm = Math.hypot(dx, dy) || 1;
          const vz = tpl.cat === "placeable" ? -0.14 : 0.36;
          const vnorm = Math.hypot(dx / distCm, dy / distCm, vz);

          const tBarrier = Math.round((tpl.t_base + (rng() - 0.5) * tpl.t_jitter) * 10) / 10;
          const phase =
            tBarrier < 0
              ? "pre_barrier_setup"
              : tBarrier <= 15
              ? "early_exec_0_15s"
              : tBarrier <= 45
              ? "mid_round_15_45s"
              : "late_postplant_45s+";

          const roundWon = teamIsC9 ? c9Won : !c9Won;
          const dmgVerified = (tpl.cat === "stall" || tpl.ability === "nanoswarm" || tpl.ability === "razorvine" || tpl.ability === "trapwire") && rng() < 0.42;

          utility_casts.push({
            event_id: `sim-${gid}-r${r}-${utility_casts.length}`,
            game_id: gid,
            map_name: m.name,
            round: r,
            player_id: tpl.player,
            player_name: tpl.player,
            team_id: teamIsC9 ? "t_c9" : "t_opp",
            team_name: teamIsC9 ? cfg.c9_team : cfg.opp_team,
            side: activeSide,
            agent: tpl.agent,
            ability: tpl.ability,
            ability_label: tpl.label,
            category: tpl.cat,
            t_since_barrier_s: tBarrier,
            phase: phase,
            cast_x: cw.x,
            cast_y: cw.y,
            cast_z: 120.0,
            aim_vx: Number(((dx / distCm) / vnorm).toFixed(4)),
            aim_vy: Number(((dy / distCm) / vnorm).toFixed(4)),
            aim_vz: Number((vz / vnorm).toFixed(4)),
            land_x: lw.x,
            land_y: lw.y,
            cast_nx: Number(cnx.toFixed(4)),
            cast_ny: Number(cny.toFixed(4)),
            land_nx: Number(lnx.toFixed(4)),
            land_ny: Number(lny.toFixed(4)),
            throw_dist_m: Number((distCm / 100).toFixed(2)),
            zone: classifyZone(lnx, lny),
            has_3d_ray: true,
            quality: "ok",
            precision_weight: 1.0,
            round_won: roundWon,
            damage_verified: dmgVerified,
          });
        });

        // Synthesize Operator & Odin Economy, Teammate Handoffs & Sightline Vectors
        if (r !== 1 && r !== 13 && r !== 2 && r !== 14) {
          m.snipers.forEach((sp) => {
            const teamIsC9 = sp.team === "c9";
            const activeSide = teamIsC9 ? c9Side : oppSide;
            if (sp.side !== "both" && sp.side !== activeSide) return;
            if (rng() > sp.prob) return;

            const isForceBonus = r === 3 || r === 15 || rng() < 0.24;
            const teamLoadout = isForceBonus ? 14800 + Math.round(rng() * 2400) : 20400 + Math.round(rng() * 3800);
            const handoffFrom = rng() < sp.handoff_rate ? sp.donor : null;
            const roundWon = teamIsC9 ? c9Won : !c9Won;

            sniper_rounds.push({
              game_id: gid,
              round: r,
              player_id: sp.player,
              player_name: sp.player,
              agent: sp.agent,
              team_id: teamIsC9 ? "t_c9" : "t_opp",
              team_name: teamIsC9 ? cfg.c9_team : cfg.opp_team,
              side: activeSide,
              weapon: sp.weapon,
              player_money_after: isForceBonus ? 150 : 1400,
              player_loadout: sp.weapon === "operator" ? 5700 : 4200,
              team_loadout: teamLoadout,
              team_bank_after: isForceBonus ? 1900 : 7600,
              econ_tier: handoffFrom ? "handoff_or_scavenge" : isForceBonus ? "half_buy" : "full_buy",
              handoff_from: handoffFrom,
              round_won: roundWon,
            });

            if (rng() < 0.78) {
              const snx = Math.min(0.94, Math.max(0.06, sp.shoot_nx + (rng() - 0.5) * 0.05));
              const sny = Math.min(0.94, Math.max(0.06, sp.shoot_ny + (rng() - 0.5) * 0.05));
              const tnx = Math.min(0.95, Math.max(0.05, sp.target_nx + (rng() - 0.5) * 0.06));
              const tny = Math.min(0.95, Math.max(0.05, sp.target_ny + (rng() - 0.5) * 0.06));
              const sw = toWorld(snx, sny);
              const tw = toWorld(tnx, tny);
              const tEng = Math.max(2.4, Math.round((sp.t_engage + (rng() - 0.5) * 5.2) * 10) / 10);
              const arch =
                tEng < 10.5
                  ? "aggressive_early_peek"
                  : tEng <= 25.0
                  ? "standard_angle_hold"
                  : "passive_pixel_or_retake";

              sniper_engagements.push({
                game_id: gid,
                map_name: m.name,
                round: r,
                player_id: sp.player,
                player_name: sp.player,
                team_id: teamIsC9 ? "t_c9" : "t_opp",
                team_name: teamIsC9 ? cfg.c9_team : cfg.opp_team,
                side: activeSide,
                agent: sp.agent,
                weapon: sp.weapon,
                is_kill: rng() < 0.74,
                is_opening_pick: tEng < 12.5 && rng() < 0.68,
                t_since_barrier_s: tEng,
                archetype: arch,
                shooter_x: sw.x,
                shooter_y: sw.y,
                target_x: tw.x,
                target_y: tw.y,
                shooter_nx: Number(snx.toFixed(4)),
                shooter_ny: Number(sny.toFixed(4)),
                target_nx: Number(tnx.toFixed(4)),
                target_ny: Number(tny.toFixed(4)),
                sightline_len_m: Number((Math.hypot(tw.x - sw.x, tw.y - sw.y) / 100).toFixed(2)),
                zone: classifyZone(snx, sny),
                handoff_from: handoffFrom,
                round_won: roundWon,
              });
            }
          });
        }
      }
    });

    return {
      series_id: cfg.series_id,
      is_synthetic: true,
      meta: {
        series_id: cfg.series_id,
        event: cfg.event,
        stage: "Synthetic Scrim Simulation (Zero Proprietary Data)",
        scheduled_start: "2026-12-28T19:00:00Z",
        teams: `${cfg.c9_team} vs ${cfg.opp_team}`,
      },
      games,
      summary: {
        total_maps: games.length,
        total_rounds: games.reduce((a, g) => a + g.teams[0].score + g.teams[1].score, 0),
        total_utility_casts: utility_casts.length,
        placeable_sentinel_casts: utility_casts.filter((c) => c.category === "placeable").length,
        supplement_3d_joined: utility_casts.length,
        supplement_qualities: { ok: utility_casts.length },
        undone_purchases_rolled_back: 3,
        sniper_deployments: sniper_rounds.length,
        sniper_handoffs: sniper_rounds.filter((s) => s.handoff_from).length,
        sniper_engagements: sniper_engagements.length,
        damage_calibrated_hits: utility_casts.filter((c) => c.damage_verified).length,
        median_ballistic_error_m: 1.42,
      },
      utility_casts,
      sniper_rounds,
      sniper_engagements,
    };
  }

  window.SKYLINE_SYNTHETIC_SERIES = [
    buildSyntheticSeries({
      seed: 902026,
      series_id: "SIM-C9-VAL-01",
      event: "Synthetic VCT Pro Scrim Pack",
      c9_team: "Cloud9 (Sim)",
      opp_team: "Apex Vanguards (Sim)",
      maps: [
        {
          name: "haven",
          c9_score: 13,
          opp_score: 10,
          bounds: { min: { x: -3700, y: -14100 }, max: { x: 7450, y: -1800 } },
          templates: [
            { team: "opp", side: "defender", player: "vng_kestrel", agent: "cypher", ability: "trapwire", label: "Cypher Trapwire", cat: "placeable", cast_nx: 0.78, cast_ny: 0.62, land_nx: 0.82, land_ny: 0.56, spread: 0.04, t_base: -3.5, t_jitter: 3.0, prob: 0.82 },
            { team: "opp", side: "defender", player: "vng_kestrel", agent: "cypher", ability: "cyber-cage", label: "Cypher Cyber Cage", cat: "placeable", cast_nx: 0.77, cast_ny: 0.64, land_nx: 0.83, land_ny: 0.53, spread: 0.05, t_base: -1.8, t_jitter: 2.4, prob: 0.75 },
            { team: "opp", side: "defender", player: "vng_kestrel", agent: "cypher", ability: "spycam", label: "Cypher Spycam", cat: "placeable", cast_nx: 0.75, cast_ny: 0.68, land_nx: 0.86, land_ny: 0.61, spread: 0.04, t_base: -4.2, t_jitter: 2.0, prob: 0.72 },
            { team: "opp", side: "defender", player: "vng_thorne", agent: "vyse", ability: "shear", label: "Vyse Shear Wall-Trap", cat: "placeable", cast_nx: 0.53, cast_ny: 0.55, land_nx: 0.56, land_ny: 0.47, spread: 0.04, t_base: -2.5, t_jitter: 2.2, prob: 0.68 },
            { team: "opp", side: "defender", player: "vng_thorne", agent: "vyse", ability: "razorvine", label: "Vyse Razorvine", cat: "placeable", cast_nx: 0.52, cast_ny: 0.58, land_nx: 0.56, land_ny: 0.45, spread: 0.05, t_base: 8.5, t_jitter: 5.0, prob: 0.64 },
            { team: "opp", side: "attacker", player: "vng_pulse", agent: "sova", ability: "recon-bolt", label: "Sova Recon Bolt", cat: "recon", cast_nx: 0.22, cast_ny: 0.26, land_nx: 0.19, land_ny: 0.72, spread: 0.05, t_base: 3.4, t_jitter: 1.8, prob: 0.78 },
            { team: "opp", side: "attacker", player: "vng_shade", agent: "omen", ability: "dark-cover", label: "Omen Dark Cover", cat: "smoke", cast_nx: 0.28, cast_ny: 0.24, land_nx: 0.23, land_ny: 0.77, spread: 0.05, t_base: 6.2, t_jitter: 2.6, prob: 0.8 },
            { team: "c9", side: "defender", player: "c9_anchor", agent: "killjoy", ability: "alarmbot", label: "Killjoy Alarmbot", cat: "placeable", cast_nx: 0.24, cast_ny: 0.68, land_nx: 0.21, land_ny: 0.58, spread: 0.03, t_base: -3.8, t_jitter: 1.6, prob: 0.84 },
            { team: "c9", side: "defender", player: "c9_anchor", agent: "killjoy", ability: "nanoswarm", label: "Killjoy Nanoswarm", cat: "placeable", cast_nx: 0.23, cast_ny: 0.67, land_nx: 0.20, land_ny: 0.56, spread: 0.04, t_base: -2.1, t_jitter: 1.6, prob: 0.8 },
            { team: "c9", side: "defender", player: "c9_anchor", agent: "killjoy", ability: "turret", label: "Killjoy Turret", cat: "placeable", cast_nx: 0.27, cast_ny: 0.74, land_nx: 0.30, land_ny: 0.70, spread: 0.03, t_base: -4.6, t_jitter: 1.5, prob: 0.78 },
            { team: "c9", side: "attacker", player: "c9_scout", agent: "fade", ability: "haunt", label: "Fade Haunt", cat: "recon", cast_nx: 0.79, cast_ny: 0.25, land_nx: 0.83, land_ny: 0.71, spread: 0.05, t_base: 4.1, t_jitter: 1.5, prob: 0.76 },
            { team: "c9", side: "attacker", player: "c9_blaze", agent: "kayo", ability: "fragment", label: "KAY/O FRAG/ment", cat: "stall", cast_nx: 0.76, cast_ny: 0.34, land_nx: 0.82, land_ny: 0.66, spread: 0.05, t_base: 14.2, t_jitter: 4.5, prob: 0.62 },
            { team: "opp", side: "both", player: "vng_spark", agent: "neon", ability: "relay-bolt", label: "Neon Relay Bolt", cat: "flash", cast_nx: 0.48, cast_ny: 0.41, land_nx: 0.49, land_ny: 0.58, spread: 0.06, t_base: 9.2, t_jitter: 4.0, prob: 0.58 }
          ],
          snipers: [
            { team: "opp", side: "defender", player: "vng_zephyr", donor: "vng_shade", agent: "jett", weapon: "operator", prob: 0.56, handoff_rate: 0.38, shoot_nx: 0.17, shoot_ny: 0.73, target_nx: 0.19, target_ny: 0.36, t_engage: 6.4 },
            { team: "opp", side: "defender", player: "vng_pulse", donor: null, agent: "sova", weapon: "odin", prob: 0.34, handoff_rate: 0.1, shoot_nx: 0.55, shoot_ny: 0.62, target_nx: 0.53, target_ny: 0.42, t_engage: 16.5 },
            { team: "c9", side: "defender", player: "c9_nova", donor: "c9_anchor", agent: "chamber", weapon: "operator", prob: 0.48, handoff_rate: 0.32, shoot_nx: 0.84, shoot_ny: 0.76, target_nx: 0.83, target_ny: 0.35, t_engage: 13.8 }
          ]
        },
        {
          name: "pearl",
          c9_score: 13,
          opp_score: 11,
          bounds: { min: { x: -500, y: -6100 }, max: { x: 11250, y: 6550 } },
          templates: [
            { team: "opp", side: "defender", player: "vng_kestrel", agent: "killjoy", ability: "alarmbot", label: "Killjoy Alarmbot", cat: "placeable", cast_nx: 0.31, cast_ny: 0.66, land_nx: 0.35, land_ny: 0.55, spread: 0.04, t_base: -2.9, t_jitter: 1.8, prob: 0.8 },
            { team: "opp", side: "defender", player: "vng_kestrel", agent: "killjoy", ability: "turret", label: "Killjoy Turret", cat: "placeable", cast_nx: 0.24, cast_ny: 0.73, land_nx: 0.26, land_ny: 0.69, spread: 0.03, t_base: -4.1, t_jitter: 1.6, prob: 0.78 },
            { team: "opp", side: "attacker", player: "vng_shade", agent: "astra", ability: "stars", label: "Astra Astral Star", cat: "smoke", cast_nx: 0.76, cast_ny: 0.23, land_nx: 0.82, land_ny: 0.69, spread: 0.05, t_base: 2.5, t_jitter: 2.0, prob: 0.85 },
            { team: "c9", side: "defender", player: "c9_anchor", agent: "vyse", ability: "arc-rose", label: "Vyse Arc Rose", cat: "placeable", cast_nx: 0.80, cast_ny: 0.71, land_nx: 0.77, land_ny: 0.59, spread: 0.04, t_base: -3.2, t_jitter: 1.7, prob: 0.77 },
            { team: "c9", side: "defender", player: "c9_anchor", agent: "vyse", ability: "shear", label: "Vyse Shear Wall-Trap", cat: "placeable", cast_nx: 0.81, cast_ny: 0.68, land_nx: 0.82, land_ny: 0.56, spread: 0.03, t_base: -2.0, t_jitter: 1.5, prob: 0.75 },
            { team: "c9", side: "attacker", player: "c9_scout", agent: "kayo", ability: "zero-point", label: "KAY/O ZERO/point", cat: "recon", cast_nx: 0.24, cast_ny: 0.29, land_nx: 0.22, land_ny: 0.71, spread: 0.05, t_base: 4.8, t_jitter: 1.8, prob: 0.76 }
          ],
          snipers: [
            { team: "opp", side: "both", player: "vng_zephyr", donor: "vng_pulse", agent: "jett", weapon: "operator", prob: 0.62, handoff_rate: 0.44, shoot_nx: 0.84, shoot_ny: 0.75, target_nx: 0.82, target_ny: 0.30, t_engage: 7.2 },
            { team: "c9", side: "defender", player: "c9_nova", donor: null, agent: "jett", weapon: "operator", prob: 0.45, handoff_rate: 0.22, shoot_nx: 0.83, shoot_ny: 0.78, target_nx: 0.81, target_ny: 0.34, t_engage: 26.4 }
          ]
        }
      ]
    }),
    buildSyntheticSeries({
      seed: 202607,
      series_id: "SIM-C9-GC-02",
      event: "Synthetic Game Changers Scrim Pack",
      c9_team: "Cloud9 GC (Sim)",
      opp_team: "Valkyrie Red (Sim)",
      maps: [
        {
          name: "ascent",
          c9_score: 13,
          opp_score: 8,
          bounds: { min: { x: -4800, y: -11200 }, max: { x: 7600, y: 1200 } },
          templates: [
            { team: "opp", side: "defender", player: "vlk_cipher", agent: "cypher", ability: "trapwire", label: "Cypher Trapwire", cat: "placeable", cast_nx: 0.79, cast_ny: 0.64, land_nx: 0.81, land_ny: 0.56, spread: 0.03, t_base: -3.4, t_jitter: 1.5, prob: 0.86 },
            { team: "opp", side: "defender", player: "vlk_sova", agent: "sova", ability: "recon-bolt", label: "Sova Recon Bolt", cat: "recon", cast_nx: 0.77, cast_ny: 0.68, land_nx: 0.83, land_ny: 0.37, spread: 0.04, t_base: 2.1, t_jitter: 1.2, prob: 0.82 },
            { team: "c9", side: "defender", player: "c9gc_warden", agent: "killjoy", ability: "turret", label: "Killjoy Turret", cat: "placeable", cast_nx: 0.48, cast_ny: 0.64, land_nx: 0.51, land_ny: 0.58, spread: 0.03, t_base: -4.0, t_jitter: 1.4, prob: 0.85 },
            { team: "c9", side: "defender", player: "c9gc_warden", agent: "killjoy", ability: "alarmbot", label: "Killjoy Alarmbot", cat: "placeable", cast_nx: 0.25, cast_ny: 0.66, land_nx: 0.22, land_ny: 0.57, spread: 0.03, t_base: -2.8, t_jitter: 1.4, prob: 0.82 },
            { team: "c9", side: "attacker", player: "c9gc_flash", agent: "kayo", ability: "flash-drive", label: "KAY/O FLASH/drive", cat: "flash", cast_nx: 0.23, cast_ny: 0.36, land_nx: 0.21, land_ny: 0.63, spread: 0.05, t_base: 11.4, t_jitter: 3.5, prob: 0.74 }
          ],
          snipers: [
            { team: "opp", side: "defender", player: "vlk_sova", donor: null, agent: "sova", weapon: "odin", prob: 0.58, handoff_rate: 0.15, shoot_nx: 0.78, shoot_ny: 0.63, target_nx: 0.82, target_ny: 0.47, t_engage: 9.1 },
            { team: "c9", side: "defender", player: "c9gc_ace", donor: "c9gc_warden", agent: "jett", weapon: "operator", prob: 0.52, handoff_rate: 0.35, shoot_nx: 0.51, shoot_ny: 0.72, target_nx: 0.49, target_ny: 0.38, t_engage: 8.3 }
          ]
        }
      ]
    })
  ];
})();
