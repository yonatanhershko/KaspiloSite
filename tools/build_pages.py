#!/usr/bin/env python3
"""Writes the Kaspilo site pages (Hebrew + English) into ../site from the copy below.

Edit texts here, then run:  python3 tools/build_pages.py
Everything else (css/, js/, assets/) is hand-written and not touched.
"""
import json
import re
from datetime import date
from pathlib import Path

# Custom domain on GitHub Pages (repo yonatanhershko/KaspiloSite). Keep the trailing slash.
BASE = 'https://kaspilo.com/'
BASE_PATH = '/' + BASE.split('/', 3)[3]  # '/' for a user site, '/repo/' for a project site
UPDATED = date.today().isoformat()  # build date: sitemap lastmod and schema dateModified

OUT = Path(__file__).resolve().parent.parent / 'site'
IG = 'https://www.instagram.com/kaspilo_'
LI = 'https://www.linkedin.com/in/yonatan-hershko-022718255'
# Umami: cookieless visit counts (country, device, referrer). Only counts on the live domain.
UMAMI = '<script defer src="https://cloud.umami.is/script.js" data-website-id="b3d0606e-a835-4f2b-be89-c178841551d6" data-domains="kaspilo.com,www.kaspilo.com"></script>'
STORE_IOS = 'https://apps.apple.com/app/id6837977498'
IOS_ID = '6837977498'
STORE_ANDROID = 'https://play.google.com/store/apps/details?id=com.kaspilo.app'
# Privacy policy, terms and support (same page the App Store and Google Play listings link to).
PRIVACY = 'https://wakeful-wolverine-75e.notion.site/Kaspilo-Privacy-Support-41e9ad375d4f803cb775eb220c31cdde'

# "Your money map" survey (Google Form, Hebrew): short questionnaire before a Zoom call.
SURVEY = 'https://docs.google.com/forms/d/e/1FAIpQLScU-YYCuBnRg9MtivJd-E5lXvf9zbECI70hrnYajblcBRB4Yg/viewform'

APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>'
PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/></svg>'
IG_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>'
LI_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0"/></svg>'
FORM_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><rect x="9" y="2.5" width="6" height="4" rx="1.4"/><path d="M8.5 13.5l2.3 2.3 4.7-4.8"/></svg>'
ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
SUN = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>'
MOON = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'

# Hebrew spellings people search for. The brand is written קספילו; כספילו was the old spelling on this site.
ALT_NAMES = ['קספילו', 'כספילו']

C = {
  'he': dict(
    dir='rtl', locale='he_IL', prefix='', other='en', other_href='en/', other_label='EN', other_name='English',
    title='קספילו (כספילו) · אפליקציה לניהול הוצאות ותקציב משותף',
    desc='קספילו היא אפליקציה פשוטה לניהול הוצאות ותקציב: ארנקים משותפים לזוגות ולמשפחות, יעדי חיסכון, סטטיסטיקה חודשית וזיהוי רכישות ב-Apple Pay. בלי לחבר חשבון בנק.',
    skip='דילוג לתוכן', menu='תפריט', download='הורדה', download_label='הורדה של קספילו', home_label='קספילו, לדף הבית',
    theme_dark='מעבר למצב לילה', theme_light='מעבר למצב יום', scroll='גללו', new_tab='(נפתח בחלון חדש)',
    nav=[('how', 'ארנקים'), ('stats', 'סטטיסטיקה'), ('notify', 'התראות'), ('save', 'חיסכון'), ('faq', 'שאלות')],
    hero=('קספילו · ניהול הוצאות בלי כאב ראש', 'כל הכסף שלך,<br><em>במקום אחד</em>.', 'קספילו היא אפליקציה לניהול הוצאות ותקציב משותף לאייפון ולאנדרואיד. רושמים הוצאה בשנייה, רואים לאן הכסף הולך, וחוסכים למה שחשוב.'),
    how=('ארנקים', 'אישי, משפחה <em>ועסק</em>.', 'כמה ארנקים באפליקציה אחת. משתפים ארנק עם בן או בת הזוג, וכולם רואים את אותם מספרים.', 'העבירו עכבר על הארנק. לחיצה מסובבת אותו'),
    coins=('כל שקל נספר', 'הכסף יוצא.<br><em>קספילו ממיינת אותו.</em>', 'כל הוצאה נוחתת בקטגוריה שלה, ככה תמיד יודעים לאן הלך החודש.'),
    stats=('סטטיסטיקה', 'לאן הלך <em>הכסף</em> החודש?', 'העבירו עכבר על עמודה'),
    notify=('התראות חכמות', 'שילמת? <em>קספילו כבר יודעת</em>.', 'משלמים ב-Apple Pay או ב-Google Wallet, וקספילו מזהה את הרכישה ומציעה לרשום אותה בלחיצה אחת.', 'לחצו על ההתראה'),
    save=('חיסכון', 'חוסכים <em>למה שחשוב</em>.', 'מגדירים יעד, מפקידים מתי שנוח, ורואים כמה נשאר. ההפקדות נשמרות בנפרד מההוצאות.', 'נחסך עד עכשיו'),
    offline=('עובד גם אופליין', 'גם <em>בלי קליטה</em>.', 'אין אינטרנט? רושמים כרגיל. כל פעולה נשמרת בתור במכשיר ומסתנכרנת לבד כשהחיבור חוזר.', 'המשיכו לגלול כדי לחזור לרשת'),
    faq_eyebrow='שאלות נפוצות', faq_title='שאלות <em>ותשובות</em>.',
    faq=[
      ('אפשר לנהל תקציב משותף עם בן או בת הזוג?', 'כן. פותחים ארנק משותף ומצרפים אליו עד שלושה אנשים, כך שכולם יכולים לעקוב ולתעד יחד את ההוצאות. בנוסף, אפשר לנהל עד ארבעה ארנקים, למשל ארנק אישי, זוגי, עסקי או לטיול.'),
      ('אפשר להגדיר יעדי חיסכון?', 'כן! אפשר ליצור יעדי חיסכון ללא הגבלה, לעקוב אחר ההתקדמות של כל אחד מהם ולראות כמה כבר חסכתם וכמה עוד נותר עד להשגת היעד. כך תוכלו להפוך את המטרות שלכם לתוכנית מעשית ולהתקדם אליהן בקצב שלכם.'),
      ('האם קספילו מתחברת לחשבון הבנק שלי?', 'לא. קספילו לא מתחברת לחשבון הבנק. המטרה שלה היא לעזור לכם להיות מודעים יותר להתנהלות הכספית שלכם, באמצעות מעקב פשוט אחר ההכנסות, ההוצאות ויעדי החיסכון. כך תוכלו להבין לאן הכסף הולך, לזהות הרגלים ולנהל את התקציב בצורה מסודרת ונוחה.'),
      ('האם קספילו נותנת ייעוץ פיננסי?', 'לא. קספילו היא כלי למעקב ולתכנון אישי. היא לא נותנת ייעוץ פיננסי, ייעוץ השקעות או ייעוץ מס. ההחלטות נשארות אצלכם.'),
      ('איך עובד הזיהוי האוטומטי של רכישות?', 'באייפון מגדירים פעם אחת אוטומציה באפליקציית קיצורים (Shortcuts), ומאותו רגע רכישות ב-Apple Pay נקלטות לבד. רכישות שנקלטות נרשמות במטבע הראשי. הוצאות במטבע זר אפשר להוסיף ידנית.'),
      ('האם הנתונים שלי פרטיים?', 'הנתונים נשמרים בשרת עם הרשאות שנאכפות ברמת מסד הנתונים: רק מי שחבר בארנק יכול לראות אותו.'),
      ('זה עובד גם בלי אינטרנט?', 'כן. רושמים כרגיל, הפעולות נשמרות בתור במכשיר ומסתנכרנות לבד כשהחיבור חוזר.'),
      ('באילו שפות ומכשירים?', 'עברית, אנגלית וספרדית, במצב בהיר או כהה. יש גרסה לאייפון ולאנדרואיד.'),
      ('כמה זה עולה?', 'מתחילים ב-14 ימי ניסיון בחינם, ואחר כך בוחרים מנוי חודשי או שנתי.'),
      ('מה ההבדל בין קספילו לגיליון תקציב באקסל?', 'בגיליון צריך לזכור לפתוח את הקובץ, להקליד ולסכם לבד. בקספילו רושמים הוצאה מהטלפון בשנייה, כל הוצאה משויכת לקטגוריה, הסטטיסטיקה החודשית מתעדכנת לבד, ובארנק משותף כולם רואים את אותם מספרים בזמן אמת. זה עובד גם בלי אינטרנט.'),
      ('קספילו מתאימה גם לעסק קטן או לפרילנסר?', 'אפשר לפתוח ארנק עסקי נפרד מהארנק האישי, ככה הוצאות העסק לא מתערבבות עם הבית. קספילו היא כלי מעקב, לא תוכנת הנהלת חשבונות: היא לא מפיקה חשבוניות ולא מחליפה רואה חשבון.'),
      ('איך מתחילים?', 'מורידים את קספילו מ-App Store או מ-Google Play, פותחים ארנק ראשון ורושמים הוצאה ראשונה. כל התהליך לוקח פחות מדקה, ו-14 הימים הראשונים בחינם.'),
      ('קספילו או כספילו, איך כותבים?', 'השם הרשמי בעברית הוא קספילו, ובאנגלית Kaspilo. יש מי שכותבים כספילו, וזו אותה אפליקציה בדיוק.'),
      ('מי עומד מאחורי קספילו?', 'קספילו פותחה בישראל על ידי יונתן הרשקו, מפתח תוכנה שבנה את האפליקציה, את השרת ואת האתר. אפשר לפנות אלינו בכתובת <a href="mailto:mykaspilo@gmail.com">mykaspilo@gmail.com</a>.'),
    ],
    money_map=dict(
      title='המפה <em>הכספית שלכם</em>.',
      text='אנחנו מזמינים אתכם לענות על שאלון קצר, ומשם להמשיך יחד לשיחת זום. נציב יעדים, נעבור על ההוצאות וההכנסות, נראה לאן הכסף הולך, ונגלה כמה באמת נשאר כל חודש. ככה נטמיע התנהלות כלכלית בריאה, ואת הכול נכניס לאפליקציה של קספילו, כדי שהמפה תישאר איתכם, ותמשיך גם אחרי השיחה.',
      button='למילוי השאלון הקצר', free='השאלון והשיחה בחינם, בלי שום תשלום.', note='שיחת זום של 30 דקות. ליווי פיננסי, לא ייעוץ.',
      stops=('שאלון קצר', 'זום', 'המפה שלכם'), alt='מסלול על מפה: שאלון קצר, שיחת זום, והמפה הכספית שלכם'),
    side_what=('מה זה קספילו?', 'קספילו (נכתב גם כספילו) היא אפליקציה לניהול הוצאות ותקציב אישי ומשפחתי, לאייפון ולאנדרואיד: רושמים הוצאה בשנייה, רואים לאן הכסף הולך בסטטיסטיקה חודשית, וחוסכים ליעדים. בלי לחבר חשבון בנק.'),
    side_who=('למי זה מתאים?', [
      'למי שרוצה לעקוב בקלות אחר ההכנסות וההוצאות ולקבל תמונה ברורה של מצב הכסף.',
      'למי שרוצה להציב יעדי חיסכון ומטרות אישיות ולעקוב אחר ההתקדמות בדרך אליהם.',
      'למי שרוצה לעשות סדר בין ארנקים שונים, כמו ארנק אישי, זוגי או עסקי.',
      'למי שמחפש דרך פשוטה ונעימה לנהל את ההתנהלות הכלכלית שלו.']),
    side_know=('כדאי לדעת', 'זיהוי רכישות ב-Apple Pay דורש הגדרה חד-פעמית של אוטומציה באפליקציית קיצורים. לאחר רכישה תישלח אליכם התראה שתאפשר לכם לתעד את ההוצאה בקספילו ולשמור על מעקב עדכני אחר ההוצאות שלכם.', 'קספילו היא לא בנק ולא נותנת ייעוץ פיננסי.'),
    dev=('למפתחים', 'מה יש <em>בתוך הארנק</em>?', 'מונורפו אחד: אפליקציית Expo, דשבורד ב-Next.js ו-Supabase בצד השרת. כל שינוי עובר בדיקות ובנייה ב-GitHub Actions. סכומים נשמרים כמספרים שלמים באגורות, כך ששום שקל לא מתעגל.'),
    arch=('ארכיטקטורה', 'איך הכול <em>מתחבר</em>.', 'האפליקציה והדשבורד מדברים עם אותו Supabase. ההרשאות נאכפות במסד הנתונים עצמו, לא בקוד הלקוח.', 'תרשים הארכיטקטורה של קספילו: אפליקציית Expo ודשבורד Next.js מתחברים לאותו Supabase (התחברות, Edge Functions, API, משימות יומיות ו-PostgreSQL עם RLS). מנויים דרך RevenueCat, התראות פוש דרך Expo Push ל-APNs ול-Firebase, ובנייה ופריסה דרך GitHub Actions ו-EAS'),
    facts=[('אבטחה ברמת השורה', 'מדיניות RLS על כל טבלה: אף אחד לא קורא מידע שלא שלו. טבלאות הכסף בודקות גם שיש מנוי פעיל.'),
           ('משימות מתוזמנות', 'pg_cron רץ כל יום: מנויים שפגו נסגרים, תזכורות חידוש יוצאות כפוש, והאנליטיקה מתעדכנת.'),
           ('CI/CD', 'GitHub Actions בודק כל שינוי, ו-EAS בונה את האפליקציה ל-App Store ול-Google Play.')],
    cta=('הכסף שלך, <em>סוף סוף ברור</em>.', 'מורידים, פותחים ארנק ראשון, ורושמים הוצאה ראשונה תוך פחות מדקה.'),
    footer='© 2026 קספילו', a11y_link='הצהרת נגישות', privacy_link='פרטיות, תנאי שימוש ותמיכה', logo_alt='קספילו',
    store_ios='הורדה מ-App Store', store_android='הורדה מ-Google Play',
    a11y_menu=dict(open='תפריט נגישות', title='נגישות', text='הגדלת טקסט', contrast='ניגודיות גבוהה', calm='עצירת אנימציות', links='הדגשת קישורים', reset='איפוס'),
    a11y_title='הצהרת נגישות · קספילו',
    a11y=[
      ('h1', 'הצהרת נגישות'),
      ('p', 'אנחנו בקספילו רוצים שכל אחד ואחת יוכלו להשתמש באתר בנוחות, כולל אנשים עם מוגבלות. האתר נבנה לפי התקן הישראלי 5568, שמבוסס על הנחיות WCAG 2.0 ברמה AA.'),
      ('h2', 'מה עשינו באתר'),
      ('ul', ['אפשר לנווט בכל האתר עם המקלדת, וקישור "דילוג לתוכן" מופיע בתחילת הדף.',
              'מסגרת פוקוס ברורה מסמנת איפה נמצאים.',
              'מבנה כותרות מסודר ושפת העמוד מוגדרת בכל דף.',
              'לכל תמונה בעלת משמעות יש טקסט חלופי. האנימציה התלת-ממדית היא קישוט, וכל המידע שבה מופיע גם כטקסט.',
              'מי שהגדיר במכשיר "הפחתת תנועה" יקבל אתר בלי אנימציות.',
              'יש מצב יום ומצב לילה, עם ניגודיות צבעים שנבדקה בשניהם.',
              'השאלות הנפוצות בנויות מרכיב סטנדרטי שקוראי מסך מכירים.',
              'בכל דף יש תפריט נגישות (הכפתור העגול בפינה) להגדלת טקסט, ניגודיות גבוהה, עצירת אנימציות והדגשת קישורים.']),
      ('h2', 'מגבלות ידועות'),
      ('ul', ['תרשים הארכיטקטורה כתוב באנגלית. התיאור שלו מופיע בטקסט החלופי.',
              'את הרכיבים האינטראקטיביים בסצנה התלת-ממדית (לחיצה על הארנק או על ההתראה) אי אפשר להפעיל מהמקלדת. אין בהם מידע שלא מופיע גם בטקסט.']),
      ('h2', 'נתקלתם בבעיה?'),
      ('p', 'אם משהו באתר לא נגיש לכם, נשמח לשמוע ולתקן. אפשר לפנות לרכז הנגישות שלנו:'),
      ('ul', ['שם: יונתן הרשקו', 'דוא"ל: <a href="mailto:mykaspilo@gmail.com">mykaspilo@gmail.com</a>']),
      ('p', 'נשתדל לחזור אליכם תוך 5 ימי עסקים.'),
      ('p', 'תאריך עדכון ההצהרה: 3 בדצמבר 2026.'),
    ],
    back='חזרה לדף הבית',
    dev_title='למפתחים · איך קספילו בנויה',
    stack=[('אפליקציה', 'Expo · React Native · TypeScript'), ('שרת ונתונים', 'Supabase · Postgres · RLS'), ('התראות', 'Firebase Cloud Messaging'), ('בנייה ופרסום', 'EAS · App Store · Google Play'), ('CI/CD', 'GitHub Actions: בדיקות ובנייה')],
    dev_desc='איך קספילו בנויה: אפליקציית Expo, דשבורד Next.js ו-Supabase, עם הרשאות RLS במסד הנתונים, GitHub Actions ו-EAS.',
  ),
  'en': dict(
    dir='ltr', locale='en_US', prefix='../', other='he', other_href='../', other_label='עב', other_name='עברית',
    title='Kaspilo · Expense tracker and shared budget app',
    desc='Kaspilo is a simple expense and budget app: shared wallets for couples and families, savings goals, monthly insights and Apple Pay purchase detection. No bank account needed.',
    skip='Skip to content', menu='Menu', download='Download', download_label='Download Kaspilo', home_label='Kaspilo, home',
    theme_dark='Switch to night mode', theme_light='Switch to day mode', scroll='Scroll', new_tab='(opens in a new tab)',
    nav=[('how', 'Wallets'), ('stats', 'Insights'), ('notify', 'Notifications'), ('save', 'Savings'), ('faq', 'FAQ')],
    hero=('Kaspilo · Expense tracking without the headache', 'All your money,<br><em>in one place</em>.', 'Kaspilo is an expense tracker and shared budget app for iPhone and Android. Log an expense in a second, see where your money goes, and save for what matters.'),
    how=('Wallets', 'Personal, family <em>and business</em>.', 'Several wallets in one app. Share a wallet with your partner and everyone sees the same numbers.', 'Hover over the wallet. Click to spin it'),
    coins=('Every shekel counts', 'Money goes out.<br><em>Kaspilo sorts it.</em>', 'Every expense lands in its own category, so you always know where the month went.'),
    stats=('Insights', 'Where did the <em>money</em> go this month?', 'Hover over a column'),
    notify=('Smart notifications', 'Just paid? <em>Kaspilo already knows</em>.', 'Pay with Apple Pay or Google Wallet, and Kaspilo spots the purchase and offers to log it in one tap.', 'Click the notification'),
    save=('Savings', 'Save for <em>what matters</em>.', 'Set a goal, add money whenever it suits you, and see how much is left. Deposits are kept apart from expenses.', 'Saved so far'),
    offline=('Works offline', 'Even <em>with no signal</em>.', "No internet? Log as usual. Every action waits in a queue on your device and syncs on its own when you're back online.", 'Keep scrolling to get back online'),
    faq_eyebrow='FAQ', faq_title='Questions <em>and answers</em>.',
    faq=[
      ('Can I share a budget with my partner?', 'Yes. Open a shared wallet and invite up to three people, so everyone can follow and log expenses together. You can also run up to four wallets, for example personal, couple, business or a trip.'),
      ('Can I set savings goals?', "Yes! Create as many savings goals as you like, follow each one's progress, and see how much you've saved and how much is left. It turns your goals into a real plan you can reach at your own pace."),
      ('Does Kaspilo connect to my bank account?', 'No. Kaspilo does not connect to your bank account. Its purpose is to help you become more aware of your finances through simple tracking of income, expenses and savings goals. That way you can see where the money goes, spot habits and keep your budget organized.'),
      ('Does Kaspilo give financial advice?', 'No. Kaspilo is a tool for personal tracking and planning. It does not give financial, investment or tax advice. The decisions stay with you.'),
      ('How does automatic purchase detection work?', 'On iPhone you set up a one-time automation in the Shortcuts app, and from then on Apple Pay purchases are captured automatically. Captured purchases are recorded in your main currency. You can add foreign-currency expenses manually.'),
      ('Is my data private?', 'Your data is stored on a server with permissions enforced at the database level: only members of a wallet can see it.'),
      ('Does it work without internet?', 'Yes. Log as usual. Actions are queued on your device and sync on their own when the connection is back.'),
      ('Which languages and devices?', 'Hebrew, English and Spanish, in light or dark mode. Available for iPhone and Android.'),
      ('How much does it cost?', 'Start with a free 14-day trial, then choose a monthly or yearly plan.'),
      ('How is Kaspilo different from a budget spreadsheet?', 'A spreadsheet needs you to open the file, type and add things up yourself. In Kaspilo you log an expense from your phone in a second, every expense gets a category, monthly insights update on their own, and in a shared wallet everyone sees the same numbers in real time. It works offline too.'),
      ('Does Kaspilo work for a small business or a freelancer?', "You can open a business wallet that's separate from your personal one, so business costs don't mix with home. Kaspilo is a tracking tool, not accounting software: it doesn't issue invoices or replace an accountant."),
      ('How do I get started?', 'Download Kaspilo from the App Store or Google Play, open your first wallet and log your first expense. It takes under a minute, and the first 14 days are free.'),
      ('Who is behind Kaspilo?', 'Kaspilo was built in Israel by Yonatan Hershko, a software developer who made the app, the backend and this site. You can reach us at <a href="mailto:mykaspilo@gmail.com">mykaspilo@gmail.com</a>.'),
    ],
    money_map=dict(
      title='Your <em>money map</em>.',
      text="We'd love you to answer a short survey, then join us for a Zoom call. We'll set goals, go over your expenses and income, see where the money goes, and find out how much is really left each month. That's how we'll build healthy money habits, and we'll put it all into the Kaspilo app so the map stays with you and keeps going after the call.",
      button='Take the short survey', free='The survey and the call are free. Nothing to pay.', note='A 30-minute Zoom call. Financial coaching, not financial advice. The survey is in Hebrew.',
      stops=('Short survey', 'Zoom', 'Your map'), alt='A route on a map: short survey, Zoom call, and your money map'),
    side_what=('What is Kaspilo?', 'Kaspilo is a personal and family expense and budget app for iPhone and Android: log an expense in a second, see where your money goes with monthly insights, and save toward your goals. No bank account needed.'),
    side_who=('Who is it for?', [
      'Anyone who wants to track income and expenses easily and get a clear picture of their money.',
      'Anyone who wants to set savings goals and personal targets and follow their progress.',
      'Anyone who wants to keep separate wallets in order, like personal, couple or business.',
      'Anyone looking for a simple, pleasant way to manage their finances.']),
    side_know=('Good to know', "Detecting Apple Pay purchases needs a one-time automation in the Shortcuts app. After each purchase you'll get a notification that lets you log the expense in Kaspilo and keep your tracking up to date.", 'Kaspilo is not a bank and does not give financial advice.'),
    dev=('For developers', "What's <em>inside the wallet</em>?", 'One monorepo: an Expo app, a Next.js dashboard and Supabase on the backend. Every change is tested and built in GitHub Actions. Amounts are stored as whole numbers in agorot, so no shekel ever gets rounded.'),
    arch=('Architecture', 'How it all <em>connects</em>.', 'The app and the dashboard talk to the same Supabase. Permissions are enforced in the database itself, not in client code.', 'Kaspilo architecture diagram: the Expo app and the Next.js dashboard connect to one Supabase backend (auth, Edge Functions, API, daily jobs and PostgreSQL with RLS). Subscriptions go through RevenueCat, push goes through Expo Push to APNs and Firebase, and builds and deploys run on GitHub Actions and EAS'),
    facts=[('Row-level security', "An RLS policy on every table: nobody reads data that isn't theirs. Money tables also check for an active subscription."),
           ('Scheduled jobs', 'pg_cron runs daily: expired plans close, renewal reminders go out as push, and analytics roll up.'),
           ('CI/CD', 'GitHub Actions checks every change, and EAS builds the app for the App Store and Google Play.')],
    cta=('Your money, <em>finally clear</em>.', 'Download, open your first wallet, and log your first expense in under a minute.'),
    footer='© 2026 Kaspilo', a11y_link='Accessibility statement', privacy_link='Privacy, terms and support', logo_alt='Kaspilo',
    store_ios='Download on the App Store', store_android='Get it on Google Play',
    a11y_menu=dict(open='Accessibility menu', title='Accessibility', text='Larger text', contrast='High contrast', calm='Stop animations', links='Highlight links', reset='Reset'),
    a11y_title='Accessibility statement · Kaspilo',
    a11y=[
      ('h1', 'Accessibility statement'),
      ('p', 'We want everyone, including people with disabilities, to be able to use this site comfortably. The site follows Israeli Standard 5568, which is based on WCAG 2.0 level AA.'),
      ('h2', 'What we did'),
      ('ul', ['The whole site works with a keyboard, and a "Skip to content" link sits at the top of each page.',
              'A clear focus outline shows where you are.',
              'Headings are in order and every page declares its language.',
              'Every meaningful image has alt text. The 3D animation is decorative, and everything it shows is also written as text.',
              'If your device is set to reduce motion, the site turns animations off.',
              'There is a day mode and a night mode, with color contrast checked in both.',
              'The FAQ uses a standard element that screen readers know.',
              'Every page has an accessibility menu (the round button in the corner) for larger text, high contrast, stopping animations and highlighting links.']),
      ('h2', 'Known limitations'),
      ('ul', ['The architecture diagram is in English only. Its description is in the alt text.',
              "The interactive parts of the 3D scene (clicking the wallet or the notification) can't be used with a keyboard. They hold no information that isn't also in the text."]),
      ('h2', 'Found a problem?'),
      ('p', "If something on the site isn't accessible to you, we'd like to hear about it and fix it. Contact our accessibility coordinator:"),
      ('ul', ['Name: Yonatan Hershko', 'Email: <a href="mailto:mykaspilo@gmail.com">mykaspilo@gmail.com</a>']),
      ('p', 'We aim to reply within 5 business days.'),
      ('p', 'Last updated: December 3, 2026.'),
    ],
    back='Back to the home page',
    dev_title='For developers · How Kaspilo is built',
    stack=[('App', 'Expo · React Native · TypeScript'), ('Backend & data', 'Supabase · Postgres · RLS'), ('Notifications', 'Firebase Cloud Messaging'), ('Build & release', 'EAS · App Store · Google Play'), ('CI/CD', 'GitHub Actions: tests and builds')],
    dev_desc='How Kaspilo is built: an Expo app, a Next.js dashboard and Supabase, with RLS permissions in the database, GitHub Actions and EAS.',
  ),
}


def url(lang, page=''):
  return BASE + ('' if lang == 'he' else 'en/') + page


def head(L, lang, page, title, desc, redirect):
  pre = L['prefix']
  share = title.replace(' (כספילו)', '')  # link previews show the clean name; <title> carries both spellings
  # an old link ending in .html still opens: tidy the address bar to the clean one
  tidy = "if(/\\.html$/.test(location.pathname))history.replaceState(null,'',location.pathname.slice(0,-5)+location.search+location.hash);" if page else ''
  alt = f'''<link rel="canonical" href="{url(lang, page)}">
<link rel="alternate" hreflang="he" href="{url('he', page)}">
<link rel="alternate" hreflang="en" href="{url('en', page)}">
<link rel="alternate" hreflang="x-default" href="{url('he', page)}">'''
  if lang == 'he':
    lang_js = ("if(s==='en'){location.replace('en/'+'" + page + "'+location.hash);return}"
               "if(s||/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|lighthouse|headless/i.test(navigator.userAgent))return;"
               "var L=(navigator.languages||[navigator.language||'']).join(',').toLowerCase(),tz='';"
               "try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}"
               "if(!/(^|,)(he|iw)/.test(L)&&!/Jerusalem|Tel_Aviv/.test(tz))location.replace('en/'+'" + page + "'+location.hash);") if redirect else ''
  else:
    lang_js = ("if(s==='he')location.replace('../'+'" + page + "'+location.hash);") if redirect else ''
  return f'''<!doctype html>
<html lang="{lang}" dir="{L['dir']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
{alt}
<meta name="theme-color" content="#F5F1E8">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{'קספילו' if lang == 'he' else 'Kaspilo'}">
<meta property="og:title" content="{share}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url(lang, page)}">
<meta property="og:image" content="{BASE}assets/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{share}">
<meta property="og:locale" content="{L['locale']}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{share}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{BASE}assets/og-image.jpg">
<meta name="twitter:image:alt" content="{share}">
<meta name="apple-itunes-app" content="app-id={IOS_ID}">
<link rel="icon" href="{BASE_PATH}favicon.ico" sizes="48x48">
<link rel="icon" href="{pre}assets/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="{pre}assets/apple-touch-icon.png">
<link rel="manifest" href="{pre}manifest.webmanifest">
<script>(function(){{{tidy}var d=document.documentElement;try{{var t=localStorage.getItem('kp-theme');d.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var a=JSON.parse(localStorage.getItem('kp-a11y')||'{{}}');for(var k in a)if(a[k])d.classList.add('kp-'+k);var s=localStorage.getItem('kp-lang');{lang_js}}}catch(e){{d.dataset.theme=d.dataset.theme||'light'}}}})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&amp;display=swap">
<link rel="stylesheet" href="{pre}css/site.css">
{UMAMI}'''


def nav(L, lang, home=False, page='accessibility'):
  pre = L['prefix']
  links = ''.join(f'<a href="#{i}">{t}</a>' for i, t in L['nav']) if home else ''
  socials = (f'<a class="soc ig" href="{IG}" target="_blank" rel="noopener" aria-label="Instagram {L["new_tab"]}">{IG_SVG}<span class="lbl">Instagram</span></a>'
             f'<a class="soc li" href="{LI}" target="_blank" rel="noopener" aria-label="LinkedIn {L["new_tab"]}">{LI_SVG}<span class="lbl">LinkedIn</span></a>')
  menu = f'''
  <div class="navlinks" id="navlinks">
    {links}
    <div class="socials soc-menu">{socials}</div>
  </div>''' if home else ''
  burger = f'<button class="iconbtn burger" aria-label="{L["menu"]}" aria-expanded="false" aria-controls="navlinks"><i></i><i></i><i></i></button>' if home else ''
  home_href = '#top' if home else ('./' if lang == 'he' else './')
  return f'''<nav aria-label="{'ניווט ראשי' if lang == 'he' else 'Main'}">
  <a class="brand" href="{home_href}" aria-label="{L['home_label']}"><img class="brand-logo logo-day" src="{pre}assets/logo-day.webp" alt="{L['logo_alt']}" width="134" height="38"><img class="brand-logo logo-night" src="{pre}assets/logo-night.webp" alt="{L['logo_alt']}" width="134" height="38"></a>{menu}
  <div class="navend">
    <div class="socials">{socials}</div>
    <a class="iconbtn lang" href="{L['other_href']}{'' if home else page}" hreflang="{L['other']}" lang="{L['other']}" data-lang="{L['other']}" aria-label="{L['other_label']} · {L['other_name']}">{L['other_label']}</a>
    <button class="iconbtn theme" type="button" aria-pressed="false" data-label-dark="{L['theme_dark']}" data-label-light="{L['theme_light']}" aria-label="{L['theme_dark']}">{SUN}{MOON}</button>
    {f'<a class="dl" data-store data-new-tab="{L["new_tab"]}" href="#download" aria-label="{L["download_label"]}">{L["download"]}</a>' if home else ''}
    {burger}
  </div>
</nav>'''


def stores(L):
  return (f'<div class="stores reveal">'
          f'<a class="sbtn apple" href="{STORE_IOS}" target="_blank" rel="noopener">{APPLE}<span lang="en"><small>Download on the</small> App Store</span><span class="sr-only">{L["new_tab"]}</span></a>'
          f'<a class="sbtn google" href="{STORE_ANDROID}" target="_blank" rel="noopener">{PLAY}<span lang="en"><small>GET IT ON</small> Google Play</span><span class="sr-only">{L["new_tab"]}</span></a>'
          f'</div>')


def money_map(L):
  """Survey card under the FAQ. A <div>, not a <section>: the 3D story counts sections."""
  M = L['money_map']
  rtl = L['dir'] == 'rtl'
  x = (lambda v: v) if rtl else (lambda v: 580 - v)  # the route follows the reading direction
  flip = '' if rtl else ' transform="translate(580 0) scale(-1 1)"'
  survey, zoom, result = M['stops']
  return f'''<div class="panel mapwrap" id="money-map">
  <div class="mapcard reveal">
    <div>
      <h2>{M['title']}</h2>
      <p class="lead">{M['text']}</p>
      <a class="sbtn quiz" href="{SURVEY}" target="_blank" rel="noopener">{FORM_SVG}<span>{M['button']}</span>{ARROW}<span class="sr-only">{L['new_tab']}</span></a>
      <p class="free">{M['free']}</p>
      <p class="note">{M['note']}</p>
    </div>
    <svg class="mapart" viewBox="0 0 580 330" role="img" aria-label="{M['alt']}">
      <g{flip}>
        <path class="p1" d="M4 30L194 6V298L4 322z"/><path class="p2" d="M194 6L386 30V322L194 298z"/><path class="p1" d="M386 30L576 6V298L386 322z"/>
        <path class="land" d="M4 236C60 206 110 262 194 230V298L4 322z"/><path class="land" d="M386 30L576 6V84C520 112 440 66 386 92z"/>
        <path class="fold" d="M194 6V298M386 30V322"/>
        <path class="route" d="M480 226C420 262 360 236 330 190S252 130 214 158S150 136 104 134"/>
        <circle class="stop" cx="480" cy="226" r="11"/><circle class="stop" cx="300" cy="153" r="11"/>
        <g class="pin"><path d="M104 134c-20-25-29-34-29-48a29 29 0 0 1 58 0c0 14-9 23-29 48z"/><circle cx="104" cy="85" r="10"/></g>
        <path class="edge" d="M4 30L194 6L386 30L576 6V298L386 322L194 298L4 322z"/>
      </g>
      <text x="{x(480)}" y="270">{survey}</text><text x="{x(300)}" y="126">{zoom}</text><text x="{x(104)}" y="188">{result}</text>
    </svg>
  </div>
</div>'''


def story(L, sid, parts, extra='', cls=''):
  eyebrow, title, *rest = parts
  lead = f'\n    <p class="lead reveal">{rest[0]}</p>' if rest and rest[0] else ''
  return f'''
<section{f' id="{sid}"' if sid else ''}{f' class="{cls}"' if cls else ''}>
  <div class="card">
    <h2 class="reveal">{title}</h2>{lead}{extra}
  </div>
</section>'''


def hint(t):
  return f'\n    <span class="hint reveal"><i aria-hidden="true"></i>{t}</span>'


def strip(html):
  return re.sub(r'<[^>]+>', '', html).replace('&amp;', '&')


FEATURES = dict(
  he=['רישום הוצאות והכנסות בשנייה', 'עד ארבעה ארנקים: אישי, זוגי, משפחתי, עסקי או לטיול', 'ארנק משותף עם בן או בת הזוג',
      'סטטיסטיקה חודשית לפי קטגוריות', 'יעדי חיסכון ללא הגבלה', 'זיהוי רכישות ב-Apple Pay דרך אפליקציית קיצורים',
      'עובד אופליין ומסתנכרן לבד', 'עברית, אנגלית וספרדית', 'מצב בהיר וכהה', 'בלי לחבר חשבון בנק'],
  en=['Log expenses and income in a second', 'Up to four wallets: personal, couple, family, business or trip', 'Shared wallet with your partner',
      'Monthly insights by category', 'Unlimited savings goals', 'Apple Pay purchase detection via the Shortcuts app',
      'Works offline and syncs on its own', 'Hebrew, English and Spanish', 'Light and dark mode', 'No bank account connection'])


def jsonld(L, lang):
  page = url(lang)
  founder = {'@type': 'Person', '@id': BASE + '#founder', 'name': 'Yonatan Hershko', 'alternateName': 'יונתן הרשקו',
             'jobTitle': 'Founder and software developer', 'nationality': {'@type': 'Country', 'name': 'Israel'},
             'knowsAbout': ['Mobile app development', 'React Native', 'Expo', 'Supabase', 'Personal finance apps'],
             'sameAs': [LI], 'worksFor': {'@id': BASE + '#org'}}
  data = {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'Organization', '@id': BASE + '#org', 'name': 'Kaspilo', 'alternateName': ALT_NAMES, 'url': BASE,
       'logo': {'@type': 'ImageObject', 'url': BASE + 'assets/logo.png'}, 'email': 'mykaspilo@gmail.com',
       'contactPoint': {'@type': 'ContactPoint', 'contactType': 'customer support', 'email': 'mykaspilo@gmail.com',
                        'url': PRIVACY, 'availableLanguage': ['he', 'en']},
       'foundingLocation': {'@type': 'Country', 'name': 'Israel'}, 'areaServed': 'IL',
       'sameAs': [IG, LI, STORE_IOS, STORE_ANDROID], 'founder': {'@id': BASE + '#founder'}},
      founder,
      {'@type': 'WebSite', '@id': BASE + '#site', 'name': 'Kaspilo', 'alternateName': ALT_NAMES, 'url': BASE,
       'inLanguage': ['he', 'en'], 'publisher': {'@id': BASE + '#org'}},
      {'@type': 'WebPage', '@id': page + '#page', 'url': page, 'name': L['title'], 'description': L['desc'],
       'inLanguage': lang, 'isPartOf': {'@id': BASE + '#site'}, 'about': {'@id': BASE + '#app'},
       'primaryImageOfPage': BASE + 'assets/og-image.jpg', 'dateModified': UPDATED,
       'speakable': {'@type': 'SpeakableSpecification', 'cssSelector': ['h1', 'h1 + .lead', '.faq-side .bubble > p']}},
      {'@type': 'MobileApplication', '@id': BASE + '#app', 'name': 'Kaspilo', 'alternateName': ALT_NAMES,
       'operatingSystem': 'iOS, Android', 'applicationCategory': 'FinanceApplication',
       'applicationSubCategory': 'Budgeting and expense tracking', 'description': L['desc'],
       'featureList': FEATURES[lang], 'inLanguage': ['he', 'en', 'es'], 'availableLanguage': ['he', 'en', 'es'],
       'countriesSupported': 'IL', 'url': page, 'downloadUrl': [STORE_IOS, STORE_ANDROID], 'installUrl': STORE_IOS,
       'sameAs': [STORE_IOS, STORE_ANDROID], 'image': BASE + 'assets/og-image.jpg',
       'screenshot': {'@type': 'ImageObject', 'url': BASE + 'assets/og-image.jpg', 'width': 1200, 'height': 630},
       'dateModified': UPDATED,
       'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'ILS', 'category': 'free trial',
                  'description': '14-day free trial, then a monthly or yearly subscription' if lang == 'en'
                                 else '14 ימי ניסיון בחינם, ואחר כך מנוי חודשי או שנתי'},
       'author': {'@id': BASE + '#founder'}, 'publisher': {'@id': BASE + '#org'}},
      {'@type': 'FAQPage', '@id': page + '#faq', 'inLanguage': lang, 'isPartOf': {'@id': page + '#page'}, 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in L['faq']]},
    ],
  }
  return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>'


def home(lang):
  L = C[lang]
  pre = L['prefix']
  faq = '\n'.join(f'      <details><summary>{q}<b aria-hidden="true"></b></summary><p>{a}</p></details>' for q, a in L['faq'])
  who = '\n'.join(f'          <li>{x}</li>' for x in L['side_who'][1])
  return f'''{head(L, lang, '', L['title'], L['desc'], True)}
<script type="importmap">
{{ "imports": {{
  "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
}} }}
</script>
<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js" crossorigin>
{jsonld(L, lang)}
<noscript><style>#loader{{display:none}}.reveal,body.loading .reveal{{opacity:1!important;transform:none!important}}</style></noscript>
</head>
<body class="loading" id="top">
<a class="skip" href="#main">{L['skip']}</a>
<div id="loader" aria-hidden="true"><img class="logo-day" src="{pre}assets/logo-day.webp" alt="" width="300" height="85" fetchpriority="high"><img class="logo-night" src="{pre}assets/logo-night.webp" alt="" width="300" height="85" fetchpriority="high"><i></i></div>
<div class="backdrop" aria-hidden="true"></div>
<canvas id="gl" aria-hidden="true"></canvas>
<div id="tip" aria-hidden="true"></div>
<div class="progress" aria-hidden="true"></div>
<div class="hud" aria-hidden="true"><span class="mouse"></span>{L['scroll']}</div>

{nav(L, lang, home=True)}

<main id="main" tabindex="-1">
<section>
  <div class="card">
    <h1 class="reveal">{L['hero'][1]}</h1>
    <p class="lead reveal">{L['hero'][2]}</p>
    {stores(L)}
  </div>
</section>
{story(L, 'how', L['how'][:3], hint(L['how'][3]))}
{story(L, '', L['coins'])}
{story(L, 'stats', (L['stats'][0], L['stats'][1], ''), hint(L['stats'][2]), 'center top')}
{story(L, 'notify', L['notify'][:3], hint(L['notify'][3]))}
{story(L, 'save', L['save'][:3], f'''
    <p class="reveal"><span class="counter"><span class="sr-only">{L['save'][3]}: </span><span id="saved">₪0</span><small> / ₪12,000</small></span></p>''')}
{story(L, '', L['offline'][:3], hint(L['offline'][3]))}

<section class="panel" id="faq" aria-labelledby="faq-title">
  <div class="faq reveal">
    <div class="faq-main">
      <h2 id="faq-title">{L['faq_title']}</h2>
{faq}
    </div>
    <aside class="faq-side" aria-label="{L['side_what'][0]}">
      <div class="bubble">
        <h3>{L['side_what'][0]}</h3>
        <p>{L['side_what'][1]}</p>
        <h3>{L['side_who'][0]}</h3>
        <ul>
{who}
        </ul>
        <h3>{L['side_know'][0]}</h3>
        <ul>
          <li>{L['side_know'][1]}</li>
          <li class="strong">{L['side_know'][2]}</li>
        </ul>
      </div>
    </aside>
  </div>
</section>
{money_map(L)}
<section class="center top" id="download">
  <div class="card">
    <h2 class="reveal">{L['cta'][0]}</h2>
    <p class="lead reveal">{L['cta'][1]}</p>
    {stores(L)}
  </div>
</section>
</main>

{footer(L)}

<script type="module" src="{pre}js/ui.js"></script>
<script type="module" src="{pre}js/app.js"></script>
</body>
</html>
'''


A11Y_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="4.5" r="1.8" fill="currentColor" stroke="none"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5M12 14.5l-3 6M12 14.5l3 6"/></svg>'


def a11y_menu(L):
  M = L['a11y_menu']
  opt = lambda key, label: f'<button type="button" data-a11y="{key}" aria-pressed="false"><i aria-hidden="true"></i>{label}</button>'
  return f'''<div class="a11y">
  <button class="a11y-btn" type="button" aria-expanded="false" aria-controls="a11y-panel" aria-label="{M['open']}" title="{M['open']}">{A11Y_SVG}</button>
  <div class="a11y-panel" id="a11y-panel" role="group" aria-label="{M['title']}" hidden>
    <b>{M['title']}</b>
    {opt('text', M['text'])}
    {opt('contrast', M['contrast'])}
    {opt('calm', M['calm'])}
    {opt('links', M['links'])}
    <div class="a11y-foot"><button type="button" data-a11y="reset">{M['reset']}</button><a href="accessibility">{L['a11y_link']}</a></div>
  </div>
</div>'''


def footer(L):
  return f'''<footer>
  <p>{L['footer']}</p>
  <a href="{PRIVACY}" target="_blank" rel="noopener">{L['privacy_link']}<span class="sr-only"> {L['new_tab']}</span></a>
  <a href="accessibility">{L['a11y_link']}</a>
  <a href="developers">{L['dev'][0]}</a>
</footer>
{a11y_menu(L)}'''


def a11y_page(lang):
  L = C[lang]
  body = []
  for tag, val in L['a11y']:
    if tag == 'ul':
      body.append('<ul>' + ''.join(f'<li>{x}</li>' for x in val) + '</ul>')
    else:
      body.append(f'<{tag}>{val}</{tag}>')
  desc = L['a11y'][1][1]
  return f'''{head(L, lang, 'accessibility', L['a11y_title'], desc, True)}
</head>
<body id="top" class="doc">
<a class="skip" href="#main">{L['skip']}</a>
<div class="backdrop" aria-hidden="true"></div>
{nav(L, lang)}
<main id="main" class="page" tabindex="-1">
{chr(10).join(body)}
<p><a href="./">{L['back']}</a></p>
</main>
{footer(L)}
<script type="module" src="{L['prefix']}js/ui.js"></script>
</body>
</html>
'''


def dev_page(lang):
  L = C[lang]
  pre = L['prefix']
  here = url(lang, 'developers')
  facts = '\n'.join(f'      <div><h3>{t}</h3><p>{d}</p></div>' for t, d in L['facts'])
  chips = ''.join(f'<li>{c}</li>' for c in ['TypeScript', 'Expo', 'Next.js 16', 'Supabase', 'Firebase', 'Xcode', 'GitHub Actions'])
  stack = ''.join(f'<li><b>{t}</b><span dir="ltr">{d}</span></li>' if d.isascii() else f'<li><b>{t}</b><span>{d}</span></li>' for t, d in L['stack'])
  data = json.dumps({'@context': 'https://schema.org', '@type': 'WebPage', '@id': here + '#page', 'url': here,
                     'name': L['dev_title'], 'description': L['dev_desc'], 'inLanguage': lang, 'dateModified': UPDATED,
                     'isPartOf': {'@id': BASE + '#site'}, 'about': {'@id': BASE + '#app'},
                     'author': {'@id': BASE + '#founder'}}, ensure_ascii=False)
  return f'''{head(L, lang, 'developers', L['dev_title'], L['dev_desc'], True)}
<script type="importmap">
{{ "imports": {{
  "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
}} }}
</script>
<script type="application/ld+json">{data}</script>
<noscript><style>.reveal{{opacity:1!important;transform:none!important}}</style></noscript>
</head>
<body id="top" class="devpage">
<a class="skip" href="#main">{L['skip']}</a>
<div class="backdrop" aria-hidden="true"></div>
<canvas id="gl" aria-hidden="true"></canvas>
<div id="tip" aria-hidden="true"></div>

{nav(L, lang, page='developers')}

<main id="main" tabindex="-1">
<section>
  <div class="card">
    <h1 class="reveal">{L['dev'][1]}</h1>
    <p class="lead reveal">{L['dev'][2]}</p>
    <ul class="chips reveal">{chips}</ul>
    <ul class="stack">{stack}</ul>
    <p class="reveal"><a class="back" href="./">{L['back']}</a></p>
  </div>
</section>

<section class="panel" aria-labelledby="arch-title">
  <div class="arch reveal">
    <h2 id="arch-title">{L['arch'][1]}</h2>
    <p class="lead" style="margin:0">{L['arch'][2]}</p>
    <img src="{pre}assets/architecture.svg" alt="{L['arch'][3]}" width="1280" height="884" loading="lazy" decoding="async">
    <div class="facts">
{facts}
    </div>
  </div>
</section>
</main>

{footer(L)}

<script type="module" src="{pre}js/ui.js"></script>
<script type="module" src="{pre}js/dev.js"></script>
</body>
</html>
'''


def not_found():
  return f'''<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>הדף לא נמצא · Page not found · Kaspilo</title>
<meta name="robots" content="noindex">
<script>(function(){{try{{var t=localStorage.getItem('kp-theme');document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}}catch(e){{}}}})();</script>
<link rel="icon" href="{BASE_PATH}favicon.ico" sizes="48x48">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;800&amp;display=swap">
<link rel="stylesheet" href="{BASE_PATH}css/site.css">
{UMAMI}
</head>
<body>
<div class="backdrop" aria-hidden="true"></div>
<main class="page" style="text-align:center">
  <h1>הדף לא נמצא</h1>
  <p><a href="{BASE_PATH}">חזרה לדף הבית</a></p>
  <h2 lang="en" dir="ltr">Page not found</h2>
  <p lang="en" dir="ltr"><a href="{BASE_PATH}en/">Back to the home page</a></p>
</main>
</body>
</html>
'''


def sitemap():
  rows = []
  for page in ['', 'developers', 'accessibility']:
    for lang in ['he', 'en']:
      rows.append(f'''  <url>
    <loc>{url(lang, page)}</loc>
    <lastmod>{UPDATED}</lastmod>
    <xhtml:link rel="alternate" hreflang="he" href="{url('he', page)}"/>
    <xhtml:link rel="alternate" hreflang="en" href="{url('en', page)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="{url('he', page)}"/>
  </url>''')
  return ('<?xml version="1.0" encoding="UTF-8"?>\n'
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
          + '\n'.join(rows) + '\n</urlset>\n')


def manifest():
  return json.dumps({
    'name': 'Kaspilo', 'short_name': 'Kaspilo', 'lang': 'he', 'dir': 'rtl',
    'start_url': BASE_PATH, 'scope': BASE_PATH, 'display': 'browser',
    'background_color': '#F5F1E8', 'theme_color': '#4A7C6F',
    'icons': [{'src': 'assets/favicon-192.png', 'sizes': '192x192', 'type': 'image/png'},
              {'src': 'assets/logo.png', 'sizes': '120x120', 'type': 'image/png'},
              {'src': 'assets/apple-touch-icon.png', 'sizes': '180x180', 'type': 'image/png'}],
  }, ensure_ascii=False, indent=2) + '\n'


AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot',
           'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'meta-externalagent', 'DuckAssistBot']


def robots():
  ai = ''.join(f'User-agent: {b}\n' for b in AI_BOTS)
  return (f'# Search engines and AI assistants are welcome to read and cite this site.\n'
          f'User-agent: *\nAllow: /\n\n{ai}Allow: /\n\n'
          f'Sitemap: {BASE}sitemap.xml\n# AI summary: {BASE}llms.txt\n')


def llms(full=False):
  he, en = C['he'], C['en']
  out = [f'# Kaspilo (קספילו, כספילו)', '',
         f'> {strip(en["side_what"][1])}', '',
         f'{strip(he["side_what"][1])}', '',
         '## Key facts',
         f'- Made by: Yonatan Hershko, software developer, Israel ({LI})',
         '- Platforms: iPhone (iOS) and Android',
         f'- App Store: {STORE_IOS}',
         f'- Google Play: {STORE_ANDROID}',
         '- Languages: Hebrew, English, Spanish',
         '- Price: 14-day free trial, then a monthly or yearly subscription',
         '- Does not connect to bank accounts. Not a bank, and gives no financial advice.',
         '- Contact: mykaspilo@gmail.com',
         f'- Privacy policy, terms and support: {PRIVACY}',
         f'- Instagram: {IG}',
         f'- Last updated: {UPDATED}', '',
         '## Features', *[f'- {x}' for x in FEATURES['en']], '',
         '## Pages',
         f'- [Home, Hebrew]({url("he")}): main page in Hebrew',
         f'- [Home, English]({url("en")}): main page in English',
         f'- [For developers]({url("en", "developers")}): how Kaspilo is built, with the architecture diagram',
         f'- [For developers, Hebrew]({url("he", "developers")}): למפתחים',
         f'- [Accessibility statement]({url("en", "accessibility")}): Israeli Standard 5568 / WCAG 2.0 AA',
         f'- [Accessibility statement, Hebrew]({url("he", "accessibility")}): הצהרת נגישות',
         f'- [Privacy policy, terms and support]({PRIVACY}): the same page the App Store and Google Play listings link to',
         f'- [Full text for AI]({BASE}llms-full.txt): every FAQ answer in English and Hebrew', '']
  if full:
    for lang, title in (('en', 'FAQ (English)'), ('he', 'שאלות נפוצות (עברית)')):
      out += [f'## {title}', '']
      for q, a in C[lang]['faq']:
        out += [f'### {q}', strip(a), '']
      out += [f'### {strip(C[lang]["side_who"][0])}', *[f'- {strip(x)}' for x in C[lang]['side_who'][1]], '']
    out += ['## How it is built', strip(en['dev'][2]), strip(en['arch'][2]),
            *[f'- {t}: {strip(d)}' for t, d in en['facts']], '']
  return '\n'.join(out)


files = {
  'index.html': home('he'),
  'en/index.html': home('en'),
  'accessibility.html': a11y_page('he'),
  'en/accessibility.html': a11y_page('en'),
  'developers.html': dev_page('he'),
  'en/developers.html': dev_page('en'),
  '404.html': not_found(),
  'sitemap.xml': sitemap(),
  'robots.txt': robots(),
  'llms.txt': llms(),
  'llms-full.txt': llms(full=True),
  'manifest.webmanifest': manifest(),
}
for name, text in files.items():
  p = OUT / name
  p.parent.mkdir(parents=True, exist_ok=True)
  p.write_text(text, encoding='utf-8')
  print('wrote', p.relative_to(OUT.parent))
