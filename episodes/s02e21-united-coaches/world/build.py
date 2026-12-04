"""S2E21 world layer: real 3D mannequins + props built in the director; only the ball is a sprite."""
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
    .ctr { width: 300px; padding: 14px 18px 16px; background: rgba(11,11,16,0.9); border: 4px solid #da291c; border-radius: 16px; box-sizing: border-box; text-align: center; }
    .ctr .ck { font: 700 18px/1 "CouldMono"; color: #ff7a6b; letter-spacing: 0.08em; }
    .ctr .cn { font: 900 96px/1.0 "Inter"; color: #fff; margin: 6px 0 4px; }
    .ctr .cw { font: 900 30px/1.1 "Inter"; color: #0b0b10; background: #ffd23f; border-radius: 8px; padding: 3px 8px; display: inline-block; }
    .ctr .cw.win { background: #2bb673; color: #fff; }
    .stamp { width: 760px; text-align: center; font: 900 150px/1 "Inter"; color: #e3242b; letter-spacing: 0.04em;
      border: 14px solid #e3242b; border-radius: 26px; padding: 18px 0 10px; background: rgba(255,255,255,0.08);
      text-shadow: 0 0 2px #e3242b; opacity: 0; }""")
