"""Checks run before every publish: python -m unittest discover -s tests"""
import json, pathlib, shutil, subprocess, sys, tempfile, unittest
ROOT = pathlib.Path(__file__).resolve().parent.parent

class Publish(unittest.TestCase):
    def test_game_file_matches_its_source(self):
        with tempfile.TemporaryDirectory() as t:
            src = shutil.copytree(ROOT / 'headswap-source', pathlib.Path(t) / 'headswap-source')
            subprocess.run([sys.executable, str(src / 'build.py')], check=True, stdout=subprocess.DEVNULL)
            same = (pathlib.Path(t) / 'headswap.html').read_bytes() == (ROOT / 'headswap.html').read_bytes()
        self.assertTrue(same, 'headswap.html is out of date: run python headswap-source/build.py')

    def test_hub_config(self):
        m = json.loads((ROOT / 'hub.config.json').read_text(encoding='utf8'))
        self.assertEqual((m['schemaVersion'], m['id'], m['launchPath']), (1, 'headswap', './'))
        self.assertLessEqual(len(m['title']), 80); self.assertLessEqual(len(m['description']), 200)
        for hub in ('switch', 'benny'): self.assertIsInstance(m['hubs'][hub], bool)
        self.assertTrue((ROOT / m['image']).is_file())

if __name__ == '__main__': unittest.main()
