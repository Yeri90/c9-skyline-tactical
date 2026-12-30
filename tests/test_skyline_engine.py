import os
import pathlib
import sys
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from backend.skyline_engine import (
    analyze_series,
    classify_ability,
    reconstruct_3d_landing,
    resolve_supplement_spatial,
)


class TestSkylinePhysicsAndProtocol(unittest.TestCase):
    def test_placeable_priority_classification(self):
        for ab in ("trapwire", "alarmbot", "turret", "shear", "arc-rose", "trademark", "sonic-sensor"):
            spec = classify_ability(ab)
            self.assertEqual(spec["cat"], "placeable", f"{ab} must be prioritized as placeable utility")

    def test_gap_exceeded_discards_interpolated_ghost_frame(self):
        # Per val-ability-supplements/README.md: when quality == gap_exceeded, discard interpolated
        # and pick whichever frame has smaller abs(offset_ms).
        row = {
            "quality": "gap_exceeded",
            "frame_before": {
                "offset_ms": -65,
                "position": {"x": 1000.0, "y": -2000.0, "z": 100.0},
                "view": {"x": 1.0, "y": 0.0, "z": -0.1},
                "velocity": {"x": 0.0, "y": 0.0, "z": 0.0},
            },
            "frame_after": {
                "offset_ms": 14200,  # Next-round respawn frame!
                "position": {"x": -9500.0, "y": 8400.0, "z": 0.0},
                "view": {"x": 0.0, "y": 1.0, "z": 0.0},
                "velocity": {"x": 0.0, "y": 0.0, "z": 0.0},
            },
            "interpolated": {
                "position": {"x": -4000.0, "y": 3000.0, "z": 50.0},
                "view": {"x": 0.5, "y": 0.5, "z": 0.0},
            },
        }
        res = resolve_supplement_spatial(row)
        self.assertIsNotNone(res)
        self.assertAlmostEqual(res["position"]["x"], 1000.0)
        self.assertAlmostEqual(res["position"]["y"], -2000.0)

    def test_1hz_low_rate_series_detection(self):
        row = {
            "quality": "ok",
            "frame_before": {"offset_ms": -480},
            "frame_after": {"offset_ms": 520},
            "interpolated": {
                "position": {"x": 500.0, "y": 500.0, "z": 0.0},
                "view": {"x": 0.0, "y": 1.0, "z": 0.0},
                "velocity": {"x": 0.0, "y": 0.0, "z": 0.0},
            },
        }
        res = resolve_supplement_spatial(row)
        self.assertTrue(res["low_rate_1hz"])
        self.assertLess(res["precision_weight"], 0.7)

    def test_3d_ray_and_ballistic_landing_projection(self):
        bounds = {"min": {"x": -2000.0, "y": -2000.0}, "max": {"x": 5000.0, "y": 5000.0}}
        trap_spec = classify_ability("trapwire")
        land_ray = reconstruct_3d_landing(
            pos={"x": 0.0, "y": 0.0, "z": 0.0},
            view={"x": 0.98, "y": 0.0, "z": -0.20},
            vel={"x": 0.0, "y": 0.0, "z": 0.0},
            spec=trap_spec,
            bounds=bounds,
        )
        self.assertGreater(land_ray["x"], 250.0)
        self.assertLessEqual(land_ray["x"], trap_spec["reach_cm"])

        nano_spec = classify_ability("nanoswarm")
        land_arc = reconstruct_3d_landing(
            pos={"x": 0.0, "y": 0.0, "z": 0.0},
            view={"x": 0.707, "y": 0.0, "z": 0.707},
            vel={"x": 120.0, "y": 0.0, "z": 0.0},
            spec=nano_spec,
            bounds=bounds,
        )
        self.assertGreater(land_arc["throw_dist_m"], 10.0)

    def test_real_stl_data_dir_streaming_if_present(self):
        data_dir = pathlib.Path(os.environ.get("STL_DATA_DIR", str(ROOT.parent / "stl-hackathon-2026-grid-starter")))
        feed = data_dir / "val" / "events_2972883_grid.jsonl.zst"
        supp = data_dir / "val-ability-supplements" / "2972883.jsonl.zst"
        if not feed.exists():
            self.skipTest("External STL_DATA_DIR match not checked out locally")
        rep = analyze_series(feed, supp)
        self.assertEqual(rep["summary"]["total_maps"], 2)
        self.assertGreater(rep["summary"]["placeable_sentinel_casts"], 200)
        self.assertGreater(rep["summary"]["supplement_3d_joined"], 1400)
        self.assertGreater(len(rep["coach_playbooks"]), 4)


if __name__ == "__main__":
    unittest.main()
