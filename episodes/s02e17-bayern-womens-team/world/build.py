"""S2E17 world layer (from S2E15): Bayern's injured players (all red, with crutches, casts, bandages, a wheelchair) vs Manchester United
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


FCB = "#dc052d"
sprites = []
# Bayern men: the injury list (Laimer is the new one)
B = [
    ("NEU", "1", "#f0c8a6", hair("short", "#d8b26a"), ("boot", "crutch"), "#2e8b57"),
    ("KAN", "9", "#f0c8a6", hair("short", "#b08a5a"), ("bootL", "crutch"), None),
    ("OLI", "17", "#6b4226", hair("buzz", "#14141f"), ("crutch", "cast"), None),
    ("MUS", "10", "#a0673f", hair("curly", "#1c140f"), ("crutch", "thighL"), None),
    ("DAV", "19", "#6b4226", hair("buzz", "#14141f"), ("thigh",), None),
    ("LAI", "27", "#efc49e", hair("short", "#3a2a1a") + BEARD("#3a2a1a"), ("boot", "crutch"), None),
]
for n, num, skin, hs, inj, kit in B:
    sprites.append(player(n, num, kit or FCB, kit or FCB, kit or FCB, "#fff", skin, hs, inj))
# Bayern women (fit): no shirt numbers, the name chips identify them
W = [("HAR", "#f0c8a6", hair("pony", "#e2c27a")), ("BUE", "#f0c8a6", hair("pony", "#d9b46a")),
     ("GWI", "#efc49e", hair("pony", "#b8894f")), ("VIG", "#f0c8a6", hair("bun", "#c9a46a"))]
for n, skin, hs in W:
    sprites.append(player(n, "", FCB, FCB, FCB, "#fff", skin, hs))
sprites.append(player("REF", "", "#111111", "#111111", "#111111", "#ffd23f", "#e3b48c", hair("short", "#6b4a2a")))

# props
BOOK = (f'<rect x="-110" y="-150" width="220" height="150" rx="10" fill="#1a3a6b" stroke="{INK}" stroke-width="7"/>'
        f'<rect x="-100" y="-142" width="200" height="134" rx="6" fill="#f4efe6" stroke="{INK}" stroke-width="3"/>'
        f'<path d="M0,-142 L0,-8" stroke="{INK}" stroke-width="4"/>'
        '<text x="-50" y="-112" text-anchor="middle" font-family="Inter" font-weight="900" font-size="20" fill="#1a3a6b">DFB RULES</text>'
        + "".join(f'<rect x="-90" y="{-96 + k * 14}" width="{70 - (k * 9) % 20}" height="6" rx="3" fill="#9aa3ad"/>' for k in range(5))
        + "".join(f'<rect x="12" y="{-130 + k * 14}" width="{76 - (k * 7) % 22}" height="6" rx="3" fill="#9aa3ad"/>' for k in range(8))
        + '<g transform="rotate(-14 40 -70)"><rect x="-30" y="-98" width="150" height="50" rx="8" fill="none" stroke="#e0412f" stroke-width="7"/>'
        '<text x="45" y="-62" text-anchor="middle" font-family="Inter" font-weight="900" font-size="26" fill="#e0412f">NOT ALLOWED</text></g>')
SIGN = (f'<rect x="-12" y="-260" width="24" height="260" fill="#7a5230" stroke="{INK}" stroke-width="5"/>'
        f'<rect x="-170" y="-300" width="340" height="110" rx="8" fill="#a8743f" stroke="{INK}" stroke-width="7"/>'
        '<path d="M-160,-270 L160,-270 M-160,-240 L160,-240 M-160,-210 L160,-210" stroke="#8a5d30" stroke-width="3"/>'
        '<text x="0" y="-228" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="#fff6e0" stroke="#3a2410" stroke-width="3" paint-order="stroke">KREISLIGA</text>')
COW = (f'<ellipse cx="0" cy="4" rx="150" ry="20" fill="#000" opacity="0.3"/>'
       + "".join(f'<rect x="{x}" y="-90" width="22" height="90" rx="6" fill="#f4f4f2" stroke="{INK}" stroke-width="5"/>' for x in (-110, -70, 50, 90))
       + f'<rect x="-130" y="-200" width="250" height="120" rx="55" fill="#f4f4f2" stroke="{INK}" stroke-width="7"/>'
       '<path d="M-90,-190 Q-60,-150 -96,-120 Q-120,-150 -90,-190 Z M10,-200 Q50,-160 20,-110 Q-10,-150 10,-200 Z M70,-150 Q100,-140 90,-100 Q60,-110 70,-150 Z" fill="#14141f"/>'
       f'<ellipse cx="150" cy="-190" rx="55" ry="48" fill="#f4f4f2" stroke="{INK}" stroke-width="7"/>'
       f'<ellipse cx="182" cy="-170" rx="30" ry="22" fill="#f3b3b8" stroke="{INK}" stroke-width="5"/>'
       f'<circle cx="140" cy="-205" r="7" fill="{INK}"/><circle cx="174" cy="-205" r="7" fill="{INK}"/>'
       f'<path d="M110,-232 L95,-262 M190,-232 L205,-262" stroke="#d9c49a" stroke-width="9" stroke-linecap="round"/>'
       f'<circle cx="150" cy="-128" r="14" fill="#e6b422" stroke="{INK}" stroke-width="4"/>'
       f'<path d="M-130,-170 Q-170,-150 -160,-110" stroke="{INK}" stroke-width="6" fill="none"/>')
STAND = (f'<rect x="-150" y="-150" width="300" height="150" fill="#f4efe6" stroke="{INK}" stroke-width="7"/>'
         f'<path d="M-175,-150 L175,-150 L150,-210 L-150,-210 Z" fill="#dc052d" stroke="{INK}" stroke-width="7"/>'
         '<path d="M-120,-150 L-100,-210 M-60,-150 L-40,-210 M0,-150 L0,-210 M60,-150 L40,-210 M120,-150 L100,-210" stroke="#fff" stroke-width="10"/>'
         '<text x="0" y="-104" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#8a3a1a">BRATWURST</text>'
         '<text x="0" y="-58" text-anchor="middle" font-family="Inter" font-weight="800" font-size="30" fill="#14141f">2,50 €</text>')
sprites.append(sprite("book", BOOK, 260, 200, 175))
sprites.append(sprite("sign", SIGN, 380, 340, 320))
sprites.append(sprite("cow", COW, 480, 320, 290))
sprites.append(sprite("stand", STAND, 400, 260, 230))
sprites.append(ball())

write(EP, sprites, "", extra_css="""
    .bub.follow { font-size: 58px; padding: 16px 30px; border-radius: 44px; }
    .bub.small { font-size: 30px; padding: 8px 16px; }
    .bub.fcb { background: #dc052d; color: #fff; }
    .statpanel { display: flex; gap: 40px; padding: 30px 40px; background: rgba(26,26,46,0.92); border: 6px solid #ffd23f; border-radius: 26px; box-shadow: 10px 10px 0 #1a1a2e; box-sizing: border-box; }
    .sp-col { flex: 1; display: flex; flex-direction: column; align-items: center; }
    .sp-h { font: 900 44px/1 "Inter"; color: #f4efe6; } .sp-sub { margin-top: 8px; font: 700 22px/1 "CouldMono"; color: #ffd23f; letter-spacing: 0.06em; }
    .sp-bar { position: relative; margin-top: 18px; width: 130px; height: 230px; background: rgba(255,255,255,0.08); border: 4px solid #f4efe6; border-radius: 14px; overflow: hidden; }
    .sp-fill { position: absolute; left: 0; right: 0; bottom: 0; height: 0; } .sp-fill.m { background: #6b7280; } .sp-fill.w { background: #dc052d; }
    .sp-n { margin-top: 10px; font: 900 72px/1 "Inter"; color: #f4efe6; } .sp-k { margin-top: 6px; font: 700 22px/1 "CouldMono"; color: #c9c3b6; }""")
