"""S2E19 world layer: Upamecano (France) vs a 1940 army in the Ardennes. Neutral grey vehicles and uniforms, no symbols.: Bayern's injured players (all red, with crutches, casts, bandages, a wheelchair) vs Manchester United
(red shirts, white shorts, black socks), United's new manager with an upside-down line-up, Bayern's physio, the referee.
Injuries are drawn into the athlete rig (casts/bandages inside the leg groups, crutches inside the arm group) so they move with the limbs."""
import re
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "tools/world3d"))
sys.path.insert(0, str(EP.parents[1] / "tools"))
from world import sprite, write, ball  # noqa: E402
from kit import part  # noqa: E402

INK = "#14141f"
SHADOW = '<ellipse cx="0" cy="4" rx="64" ry="13" fill="#000" opacity="0.38"/>'


def hair(kind, col):
    return {
        "short": f'<path d="M-30,-14 Q-33,-46 0,-48 Q33,-46 30,-14 Q22,-30 0,-31 Q-22,-30 -30,-14 Z" fill="{col}" stroke="{INK}" stroke-width="4"/>',
        "buzz": f'<path d="M-29,-16 Q-30,-42 0,-44 Q30,-42 29,-16 Q20,-28 0,-29 Q-20,-28 -29,-16 Z" fill="{col}" opacity="0.85"/>',
        "curly": f'<path d="M-32,-10 Q-40,-40 -16,-50 Q0,-60 16,-50 Q40,-40 32,-10 Q24,-26 0,-28 Q-24,-26 -32,-10 Z" fill="{col}" stroke="{INK}" stroke-width="4"/>'
                 + "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="{col}" stroke="{INK}" stroke-width="2"/>' for x, y in ((-22, -40), (-6, -50), (12, -48), (26, -36))),
        "quiff": f'<path d="M-29,-18 Q-30,-44 0,-46 Q30,-44 29,-18 Q22,-34 0,-35 Q-22,-34 -29,-18 Z" fill="{col}" opacity="0.6"/>'
                 f'<path d="M-24,-34 Q-20,-62 6,-60 Q30,-58 26,-36 Q12,-44 -24,-34 Z" fill="{col}" stroke="{INK}" stroke-width="4"/>',
        "bald": "",
        # long hair in a ponytail (women's team): cap + side ponytail + fringe
        "pony": f'<path d="M30,-30 Q58,-20 52,20 Q48,46 36,58 Q40,24 26,-6 Z" fill="{col}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
                f'<path d="M-31,-8 Q-35,-48 0,-50 Q35,-48 31,-8 Q26,-30 4,-34 Q-14,-22 -31,-8 Z" fill="{col}" stroke="{INK}" stroke-width="4"/>'
                f'<circle cx="30" cy="-30" r="6" fill="#dc052d" stroke="{INK}" stroke-width="2"/>',
        "bun": f'<circle cx="0" cy="-56" r="15" fill="{col}" stroke="{INK}" stroke-width="4"/>'
               f'<path d="M-31,-10 Q-34,-48 0,-50 Q34,-48 31,-10 Q24,-32 0,-34 Q-24,-32 -31,-10 Z" fill="{col}" stroke="{INK}" stroke-width="4"/>',
    }[kind]


BEARD = lambda col: f'<path d="M-24,8 Q-22,34 0,40 Q22,34 24,8 Q14,24 0,26 Q-14,24 -24,8 Z" fill="{col}" opacity="0.75"/>'
HEADBAND = (f'<path d="M-31,-14 Q0,-26 31,-14 L31,-5 Q0,-17 -31,-5 Z" fill="#f4f1ea" stroke="{INK}" stroke-width="3"/>'
            f'<rect x="10" y="-22" width="12" height="12" fill="#f4f1ea" stroke="{INK}" stroke-width="2.5" transform="rotate(20 16 -16)"/>'
            '<path d="M13,-19 l6,6 M19,-19 l-6,6" stroke="#e0412f" stroke-width="2"/>')
# injuries drawn into the leg / arm groups (leg-local: leg rect x 6..27, y -152..-2 for legR; arm-local: shoulder at 0, hand at y 110)
CAST = (f'<rect x="1" y="-104" width="31" height="100" rx="10" fill="#f4f1ea" stroke="{INK}" stroke-width="4"/>'
        '<path d="M4,-90 L29,-80 M4,-70 L29,-60 M4,-50 L29,-40 M4,-30 L29,-20" stroke="#cfc6b4" stroke-width="3"/>')
BOOT = (f'<path d="M-2,-112 L34,-112 L36,-14 Q44,-12 44,0 L-6,0 L-4,-14 Z" fill="#2b2f36" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
        '<path d="M0,-92 L34,-92 M0,-70 L34,-70 M0,-48 L34,-48" stroke="#5b6270" stroke-width="5"/>')
THIGH = (f'<rect x="3" y="-150" width="27" height="40" rx="6" fill="#f4f1ea" stroke="{INK}" stroke-width="3.5"/>'
         '<path d="M5,-140 L28,-136 M5,-128 L28,-124 M5,-118 L28,-114" stroke="#cfc6b4" stroke-width="2.5"/>')
BRACE = (f'<rect x="2" y="-112" width="29" height="34" rx="6" fill="#1a1a2e" stroke="{INK}" stroke-width="3.5"/>'
         '<circle cx="16" cy="-95" r="6" fill="#5b6270"/>')
CRUTCH = (f'<path d="M14,-4 L10,268" stroke="#9aa3ad" stroke-width="8" stroke-linecap="round"/>'
          f'<path d="M14,-4 L10,268" stroke="{INK}" stroke-width="2" opacity="0.4"/>'
          f'<rect x="0" y="-12" width="30" height="12" rx="6" fill="#3a3f48" stroke="{INK}" stroke-width="3"/>'
          f'<rect x="2" y="104" width="22" height="9" rx="4" fill="#3a3f48" stroke="{INK}" stroke-width="2.5"/>'
          f'<rect x="4" y="262" width="12" height="12" rx="4" fill="#2b2f36"/>')
LEGL_FIX = lambda s: s  # (legL injuries are mirrored copies, see add())


def add(svg, name, group, extra):
    """append extra markup at the end of a rig group (so it moves with that limb)"""
    pat = re.compile(r'(<g id="w3-' + re.escape(name) + r'x-' + group + r'">.*?)(</g>)', re.S)
    out, n = pat.subn(lambda m: m.group(1) + extra + m.group(2), svg, count=1)
    assert n == 1, (name, group)
    return out


def player(name, num, kit, shorts, socks, numc, skin, hairsvg, inj=()):
    svg = part("athlete", f"w3-{name}x", HAIRSVG=hairsvg, KITC=kit, KIT2=kit, STRIPEOP=0, SHORTC=shorts, SOCKC=socks,
               NUMC=numc, NUM=num, SKIN=skin)
    for k in inj:
        if k == "cast": svg = add(svg, name, "legR", CAST)
        if k == "boot": svg = add(svg, name, "legR", BOOT)
        if k == "thigh": svg = add(svg, name, "legR", THIGH)
        if k == "thighL": svg = add(svg, name, "legL", f'<g transform="translate(-33,0)">{THIGH}</g>')
        if k == "bootL": svg = add(svg, name, "legL", f'<g transform="translate(-33,0)">{BOOT}</g>')
        if k == "brace": svg = add(svg, name, "legL", f'<g transform="translate(-33,0)">{BRACE}</g>')
        if k == "crutch": svg = add(svg, name, "armR", CRUTCH)
    return sprite(name, SHADOW + svg, 520, 700, 560)


sprites = []
FRA = "#1f2a5a"
sprites.append(player("UPA", "4", FRA, "#f4f4f2", "#d6202f", "#fff", "#5a3a22", hair("buzz", "#14141f")))
HELMET = (f'<path d="M-40,-8 Q-42,-54 0,-58 Q42,-54 40,-8 L52,-2 L52,6 L-52,6 L-52,-2 Z" fill="#5b6650" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>'
          '<path d="M-36,-30 Q0,-44 36,-30" stroke="#6f7b63" stroke-width="5" fill="none"/>')
for k, skin in enumerate(("#e8c29a", "#efc49e", "#d9a07a", "#e3b48c", "#efc49e", "#e8c29a")):
    sprites.append(player(f"S{k + 1}", "", "#6b7560", "#6b7560", "#3a3f35", "#fff", skin, HELMET))
sprites.append(player("REF", "", "#111111", "#111111", "#111111", "#ffd23f", "#e3b48c", hair("short", "#6b4a2a")))
sprites.append(player("LIN", "", "#111111", "#111111", "#111111", "#ffd23f", "#efc49e", hair("buzz", "#3a2a1a")))


def tank(name):
    """side-view 1940s tank (neutral grey-green, no markings), drawn ~300 px tall, facing right"""
    svg = ('<ellipse cx="0" cy="4" rx="250" ry="26" fill="#000" opacity="0.38"/>'
           f'<rect x="-230" y="-96" width="460" height="92" rx="46" fill="#3a3f35" stroke="{INK}" stroke-width="8"/>'
           + "".join(f'<circle cx="{x}" cy="-50" r="30" fill="#5b6650" stroke="{INK}" stroke-width="6"/><circle cx="{x}" cy="-50" r="9" fill="{INK}"/>' for x in (-170, -100, -30, 40, 110, 175))
           + f'<path d="M-210,-96 L-180,-170 L190,-170 L222,-96 Z" fill="#6b7560" stroke="{INK}" stroke-width="8" stroke-linejoin="round"/>'
           f'<rect x="-110" y="-250" width="190" height="84" rx="18" fill="#7a8570" stroke="{INK}" stroke-width="8"/>'
           f'<rect x="78" y="-226" width="230" height="26" rx="10" fill="#5b6650" stroke="{INK}" stroke-width="7"/>'
           f'<rect x="-40" y="-282" width="70" height="36" rx="10" fill="#6b7560" stroke="{INK}" stroke-width="7"/>'
           '<path d="M-200,-130 L200,-130" stroke="#55604b" stroke-width="6"/>'
           '<circle cx="-60" cy="-210" r="7" fill="#2b2f28"/><circle cx="-30" cy="-210" r="7" fill="#2b2f28"/>')
    return sprite(name, svg, 640, 340, 300)


for k in range(1, 9):
    sprites.append(tank(f"T{k}"))

WALL = (f'<rect x="-420" y="-170" width="840" height="170" fill="#9aa09a" stroke="{INK}" stroke-width="8"/>'
        + "".join(f'<rect x="{x}" y="-250" width="140" height="90" rx="14" fill="#878d87" stroke="{INK}" stroke-width="7"/>'
                  f'<rect x="{x + 30}" y="-214" width="80" height="16" rx="6" fill="{INK}"/>' for x in (-380, -70, 240))
        + '<path d="M-420,-110 L420,-110 M-420,-60 L420,-60" stroke="#7d837d" stroke-width="5"/>'
        f'<rect x="-190" y="-150" width="380" height="64" rx="10" fill="#f4efe6" stroke="{INK}" stroke-width="6"/>'
        '<text x="0" y="-106" text-anchor="middle" font-family="Inter" font-weight="900" font-size="44" fill="#1a1a2e">MAGINOT LINE</text>')
CARD = (f'<rect x="-34" y="-100" width="68" height="96" rx="8" fill="#ffd23f" stroke="{INK}" stroke-width="6"/>')
sprites.append(sprite("wall", WALL, 880, 280, 260))
sprites.append(sprite("card", CARD, 90, 120, 110))
sprites.append(ball())

write(EP, sprites, "", extra_css="""
    .bub.follow { font-size: 58px; padding: 16px 30px; border-radius: 44px; }
    .bub.small { font-size: 30px; padding: 8px 16px; }
    .bub.fra { background: #1f2a5a; color: #fff; }
    .chip.lvl { background: #14141f; border-color: #ffd23f; } .chip.lvl .ck { color: #ffd23f; } .chip.lvl .cv { color: #ffd23f; font-size: 56px; }
    .bigtext { width: 1000px; text-align: center; font: 900 84px/1.02 "Inter"; color: #fff; letter-spacing: -0.02em;
      -webkit-text-stroke: 10px #14141f; paint-order: stroke fill; text-shadow: 0 8px 0 #14141f; }
    .bigtext b { color: #ffd23f; }""")
