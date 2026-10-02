import importlib.util
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "stage1_extract.py"
SPEC = importlib.util.spec_from_file_location("stage1_extract", SCRIPT)
stage1 = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(stage1)


class OutputDirectoryTests(unittest.TestCase):
    def test_default_output_is_skill_specific(self):
        self.assertEqual(
            stage1.default_output_dir("/Users/example"),
            "/Users/example/.cache/wk-product-skills/wk-pillar-quarterly-plan/assets",
        )


class WriteAssetTests(unittest.TestCase):
    def test_refuses_to_replace_a_different_existing_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "triangle-white.png"
            path.write_bytes(b"user data")

            with self.assertRaisesRegex(FileExistsError, "PQP_ASSETS_FORCE=1"):
                stage1.write_asset(path, b"brand data")

            self.assertEqual(path.read_bytes(), b"user data")

    def test_accepts_an_identical_existing_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "triangle-white.png"
            path.write_bytes(b"brand data")

            stage1.write_asset(path, b"brand data")

            self.assertEqual(path.read_bytes(), b"brand data")

    def test_force_allows_replacement(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "triangle-white.png"
            path.write_bytes(b"user data")

            stage1.write_asset(path, b"brand data", force=True)

            self.assertEqual(path.read_bytes(), b"brand data")


if __name__ == "__main__":
    unittest.main()
