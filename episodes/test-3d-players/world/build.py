"""3D mannequin player test: only the ball is a sprite."""
import sys
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "tools/world3d"))
from world import write, ball  # noqa: E402
write(EP, [ball()], "")
