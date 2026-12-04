"""Draws site/assets/architecture.svg (English). Run: python3 tools/build_architecture.py"""
import sys
from html import escape

W, H = 1280, 884
o = []
def add(s): o.append(s)

def group(x, y, w, h, title, sub, dark=False):
    head = '#2E3D38' if dark else '#4A7C6F'
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="#E6F0E9" stroke="#A8C5B4" stroke-width="1.5"/>')
    add(f'<rect x="{x}" y="{y}" width="{w}" height="56" rx="18" fill="{head}"/>')
    add(f'<rect x="{x}" y="{y+36}" width="{w}" height="20" fill="{head}"/>')
    add(f'<text x="{x+22}" y="{y+26}" class="group">{escape(title)}</text>')
    add(f'<text x="{x+22}" y="{y+45}" class="groupsub">{escape(sub)}</text>')

def card(x, y, w, h, title, tag=None, cls='card'):
    """Title-only card; the title sits in the vertical middle (under the tag, if any)."""
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" class="{cls}"/>')
    if tag:
        add(f'<text x="{x+16}" y="{y + h/2 - 6:.0f}" class="tag">{escape(tag)}</text>')
        add(f'<text x="{x+16}" y="{y + h/2 + 16:.0f}" class="title">{escape(title)}</text>')
    else:
        add(f'<text x="{x+16}" y="{y + h/2 + 5:.0f}" class="title">{escape(title)}</text>')

def arrow(x1, y, x2, label=None, lx=None, accent=False, dashed=False, pill=False):
    color = '#C9804F' if accent else '#4A7C6F'
    m = 'arrow-accent' if accent else 'arrow'
    d = ' stroke-dasharray="6 5"' if dashed else ''
    add(f'<line x1="{x1}" y1="{y}" x2="{x2}" y2="{y}" stroke="{color}" stroke-width="2"{d} marker-end="url(#{m})"/>')
    if label:
        lx = lx if lx is not None else (x1 + x2) / 2
        cls = 'edge-accent' if accent else 'edge'
        if pill:
            w = len(label) * 6.9 + 24
            add(f'<rect x="{lx-w/2:.0f}" y="{y-13}" width="{w:.0f}" height="26" rx="13" fill="#F5F1E8" stroke="{color}" stroke-width="1.5"/>')
            add(f'<text x="{lx}" y="{y+4}" class="{cls}" text-anchor="middle">{escape(label)}</text>')
        else:
            add(f'<text x="{lx}" y="{y-8}" class="{cls}" text-anchor="middle">{escape(label)}</text>')

add(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif">
  <title>Kaspilo architecture</title>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#4A7C6F"/></marker>
    <marker id="arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#C9804F"/></marker>
    <style>
      .h1 {{ font-size: 26px; font-weight: 700; fill: #2E3D38; }}
      .sub {{ font-size: 14px; fill: #485751; }}
      .group {{ font-size: 18px; font-weight: 700; fill: #FFFFFF; }}
      .groupsub {{ font-size: 12.5px; fill: #E6F0E9; }}
      .title {{ font-size: 15px; font-weight: 600; fill: #2E3D38; }}
      .body {{ font-size: 12.5px; fill: #485751; }}
      .edge {{ font-size: 12px; font-weight: 600; fill: #4A7C6F; }}
      .edge-accent {{ font-size: 12px; font-weight: 600; fill: #A8622F; }}
      .card {{ fill: #FFFFFF; stroke: #E4DFD2; stroke-width: 1.5; }}
      .card-accent {{ fill: #FFF8F1; stroke: #E8C3A3; stroke-width: 1.5; }}
      .tag {{ font-size: 10.5px; font-weight: 700; fill: #A8622F; letter-spacing: 0.6px; }}
    </style>
  </defs>
  <rect width="{W}" height="{H}" rx="24" fill="#F5F1E8"/>
  <text x="40" y="54" class="h1">Kaspilo · architecture</text>
  <text x="40" y="78" class="sub">One Supabase backend behind the mobile app and the admin dashboard. Row Level Security on every table.</text>''')

# ---------- left: mobile app ----------
group(40, 104, 360, 424, 'Mobile app', 'Expo SDK 58 · React Native · TypeScript · iOS + Android')
for i, t in enumerate(['Screens', 'Sign-in', 'React Query + offline', 'AsyncStorage', 'Local notifications', 'In-app purchases']):
    card(58, 174 + i * 58, 324, 48, t)

# ---------- left: admin dashboard ----------
group(40, 548, 360, 134, 'Admin dashboard', 'Next.js 16 · React · Tailwind · Vercel')
card(58, 618, 164, 48, 'Users & access')
card(236, 618, 146, 48, 'Analytics')

# ---------- middle ----------
card(470, 140, 320, 76, 'RevenueCat', tag='PAYMENTS', cls='card-accent')
add('<rect x="470" y="470" width="320" height="112" rx="18" class="card"/>')
add('<text x="488" y="500" class="title">Expo Push Service</text>')
card(488, 516, 134, 48, 'Apple APNs')
card(638, 516, 134, 48, 'Firebase FCM', cls='card-accent')

# ---------- right: Supabase ----------
group(850, 104, 390, 578, 'Supabase', 'Backend · separate dev and prod projects', dark=True)
for i, t in enumerate(['Edge Functions', 'Auth', 'API · PostgREST + RPC', 'pg_cron · daily jobs', 'PostgreSQL + Row Level Security']):
    card(868, 174 + i * 103, 354, 80, t)

# ---------- arrows ----------
arrow(400, 165, 470, 'purchase', accent=True)
arrow(790, 200, 850, 'webhook', accent=True)
arrow(400, 420, 850, 'supabase-js · publishable key · RLS', lx=630, pill=True)
arrow(850, 525, 790, 'push', dashed=True)
arrow(470, 500, 400, 'push', dashed=True)
arrow(400, 630, 850, 'admin RPCs', lx=630, pill=True)

# ---------- delivery strip ----------
group(40, 712, 1200, 142, 'Delivery', 'GitHub Actions · EAS · Vercel')
for i, t in enumerate(['CI on every push', 'Deploy to prod, with approval', 'EAS Build + Update', 'Daily keep-alive']):
    card(58 + i * 295, 784, 279, 52, t)

add('</svg>')
open(sys.argv[1] if len(sys.argv) > 1 else 'site/assets/architecture.svg', 'w').write('\n'.join(o) + '\n')
