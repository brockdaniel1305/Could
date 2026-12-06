"""S2E23 world layer: 3D mannequins (baby) built in the director; only the ball is a sprite."""
import sys
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "tools/world3d"))
from world import write, ball  # noqa: E402
write(EP, [ball()], "", extra_css="""
    .bub.follow { font-size: 58px; padding: 16px 30px; border-radius: 44px; }
    .bub.small { font-size: 30px; padding: 8px 16px; }
    .bub.big { font-size: 64px; padding: 6px 18px; }
    .chip.pin { background: rgba(11,11,16,0.88); border-color: #ffd23f; } .chip.pin .ck { color: #ffd23f; } .chip.pin .cv { color: #fff; font-size: 34px; }
    .chip.sim { background: #14141f; border-color: #da291c; } .chip.sim .ck { color: #ff7a6b; } .chip.sim .cv { color: #fff; }
    .bigtext { width: 1000px; text-align: center; font: 900 92px/1.0 "Inter"; color: #fff; text-transform: uppercase;
      -webkit-text-stroke: 12px #0b0b10; paint-order: stroke fill; text-shadow: 0 8px 0 #0b0b10; }
    .bigtext b { color: #ffd23f; }
    .bigtext.clock { font-size: 110px; } .bigtext.clock b { color: #ff5a4b; }
    .stamp { width: 800px; text-align: center; font: 900 140px/1 "Inter"; color: #e3242b; letter-spacing: 0.04em;
      border: 14px solid #e3242b; border-radius: 26px; padding: 18px 0 10px; background: rgba(255,255,255,0.08);
      text-shadow: 0 0 2px #e3242b; opacity: 0; }""")
