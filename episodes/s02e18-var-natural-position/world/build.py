"""S2E18 world layer (from S2E15/17): Bayern's injured players (all red, with crutches, casts, bandages, a wheelchair) vs Manchester United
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


ARS, CITY = "#db0007", "#6cabdd"
sprites = []


def arsenal(name, num, skin, hs, inj=()):
    svg_sprite = player(name, num, ARS, "#f4f4f2", ARS, "#fff", skin, hs, inj)
    return svg_sprite.replace(f'height="34" rx="8" fill="{ARS}"', 'height="34" rx="8" fill="#f4f4f2"')   # white sleeves


A = [("GYO", "14", "#efc49e", hair("short", "#3a2a1a") + BEARD("#3a2a1a")), ("TIM", "12", "#7a4b2a", hair("buzz", "#14141f")),
     ("A3", "6", "#a0673f", hair("buzz", "#14141f")), ("A4", "41", "#efc49e", hair("short", "#6b4a2a")), ("A5", "8", "#efc49e", hair("short", "#d8b26a"))]
for n, num, skin, hs in A:
    sprites.append(arsenal(n, num, skin, hs))
C = [("GVA", "24", "#efc49e", hair("short", "#14141f")), ("C2", "16", "#efc49e", hair("quiff", "#6b4a2a")), ("C3", "47", "#e8c29a", hair("short", "#3a2a1a")),
     ("C4", "5", "#7a4b2a", hair("buzz", "#14141f"))]
for n, num, skin, hs in C:
    sprites.append(player(n, num, CITY, "#f4f4f2", CITY, "#fff", skin, hs))
sprites.append(player("DON", "", "#2a2f3a", "#2a2f3a", "#2a2f3a", "#fff", "#e8c29a", hair("short", "#14141f") + BEARD("#14141f")))
sprites.append(player("MGR", "", "#1a2440", "#1a2440", "#1a2440", "#fff", "#e3b48c", hair("short", "#3a2a1a")))
sprites.append(player("REF", "", "#111111", "#111111", "#111111", "#ffd23f", "#e3b48c", hair("short", "#6b4a2a")))

BAG = (f'<rect x="-70" y="-90" width="140" height="80" rx="22" fill="#1a1a2e" stroke="{INK}" stroke-width="6"/>'
       f'<path d="M-40,-90 Q0,-150 40,-90" stroke="{INK}" stroke-width="10" fill="none"/>'
       '<path d="M-60,-62 L60,-62" stroke="#db0007" stroke-width="6"/><text x="0" y="-26" text-anchor="middle" font-family="Inter" font-weight="900" font-size="22" fill="#fff">MY BALL</text>')
SCR = lambda w, h: (f'<rect x="{-w // 2}" y="{-h}" width="{w}" height="{h}" rx="8" fill="#0d1b2a" stroke="{INK}" stroke-width="6"/>'
                    f'<rect x="{-w // 2 + 8}" y="{-h + 8}" width="{w - 16}" height="{h - 16}" rx="4" fill="#1f9d55"/>'
                    f'<path d="M{-w // 6},{-h // 2} l{w // 10},{h // 6} l{w // 5},{-h // 3}" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
VARROOM = (f'<rect x="-260" y="-120" width="520" height="40" rx="6" fill="#3a3f48" stroke="{INK}" stroke-width="6"/>'
           f'<rect x="-240" y="-80" width="20" height="80" fill="#2b2f36"/><rect x="220" y="-80" width="20" height="80" fill="#2b2f36"/>'
           f'<g transform="translate(-130,-130)">{SCR(200, 130)}</g><g transform="translate(130,-130)">{SCR(200, 130)}</g>'
           f'<text x="0" y="-290" text-anchor="middle" font-family="Inter" font-weight="900" font-size="40" fill="#f4efe6" stroke="{INK}" stroke-width="3" paint-order="stroke">VAR ROOM</text>'
           f'<rect x="-60" y="-70" width="60" height="70" rx="6" fill="#14141f"/><rect x="40" y="-70" width="60" height="70" rx="6" fill="#14141f"/>'
           f'<g transform="translate(200,-130)"><path d="M-22,0 L-30,-60 L30,-60 L22,0 Z" fill="#e0412f" stroke="{INK}" stroke-width="5"/>'
           '<path d="M-14,0 L-19,-60 M0,0 L0,-60 M14,0 L19,-60" stroke="#fff" stroke-width="6"/>'
           + "".join(f'<circle cx="{x}" cy="{y}" r="11" fill="#fff6d0" stroke="{INK}" stroke-width="2"/>' for x, y in ((-18, -66), (0, -74), (18, -66), (-8, -84), (10, -86))) + '</g>')
sprites.append(sprite("bag", BAG, 160, 170, 155))
sprites.append(sprite("varroom", VARROOM, 560, 360, 330))
sprites.append(ball())

write(EP, sprites, "", extra_css="""
    .bub.follow { font-size: 58px; padding: 16px 30px; border-radius: 44px; }
    .bub.small { font-size: 30px; padding: 8px 16px; }
    .bub.city { background: #6cabdd; color: #14141f; } .bub.ars { background: #db0007; color: #fff; }
    .chip.var { background: #1f9d55; border-color: #0d1b2a; } .chip.var .ck { color: #d6ffe6; } .chip.var .cv { color: #fff; font-size: 70px; }
    .chip.varred { background: #e0412f; border-color: #0d1b2a; } .chip.varred .ck { color: #ffe0dc; } .chip.varred .cv { color: #fff; font-size: 66px; }
    .chip.lvl { background: #14141f; border-color: #ffd23f; } .chip.lvl .ck { color: #ffd23f; } .chip.lvl .cv { color: #ffd23f; font-size: 56px; }
    .topline { font: 900 42px/1 "Inter"; color: #fff; padding: 10px 22px; background: #db0007; border: 5px solid #14141f; border-radius: 14px; box-shadow: 6px 6px 0 #14141f; white-space: nowrap; }
    .topline b { color: #6cabdd; }""")
