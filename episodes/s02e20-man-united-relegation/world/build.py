"""S2E20 world layer: everything is real 3D (mannequins + scene props built in the director); only the ball is a sprite."""
import sys
from pathlib import Path
EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "tools/world3d"))
from world import write, ball  # noqa: E402
write(EP, [ball()], "", extra_css="""
    .bub.follow { font-size: 58px; padding: 16px 30px; border-radius: 44px; }
    .bub.small { font-size: 30px; padding: 8px 16px; }
    .bub.mun { background: #da291c; color: #fff; }
    .chip.sim { background: #14141f; border-color: #da291c; } .chip.sim .ck { color: #ff7a6b; } .chip.sim .cv { color: #fff; }
    .bigtext { width: 1000px; text-align: center; font: 900 92px/1.0 "Inter"; color: #fff; text-transform: uppercase;
      -webkit-text-stroke: 12px #0b0b10; paint-order: stroke fill; text-shadow: 0 8px 0 #0b0b10; }
    .bigtext b { color: #ffd23f; }
    .ladder { width: 330px; padding: 14px 16px; background: rgba(11,11,16,0.88); border: 4px solid #da291c; border-radius: 16px; box-sizing: border-box; }
    .ladder .lt { font: 700 18px/1 "CouldMono"; color: #ff7a6b; letter-spacing: 0.08em; margin-bottom: 8px; }
    .ladder .lr { font: 800 21px/1.42 "Inter"; color: rgba(244,239,230,0.38); white-space: nowrap; }
    .ladder .lr.on { color: #0b0b10; background: #ffd23f; border-radius: 6px; padding: 0 6px; margin: 0 -6px; }
    .ladder .lr.past { color: rgba(244,239,230,0.22); text-decoration: line-through; }""")
