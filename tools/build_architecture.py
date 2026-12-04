"""Draws site/assets/architecture.svg (English). Run: python3 tools/build_architecture.py"""
import sys
from html import escape

W, H = 1280, 980
o = []
def add(s): o.append(s)

def esc(s):
    # **bold** segments become dark bold tspans
    parts = s.split('**')
    return ''.join(f'<tspan font-weight="700" fill="#2E3D38">{escape(p)}</tspan>' if i % 2 else escape(p) for i, p in enumerate(parts))

def group(x, y, w, h, title, sub, dark=False):
    head = '#2E3D38' if dark else '#4A7C6F'
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="#E6F0E9" stroke="#A8C5B4" stroke-width="1.5"/>')
    add(f'<rect x="{x}" y="{y}" width="{w}" height="56" rx="18" fill="{head}"/>')
    add(f'<rect x="{x}" y="{y+36}" width="{w}" height="20" fill="{head}"/>')
    add(f'<text x="{x+22}" y="{y+26}" class="group">{escape(title)}</text>')
    add(f'<text x="{x+22}" y="{y+45}" class="groupsub">{escape(sub)}</text>')

def card(x, y, w, h, title, lines=(), tag=None, step=18, cls='card'):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" class="{cls}"/>')
    ty = y + 23
    if tag:
        add(f'<text x="{x+16}" y="{y+22}" class="tag">{escape(tag)}</text>')
        ty = y + 43
    add(f'<text x="{x+16}" y="{ty}" class="title">{escape(title)}</text>')
    for i, l in enumerate(lines):
        add(f'<text x="{x+16}" y="{ty+21+i*step}" class="body">{esc(l)}</text>')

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
group(40, 104, 360, 460, 'Mobile app', 'Expo SDK 58 · React Native · TypeScript · iOS + Android')
mob = [
    ('Screens', 'Expo Router · NativeWind · he / en / es, RTL'),
    ('Sign-in', 'Email + password · Google · Apple'),
    ('React Query + offline', 'Cache on the phone, writes queued offline'),
    ('AsyncStorage', 'Session, theme, language, last wallet'),
    ('Local notifications', 'Inactivity reminders, no server needed'),
    ('In-app purchases', 'RevenueCat SDK · monthly / yearly + trial'),
]
for i, (t, b) in enumerate(mob):
    card(58, 174 + i * 64, 324, 54, t, [b])

# ---------- left: admin dashboard ----------
group(40, 592, 360, 182, 'Admin dashboard', 'Next.js 16 · React · Tailwind · Vercel')
card(58, 662, 164, 96, 'Users & access', ['Status, expiry,', 'access grants,', 'block, delete'])
card(236, 662, 146, 96, 'Analytics', ['Active, fading,', 'inactive users,', 'store subs'])

# ---------- middle ----------
card(470, 104, 320, 104, 'Shared packages', ['**@kaspilo/shared**  money, periods, types', '**@kaspilo/tokens**  one design system', 'Used by mobile + web (light / dark)'], step=19)
card(470, 222, 320, 122, 'RevenueCat', ['App Store + Google Play subscriptions', 'Checks receipts, gets store events', 'Webhook → Supabase sets access'], tag='PAYMENTS', cls='card-accent')
# push
add('<rect x="470" y="446" width="320" height="160" rx="18" class="card"/>')
add('<text x="488" y="474" class="title">Expo Push Service</text>')
add('<text x="488" y="495" class="body">One API, sends to both platforms</text>')
card(488, 512, 134, 78, 'Apple APNs', ['iPhone push', 'key made by EAS'])
card(638, 512, 134, 78, 'Firebase FCM', ['Android push', 'FCM v1'], cls='card-accent')
# money rule
card(470, 690, 320, 84, 'Money is never a float', ['Integers in agorot / cents,', 'formatted in one place'])

# ---------- right: Supabase ----------
group(850, 104, 390, 670, 'Supabase', 'Backend · separate dev and prod projects', dark=True)
card(868, 174, 354, 60, 'Auth', ['Email + password, Google, Apple · code reset'])
card(868, 244, 354, 100, 'Edge Functions (Deno)', [
    '**auth-password**  pepper, 5-try lock, leak check',
    '**revenuecat-webhook / sync**  recompute access',
    '**apple-revoke**  on account delete'], step=19)
card(868, 354, 354, 82, 'API · PostgREST + RPC', ['Totals RPCs, request limits per user', 'Admin RPCs check is_admin() first'])
card(868, 446, 354, 116, 'pg_cron · daily jobs (UTC)', [
    '**00:05**  expired plans lose access',
    '**00:20**  clean old store webhooks',
    '**08:00**  renewal reminders via pg_net',
    '**23:30**  analytics rollup'])
card(868, 572, 354, 186, 'PostgreSQL + Row Level Security', [
    'profiles · user_settings · wallets · cards',
    'categories · transactions · recurring_rules',
    'goals · goal_deposits · push_tokens',
    'store_subscriptions · analytics_*',
    '',
    '**Each user sees only their own rows.**',
    'Money tables also need has_access().',
    'Up to 4 wallets, enforced in the database.'])

# ---------- arrows ----------
arrow(400, 262, 470, 'purchase', accent=True)
arrow(790, 300, 850, 'webhook', accent=True)
arrow(400, 395, 850, 'supabase-js · publishable key · RLS', lx=630, pill=True)
arrow(850, 500, 790, 'pg_net', dashed=True)
arrow(470, 530, 400, 'push', dashed=True)
arrow(400, 648, 850, 'admin RPCs · is_admin()', lx=630, pill=True)

# ---------- delivery strip ----------
group(40, 800, 1200, 152, 'Delivery', 'GitHub Actions · EAS · Vercel')
dl = [
    ('CI on every push', ['Types, lint, tests, secret scan,', 'migrations on a fresh database']),
    ('Deploy to prod', ['Started by hand from main,', "waits for the owner's approval"]),
    ('EAS Build + Update', ['Store builds for iOS + Android,', 'JS-only updates without review']),
    ('Keep-alive', ['Daily query so the free Supabase', 'project never pauses']),
]
for i, (t, ls) in enumerate(dl):
    card(58 + i * 295, 866, 279, 72, t, ls)

add('</svg>')
open(sys.argv[1] if len(sys.argv) > 1 else 'site/assets/architecture.svg', 'w').write('\n'.join(o) + '\n')
