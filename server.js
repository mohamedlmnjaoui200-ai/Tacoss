/* ════════════════════════════════════════════════════════════════════════
   خادم «بيت الربح العربي» (Money Slayer) — Telegram Mini App
   قاعدة البيانات: MongoDB (Atlas) — كل عملية مالية ذرّية على مستوى المستند،
   ويصلح للتشغيل كخادم دائم أو كدالة serverless (يصدّر app).

   التشغيل:
     npm i express mongodb
     ضع الإعدادات في ملف .env بجانب هذا الملف (أو كمتغيرات بيئة في الاستضافة) ثم:  node server.js

   المطلوب فقط (4 متغيرات): MONGODB_URI · BOT_TOKEN · ADMIN_USER · ADMIN_PASS
   الباقي اختياري: ADMIN_SECRET و WEBHOOK_SECRET يُشتقّان من BOT_TOKEN، و PUBLIC_URL يؤخذ من Vercel تلقائيًا،
   و ALLOWED_ORIGIN الافتراضي * (يُفضّل ضبطه على دومين الواجهة).

   متغيرات البيئة:
     MONGODB_URI     رابط الاتصال بـ MongoDB (مطلوب)
     MONGODB_DB      اسم قاعدة البيانات (moneyslayer)
     PORT            المنفذ (3001)
     BOT_TOKEN       توكن البوت — للتحقق من initData (مطلوب في الإنتاج)
     ADMIN_USER / ADMIN_PASS   بيانات دخول لوحة الإدارة (مطلوبة)
     ADMIN_SECRET    سر توقيع توكن الأدمن (ثابت! وإلا تنتهي الجلسات مع كل إعادة تشغيل)
     ALLOWED_ORIGIN  دومين التطبيق لـ CORS (أكثر من واحد مفصولة بفاصلة؛ * للتجربة فقط)
     PUBLIC_URL      الرابط العام لهذا الخادم https://api.example.com — لتسجيل webhook البوت تلقائيًا
     WEBHOOK_SECRET  سر webhook (حروف/أرقام/_/- فقط) — مطلوب لحفظ المُحيل عند ضغط Start (تُحتسب الإحالة عند أول دخول للتطبيق)
     APP_URL         رابط التطبيق المصغّر https://your-app.vercel.app — لزر «افتح التطبيق» في رد البوت
     DEV_MODE=1      يسمح بالترويسة x-dev-user-id بدل initData (للتطوير فقط!)
     ADMIN_DEMO_TOOLS=1  يفعّل أمري الأدمن التجريبيين simInvite و reset (reset يمسح كل البيانات! — للتجربة فقط)

   ───────────────────────── قائمة كل المسارات ─────────────────────────
   لعبة الصاروخ (RocketCrash): جولات مشتركة بين كل اللاعبين وبالرصيد الحقيقي؛ كل الحساب (الرهان/نقطة الانهيار/السحب/الأرباح) على الخادم فقط.
   قواعدها {enabled,minBet,maxBet,waitSec,rtp} تُخزَّن في settings.crash وتصل التطبيق عبر GET /api/config
   عام
     GET  /health
     GET  /telegram/setup?key=<WEBHOOK_SECRET>   تسجيل webhook البوت وعرض حالته (للتشخيص)
     GET  /api/config
     POST /telegram/webhook   (من تيليجرام فقط — ترويسة X-Telegram-Bot-Api-Secret-Token) ضغط /start ref_<id> ينشئ الحساب ويؤجّل الإحالة حتى يفتح المستخدم التطبيق فعلًا
   المستخدم (ترويسة x-telegram-init-data)
     GET  /api/user/profile?start_param=
     GET  /api/tasks
     POST /api/tasks/start            {id}
     POST /api/tasks/claim            {id}
     POST /api/checkin
     POST /api/chest
     GET  /api/leaderboard
     GET  /api/referrals
     POST /api/referrals/milestone    {friends}
     POST /api/promo/redeem           {code}
     POST /api/ads/start    فحص مسبق قبل عرض إعلان CleanAds (الحد اليومي/الفاصل) ويعيد placementId/test/reward — لا يمنح مكافأة
     GET  /callback/cleanads  (وPOST) Reward Callback من خوادم CleanAds: المكافأة تُمنح هنا فقط بعد التحقق من التوقيع (خارج /api عمدًا)
     GET  /api/contest                مسابقة السفر والعمل في هولندا: أعدادي (إعلانات/دعوات/مهام) + حالة التحقق + رتبتي + أفضل 10
     POST /api/contest/verify         يتحقق الخادم من اكتمال الشروط الثلاثة ويعتمد المشاركة (مرة واحدة)
     POST /api/withdraw               {method,amount,address} | {method:'bank',amount,address,bank,holder,country,countryName}
     GET  /api/crash/state            حالة الجولة المشتركة + رهاناتي + اللاعبون + السجل + رصيدي (يستعلم عنها التطبيق دوريًا)
     POST /api/crash/bet              {slot:0|1, amount, autoAt?}   يخصم الرهان فورًا (قبل الإقلاع فقط)
     POST /api/crash/cancel           {slot}                        يلغي الرهان ويعيد المبلغ (قبل الإقلاع فقط)
     POST /api/crash/cashout          {slot}                        يسحب عند المضاعف الحالي المحسوب على الخادم
     GET  /api/treasure/state         لعبة الكنز: القواعد + لعبتي الجارية (إن وُجدت) + جدول المضاعفات + رصيدي + السجل
     POST /api/treasure/start         {amount}  يخصم الرهان ويختار الخادم موضع القنبلة سرًّا (crypto.randomInt)
     POST /api/treasure/pick          {index 0..8}  يفتح خريطة: آمنة ← يرتفع المضاعف، القنبلة ← خسارة (تُكشف القنبلة بعد انتهاء الجولة فقط)
     POST /api/treasure/cashout       يسحب عند المضاعف الحالي (بعد خريطة آمنة واحدة على الأقل)
     GET  /api/superapp/state         جلب الحالة الموحّدة لجميع أنظمة السوبر آب الـ 16 + الرصيد الفعلي
     POST /api/superapp/store/redeem  استبدال منتج من المتجر الرقمي (بأسعار الخادم فقط وخصم ذرّي)
     POST /api/superapp/vault/lock · vault/claim   إيداع وفك خزنة العائد الذكي (VIP Yield Vault)
     POST /api/superapp/squads/join · leave · create   العشائر والدوريات الأسبوعية
     POST /api/superapp/miner/claim · boosters/buy     المُعدّن التلقائي ومتجر الترقية
     POST /api/superapp/network/claim · cashback/claim عمولات الشبكة والكاش باك ذرّيًا
     POST /api/superapp/pvp/settle                     حلبة مبارزات 1 ضد 1 (حسم خادمي بـ crypto.randomInt)
     POST /api/superapp/sponsors/create                بوابة المعلنين الذاتية (روابط https آمنة فقط)
     POST /api/superapp/season/claim · claim-all · unlock-vip  تذكرة الموسم (30 مستوى)
     POST /api/superapp/predictions/bet · resolve      التوقعات الحية (حسم خادمي بـ crypto.randomInt)
     POST /api/superapp/jackpot/contribute             صندوق الجائزة العالمية (تبريد 5ث + حد يومي في DB)
     POST /api/superapp/auction/bid                    المزاد اليومي (CAS ذرّي + استرجاع فوري للمزايد السابق)
     POST /api/superapp/lootbox/open                   صناديق الحظ المتدرجة (أوزان خادمية متوازنة)
     POST /api/superapp/autopayout/save                إعدادات السحب التلقائي (TRC20 / RIB / IBAN)
     POST /api/superapp/drops/claim · bossraid/step    العروض الخاطفة وتحديات الزعيم المتسلسلة
   الإدارة (POST /api/admin/:action — ترويسة x-admin-token ما عدا login)
     login · stats · online (النشطون الآن) · users · user · balance · ban · delete · webhook
     withdrawals · withdrawal · settings · saveSettings (تشمل ads و crash — لعبة الصاروخ و treasure — لعبة الكنز)
     tasks · saveTask · deleteTask · promos · savePromo · deletePromo
     supportUnread · supportList · supportThread · supportReply · supportDelete   (الدعم الفني — والمستخدم: GET /api/support/state · POST /api/support/send)
     superappStats · superappOrders · superappOrder · superappCampaigns   (إدارة طلبات المتجر الرقمي والحملات وإحصاءات السوبر آب)
     simInvite · reset   (تجريبيان — يعملان فقط مع ADMIN_DEMO_TOOLS=1)
   ════════════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/* تحميل ملف .env (بدون مكتبات) — لا يستبدل متغيرات البيئة الموجودة أصلًا */
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch { /* لا يوجد .env */ }

const express = require('express');
const { MongoClient } = require('mongodb');

/* ───────────── الإعدادات ───────────── */
const PORT = Number(process.env.PORT) || 3001;
const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB = process.env.MONGODB_DB || 'moneyslayer';
const BOT_TOKEN = process.env.BOT_TOKEN || '';
const ADMIN_USER = process.env.ADMIN_USER || '';
const ADMIN_PASS = process.env.ADMIN_PASS || '';
// أسرار تُشتق تلقائيًا من BOT_TOKEN إذا لم تُضبط — فتكفي 4 متغيرات فقط (MONGODB_URI, BOT_TOKEN, ADMIN_USER, ADMIN_PASS)
const derive = (label) => (BOT_TOKEN ? crypto.createHmac('sha256', BOT_TOKEN).update(label).digest('hex') : '');
const ADMIN_SECRET = process.env.ADMIN_SECRET || derive('admin') || crypto.randomBytes(32).toString('hex');
const ALLOWED = (process.env.ALLOWED_ORIGIN || '*').split(',').map((s) => s.trim()).filter(Boolean);
const DEV_MODE = process.env.DEV_MODE === '1';
const DEMO_TOOLS = process.env.ADMIN_DEMO_TOOLS === '1';
const PUBLIC_URL = (process.env.PUBLIC_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/+$/, '');
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || derive('webhook').slice(0, 48);
const APP_URL = process.env.APP_URL || '';
// (اختياري) معرّف تيليجرام الرقمي للأدمن: يصله إشعار من البوت عند وصول رسالة دعم جديدة. الرد يكون من لوحة الإدارة ← تبويب «الدعم»
const ADMIN_TG_ID = process.env.ADMIN_TG_ID || '';
// مفتاح Postback الخاص بـ AdBlueMedia (يُشتق من BOT_TOKEN إن لم يُضبط). يُوضع في رابط إعادة الإرسال ?key=... ويستعرضه الأدمن عبر الإجراء postbackUrl
const POSTBACK_KEY = process.env.POSTBACK_KEY || derive('postback').slice(0, 32);
// ── CleanAds (الإعلانات المكافأة Rewarded Ads) ──
// CLEANADS_CALLBACK_SECRET: سر التوقيع من لوحة CleanAds — يوضع في متغيرات Railway فقط. بدونه يرفض الخادم كل إشعارات المكافأة.
// CLEANADS_PLACEMENT_ID: معرّف الـPlacement (الافتراضي معرّف المشروع). CLEANADS_TEST=1 لوضع الاختبار (test:true في SDK) ثم احذفه/اجعله 0 عند الإطلاق.
// CLEANADS_REQUIRE_VERIFIED=1 (اختياري): لا تُمنح المكافأة إلا إذا كان user_verified في الإشعار true/1.
// ADS_REWARD / ADS_DAILY_LIMIT / ADS_COOLDOWN (اختيارية): قيم افتراضية فقط (مكافأة الإعلان بالدولار · الحد اليومي لكل مستخدم · الفاصل بالثواني). الأدمن يغيّرها من لوحة الإدارة ← الإعدادات ← الإعلانات وما يحفظه هناك هو المعتمد.
const CLEANADS_PLACEMENT_ID = (process.env.CLEANADS_PLACEMENT_ID || 'pl_9NsXb2HuwNOD').trim();
const CLEANADS_CALLBACK_SECRET = process.env.CLEANADS_CALLBACK_SECRET || '';
const CLEANADS_TEST = process.env.CLEANADS_TEST === '1';
const CLEANADS_REQUIRE_VERIFIED = process.env.CLEANADS_REQUIRE_VERIFIED === '1';
const CLEANADS_MAX_AGE = 3600; // ثانية — يُرفض أي إشعار أقدم من ذلك (وفق التوثيق)
const envNum = (k, d, min, max) => { const n = Number(process.env[k]); return Number.isFinite(n) && n >= min && n <= max ? n : d; };
const MONETAG_ZONE_ID = (process.env.MONETAG_ZONE_ID || '12092133').trim();
const MONETAG_POSTBACK_KEY = (process.env.MONETAG_POSTBACK_KEY || '').trim();
const ADS_REWARD = envNum('ADS_REWARD', 0.02, 0, 100);
const ADS_DAILY_LIMIT = Math.round(envNum('ADS_DAILY_LIMIT', 50, 1, 10000));
const ADS_DURATION = Math.round(envNum('ADS_DURATION', 15, 3, 180));
const ADS_COOLDOWN = Math.round(envNum('ADS_COOLDOWN', 10, 0, 86400));
// روابط رسالة الترحيب (/start) — يمكن تغييرها من متغيرات البيئة دون تعديل الكود
const FRONTEND_URL = APP_URL || 'https://gleaming-figolla-da755c.netlify.app/'; // رابط التطبيق (زر «اربح الان»)
const CHANNEL_URL = process.env.CHANNEL_URL || 'https://t.me/moneyslayerchannel';  // رابط القناة
const GROUP_URL = process.env.GROUP_URL || 'https://t.me/moneyslayergroup';        // رابط المجموعة
const INIT_MAX_AGE = 24 * 3600; // ثانية — عمر initData المسموح
const DAY = 86400000;

if (!MONGODB_URI) console.error('❌ MONGODB_URI غير مضبوط: لن يعمل الخادم بدون قاعدة بيانات.');
if (!DEV_MODE && !BOT_TOKEN) console.warn('⚠️  BOT_TOKEN غير مضبوط: كل طلبات المستخدمين ستُرفض.');
if (!WEBHOOK_SECRET) console.warn('⚠️  WEBHOOK_SECRET غير مضبوط: لن تُحتسب الإحالة القادمة من رابط البوت (?start=) — رابط التطبيق المباشر (startapp) يعمل.');
if (!ADMIN_USER || !ADMIN_PASS) console.warn('⚠️  ADMIN_USER/ADMIN_PASS غير مضبوطين: دخول الأدمن معطّل.');
if (!process.env.ADMIN_SECRET && !BOT_TOKEN) console.warn('⚠️  ADMIN_SECRET غير مضبوط: تنتهي جلسات الأدمن عند كل إعادة تشغيل.');

/* ───────────── الإعدادات الافتراضية (نفس src/data.js) ───────────── */
const DEFAULT_CONFIG = {
  appName: 'Money Slayer',
  minWithdraw: 5,
  welcomeBonus: 0.5,
  referralReward: 1,
  checkinRewards: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5],
  dailyGoal: 3,
  chestReward: 0.3,
  milestones: [{ friends: 5, bonus: 2 }, { friends: 10, bonus: 5 }, { friends: 25, bonus: 15 }, { friends: 50, bonus: 40 }],
  // ads (Monetag Rewarded Popup + Direct Link + Adsgram): تُدار من لوحة الأدمن، والافتراضي zoneId=12092133
  ads: { enabled: true, reward: ADS_REWARD, dailyLimit: ADS_DAILY_LIMIT, duration: ADS_DURATION, cooldown: ADS_COOLDOWN, zoneId: MONETAG_ZONE_ID, directLink: '', blockId: '' },
  // crash: لعبة الصاروخ التجريبية — enabled = إظهار زر اللعبة · startBalance = الرصيد التجريبي الابتدائي · minBet/maxBet = حدود الرهان · waitSec = الانتظار بين الجولات (ثانية) · rtp = نسبة العائد للاعب %
  //        الحد الأقصى للمضاعف ثابت 22× (CRASH_CAP) · الرهان من 0.3 إلى 1000 · rtp=88 يعني ميزة معلنة للمنصة 12% على كل الرهانات
  crash: { enabled: true, startBalance: 1000, minBet: 0.3, maxBet: 1000, waitSec: 5, rtp: 88 },
  // treasure: لعبة كنز الخريطة (9 خرائط، قنبلة واحدة) — نفس مبدأ الكراش: النتيجة تُحسم على الخادم بعشوائية آمنة والعائد النظري للاعب rtp% معلن للجميع
  //           المضاعف بعد k خريطة آمنة = (rtp/100) × 9/(9−k) فيكون العائد المتوقع rtp% عند أي لحظة سحب (أقصى مضاعف = 9 × rtp/100)
  treasure: { enabled: true, minBet: 0.3, maxBet: 1000, rtp: 90 },
  botUsername: 'Moneyslayer1_bot',
  miniAppName: 'app',
  channel: '',
  methods: [
    { id: 'ton', name: 'TON', sub: 'محفظة TON', icon: 'ton', eta: 'instant', min: 5, fee: 0, placeholder: 'UQ…', pattern: '^(UQ|EQ)[A-Za-z0-9_-]{46}$' },
    { id: 'usdt_trc20', name: 'USDT', sub: 'TRC20', icon: 'usdt', eta: '1h', min: 5, fee: 1, placeholder: 'T…', pattern: '^T[1-9A-HJ-NP-Za-km-z]{33}$' },
    { id: 'usdt_erc20', name: 'USDT', sub: 'ERC20', icon: 'usdt2', eta: '1h', min: 20, fee: 3, placeholder: '0x…', pattern: '^0x[a-fA-F0-9]{40}$' },
    { id: 'binance', name: 'Binance Pay', sub: 'Pay ID', icon: 'binance', eta: '1h', min: 5, fee: 0, placeholder: 'Pay ID', pattern: '^[0-9]{6,12}$' },
    { id: 'payeer', name: 'Payeer', sub: 'P…', icon: 'payeer', eta: '24h', min: 5, fee: 0, placeholder: 'P12345678', pattern: '^P[0-9]{6,12}$' },
  ],
};
// verifySeconds: زمن التحقق قبل السماح بالاستلام. verifyChat (اختياري): قناة/مجموعة تيليجرام للتحقق الفعلي من العضوية (البوت يجب أن يكون مشرفًا فيها).
const SEED_TASKS = [
  { id: 't1', title: 'سجّل في منصة تداول', description: 'أنشئ حسابًا جديدًا عبر الرابط ثم ارجع لاستلام مكافأتك.', reward: 1.5, type: 'register', icon: 'userplus', minutes: 3, url: 'https://example.com/signup', active: true, verifySeconds: 30 },
  { id: 't2', title: 'انضم إلى قناتنا الرسمية', description: 'اشترك في القناة لتصلك آخر العروض والمهام الجديدة.', reward: 0.5, type: 'social', icon: 'send', minutes: 1, url: 'https://t.me/telegram', active: true, verifySeconds: 10 },
  { id: 't3', title: 'مطالبة بهدية البوت', description: 'افتح البوت واضغط «ابدأ» ثم استلم هديتك المجانية.', reward: 1, type: 'normal', icon: 'gift', minutes: 1, url: 'https://t.me/telegram', active: true, verifySeconds: 10 },
  { id: 't4', title: 'تابعنا على المنصة', description: 'تابع حسابنا الرسمي وفعّل التنبيهات.', reward: 0.35, type: 'social', icon: 'star', minutes: 1, url: 'https://example.com/follow', active: true, verifySeconds: 10 },
  { id: 't5', title: 'شاهد فيديو التعريف', description: 'شاهد الفيديو القصير حتى النهاية.', reward: 0.25, type: 'normal', icon: 'play', minutes: 2, url: 'https://example.com/video', active: true, verifySeconds: 20 },
  { id: 't6', title: 'سجّل في محفظة العملات', description: 'أنشئ محفظة جديدة وأكمل التحقق الأساسي.', reward: 2, type: 'register', icon: 'wallet', minutes: 5, url: 'https://example.com/wallet', active: true, verifySeconds: 30 },
];

/* ───────────── أدوات ───────────── */
const r2 = (n) => Math.round(n * 100) / 100;
const dayKey = (ts = Date.now()) => { const d = new Date(ts); return `d${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };
const fullName = (u) => [u.first_name, u.last_name].filter(Boolean).join(' ') || '—';
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const IBAN_RE = /^[A-Za-z0-9]{8,34}$/;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;

class AppError extends Error {
  constructor(code, status = 400, extra = {}) { super(code); this.code = code; this.status = status; this.extra = extra; }
}
const fail = (code, status = 400, extra = {}) => { throw new AppError(code, status, extra); };

/* ───────────── قاعدة البيانات (MongoDB) ─────────────
   المجموعات: users (_id = معرّف تيليجرام) · tasks · promos (_id = الكود) · settings · meta
   كل تعديل على الرصيد يتم بتحديث ذرّي واحد (pipeline update) مع شرط في الفلتر،
   فلا يمكن لطلبين متزامنين خصم نفس الرصيد مرتين أو استلام نفس المكافأة مرتين. */
let users, tasksC, promos, settingsC, metaC, crashC, crashBets, treasureC, supportC, cpaC, adImps;
let superOrders, superVaults, superSquads, superCampaigns, superAuction, superJackpot, superDrops, superPreds, superIdem, superRefunds;

async function seedTasks() {
  const first = await metaC.updateOne({ _id: 'seeded' }, { $setOnInsert: { at: Date.now() } }, { upsert: true });
  if (!first.upsertedCount) return; // المهام الافتراضية تُزرع مرة واحدة فقط (حتى لا تعود بعد حذفها)
  try { await tasksC.insertMany(SEED_TASKS.map((t, i) => ({ _id: t.id, ...t, ord: i })), { ordered: false }); } catch (e) { if (e.code !== 11000) throw e; }
}

async function connect() {
  if (!MONGODB_URI) throw new Error('MONGODB_URI missing');
  const client = new MongoClient(MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const db = client.db(MONGODB_DB);
  users = db.collection('users'); tasksC = db.collection('tasks'); promos = db.collection('promos');
  settingsC = db.collection('settings'); metaC = db.collection('meta');
  crashC = db.collection('crashRounds'); crashBets = db.collection('crashBets'); treasureC = db.collection('treasureGames'); supportC = db.collection('support'); cpaC = db.collection('cpaConversions');
  adImps = db.collection('adImpressions'); // _id = imp_id من CleanAds (فريد) → يمنع تكرار المكافأة
  superOrders = db.collection('superappOrders');
  superVaults = db.collection('superappVaults');
  superSquads = db.collection('superappSquads');
  superCampaigns = db.collection('superappCampaigns');
  superAuction = db.collection('superappAuctions');
  superJackpot = db.collection('superappJackpot');
  superDrops = db.collection('superappDrops');
  superPreds = db.collection('superappPredictions');
  superIdem = db.collection('superappIdem');
  superRefunds = db.collection('superappRefunds');
  await Promise.all([
    users.createIndex({ invitedBy: 1 }), users.createIndex({ totalEarned: -1 }), users.createIndex({ joinedAt: -1 }),
    users.createIndex({ 'withdrawals.id': 1 }), promos.createIndex({ createdAt: -1 }), users.createIndex({ lastSeen: -1 }), users.createIndex({ crashSeen: -1 }), users.createIndex({ balance: -1, joinedAt: 1 }),
    crashBets.createIndex({ round: 1, status: 1 }), crashBets.createIndex({ round: 1, uid: 1 }),
    treasureC.createIndex({ uid: 1 }, { unique: true, partialFilterExpression: { act: 1 } }), // لعبة جارية واحدة فقط لكل مستخدم
    treasureC.createIndex({ uid: 1, at: -1 }), treasureC.createIndex({ doneAt: 1 }, { expireAfterSeconds: 30 * 86400 }),
    crashBets.createIndex({ at: 1 }, { expireAfterSeconds: 7 * 86400 }), crashC.createIndex({ at: 1 }, { expireAfterSeconds: 7 * 86400 }),
    adImps.createIndex({ uid: 1, at: -1 }),
    supportC.createIndex({ lastAt: -1 }), supportC.createIndex({ unreadAdmin: 1 }),
    superOrders.createIndex({ uid: 1, at: -1 }), superOrders.createIndex({ status: 1, at: -1 }),
    superVaults.createIndex({ uid: 1, status: 1, maturesAt: 1 }),
    superSquads.createIndex({ score: -1 }),
    superCampaigns.createIndex({ uid: 1, at: -1 }), superCampaigns.createIndex({ status: 1, at: -1 }),
    superPreds.createIndex({ uid: 1, status: 1, at: -1 }),
    superIdem.createIndex({ createdAt: 1 }, { expireAfterSeconds: 24 * 3600 }),
    superRefunds.createIndex({ status: 1, at: 1 }),
  ]);
  await seedTasks();
  await seedSuperApp();
  await ensureWebhook().catch((e) => console.error('setWebhook:', e.message));
  return client;
}
let ready = null;
const dbReady = () => ready || (ready = connect().catch((e) => { ready = null; throw e; }));

/** تنظيف إعدادات الإعلانات القادمة من لوحة الأدمن: قيم رقمية ضمن حدود معقولة، وما لم يُرسل يبقى كما هو */
function sanitizeAds(inp, cur) {
  if (!inp || typeof inp !== 'object') fail('bad_value');
  const num = (v, old, min, max, dec = 0) => {
    if (v === undefined || v === null || v === '') return old;
    const n = Number(v); if (!Number.isFinite(n) || n < min || n > max) fail('bad_value');
    return dec ? Math.round(n * 10 ** dec) / 10 ** dec : Math.round(n);
  };
  const out = { ...cur, ...inp };
  out.enabled = inp.enabled === undefined ? cur.enabled !== false : !!inp.enabled;
  out.reward = num(inp.reward, cur.reward ?? ADS_REWARD, 0, 100, 4);        // مكافأة الإعلان الواحد
  out.duration = num(inp.duration, cur.duration ?? ADS_DURATION, 3, 180);   // مدة الإعلان (ثانية)
  out.cooldown = num(inp.cooldown, cur.cooldown ?? ADS_COOLDOWN, 0, 86400); // المؤقت بين إعلانين (ثانية)
  out.dailyLimit = num(inp.dailyLimit, cur.dailyLimit ?? ADS_DAILY_LIMIT, 1, 10000);
  if (inp.zoneId !== undefined) {
    const z = String(inp.zoneId || '').trim().replace(/[^0-9]/g, '').slice(0, 24);
    out.zoneId = z || MONETAG_ZONE_ID;
  } else {
    out.zoneId = String(cur.zoneId || MONETAG_ZONE_ID);
  }
  if (inp.directLink !== undefined) {
    const dl = String(inp.directLink || '').trim().slice(0, 500);
    if (dl && !/^https:\/\/[^\s<>"']+$/i.test(dl)) fail('bad_value');
    out.directLink = dl;
  }
  if (inp.blockId !== undefined) {
    out.blockId = String(inp.blockId || '').trim().slice(0, 64);
  }
  return out;
}

/** تنظيف إعدادات لعبة الصاروخ القادمة من لوحة الأدمن (نفس حدود التحقق في AdminView) */
function sanitizeCrash(inp, cur) {
  if (!inp || typeof inp !== 'object') fail('bad_value');
  const num = (v, old, min, max, dec = 2) => {
    if (v === undefined || v === null || v === '') return old;
    const n = Number(v); if (!Number.isFinite(n) || n < min || n > max) fail('bad_value');
    return Math.round(n * 10 ** dec) / 10 ** dec;
  };
  const c = { ...DEFAULT_CONFIG.crash, ...(cur || {}) };
  const out = {
    enabled: inp.enabled === undefined ? c.enabled !== false : !!inp.enabled,
    startBalance: num(inp.startBalance, c.startBalance, 0, 1e7),
    minBet: num(inp.minBet, c.minBet, 0.01, 1e7),
    maxBet: num(inp.maxBet, c.maxBet, 0.01, 1e7),
    waitSec: num(inp.waitSec, c.waitSec, 3, 60, 0),
    rtp: num(inp.rtp, c.rtp, 50, 99.9, 1),
  };
  if (out.maxBet < out.minBet) fail('bad_value');
  return out;
}

/** تنظيف إعدادات لعبة الكنز (نفس حدود الكراش) */
function sanitizeTreasure(inp, cur) {
  if (!inp || typeof inp !== 'object') fail('bad_value');
  const num = (v, old, min, max, dec = 2) => {
    if (v === undefined || v === null || v === '') return old;
    const n = Number(v); if (!Number.isFinite(n) || n < min || n > max) fail('bad_value');
    return Math.round(n * 10 ** dec) / 10 ** dec;
  };
  const c = { ...DEFAULT_CONFIG.treasure, ...(cur || {}) };
  const out = {
    enabled: inp.enabled === undefined ? c.enabled !== false : !!inp.enabled,
    minBet: num(inp.minBet, c.minBet, 0.01, 1e7),
    maxBet: num(inp.maxBet, c.maxBet, 0.01, 1e7),
    rtp: num(inp.rtp, c.rtp, 50, 99.9, 1),
  };
  if (out.maxBet < out.minBet) fail('bad_value');
  return out;
}

/* الإعدادات (تُخزَّن في settings/main وتُدمج مع الافتراضية، مع ذاكرة مؤقتة قصيرة) */
let cfgCache = { at: 0, v: null };
async function RAW() {
  if (cfgCache.v && Date.now() - cfgCache.at < 2000) return cfgCache.v;
  const d = (await settingsC.findOne({ _id: 'main' })) || {}; delete d._id;
  const v = { ...DEFAULT_CONFIG, ...d, ads: { ...DEFAULT_CONFIG.ads, ...(d.ads || {}) }, crash: { ...DEFAULT_CONFIG.crash, ...(d.crash || {}) }, treasure: { ...DEFAULT_CONFIG.treasure, ...(d.treasure || {}) } };
  cfgCache = { at: Date.now(), v };
  return v;
}
// توحيد إعدادات الإعلانات (Monetag + Direct Link + Adsgram) مع القيم الافتراضية
const adsOf = (a) => ({
  ...DEFAULT_CONFIG.ads,
  ...(a || {}),
  duration: Number(a?.duration) >= 3 ? Number(a.duration) : ADS_DURATION,
  zoneId: String(a?.zoneId || MONETAG_ZONE_ID),
  directLink: String(a?.directLink || ''),
  blockId: String(a?.blockId || ''),
});
const CFG = async () => { const c = await RAW(); return { ...c, ads: adsOf(c.ads), methods: (c.methods || []).filter((m) => m.enabled !== false) }; };

const mkUser = (id, o = {}) => ({
  id, first_name: '', last_name: '', username: '', photo_url: '', balance: 0, totalEarned: 0, referralEarnings: 0, completed: 0, streak: 0,
  lastCheckin: 0, lastSpin: 0, lastAd: 0, adStart: 0, adDays: {}, adsEarned: 0, taskState: {}, taskDays: {}, chestDay: '', milestones: [],
  joinedAt: Date.now(), onboarded: true, history: [], withdrawals: [], invitedBy: 0, pendingRef: 0, refBonus: 0, banned: false, banReason: '', usedPromos: [], lastWithdrawAt: 0, ...o,
});
const getUser = (id) => users.findOne({ _id: Number(id) });
const curStreak = (u) => (Date.now() - u.lastCheckin > 2 * DAY ? 0 : u.streak);

/* ── تحديثات ذرّية (pipeline). المفتاح ذو النقطة مسموح: 'taskState.t1' ── */
const lit = (v) => ({ $literal: v });
const rnd = (field, amt) => ({ $round: [{ $add: [{ $ifNull: [field, 0] }, amt] }, 2] });
function stageFor({ amount = 0, earn = true, tx, set, expr, inc }) {
  const s = {};
  for (const [k, v] of Object.entries(set || {})) s[k] = lit(v);
  for (const [k, n] of Object.entries(inc || {})) s[k] = { $add: [{ $ifNull: [`$${k}`, 0] }, n] };
  Object.assign(s, expr || {});
  if (amount) {
    s.balance = rnd('$balance', amount);
    if (amount > 0 && earn) s.totalEarned = rnd('$totalEarned', amount);
  }
  if (tx) s.history = { $slice: [{ $concatArrays: [[lit(tx)], { $ifNull: ['$history', []] }] }, 500] };
  return [{ $set: s }];
}
const mutate = (filter, o) => users.findOneAndUpdate(filter, stageFor(o), { returnDocument: 'after' });
/** يضيف/يخصم رصيدًا ويسجّل العملية في السجل — يعيد المستند الجديد أو null إذا لم يطابق الفلتر */
const credit = (filter, type, amount, extra = {}, o = {}) => {
  const a = r2(amount);
  return mutate(filter, { ...o, amount: a, tx: { type, amount: a, at: Date.now(), ...extra } });
};

const dailyOf = (u, c) => ({ done: Math.min((u.taskDays || {})[dayKey()] || 0, c.dailyGoal), goal: c.dailyGoal, claimed: u.chestDay === dayKey(), reward: c.chestReward });

async function profileOf(u) {
  const c = await CFG(), now = Date.now(), day = dayKey();
  const claimedToday = u.lastCheckin && now - u.lastCheckin < DAY;
  const friends = await users.countDocuments({ invitedBy: u.id });
  return {
    balance: r2(u.balance), totalEarned: r2(u.totalEarned), completedTasks: u.completed, friends, referralEarnings: r2(u.referralEarnings),
    referralCode: `ref_${u.id}`, streak: curStreak(u), nextCheckinAt: claimedToday ? u.lastCheckin + DAY : 0, joinedAt: u.joinedAt,
    daily: dailyOf(u, c),
    milestonesClaimed: u.milestones || [], history: (u.history || []).slice(0, 60), withdrawals: (u.withdrawals || []).slice(0, 20),
    ads: { done: (u.adDays || {})[day] || 0, limit: c.ads.dailyLimit, reward: c.ads.reward, nextAt: u.lastAd && now < u.lastAd + c.ads.cooldown * 1000 ? u.lastAd + c.ads.cooldown * 1000 : 0 },
  };
}
const publicTask = (t, u) => {
  const { verifyChat, verifyMembership, verifySeconds, offerId, _id, ord, ...pub } = t; // eslint-disable-line no-unused-vars
  const st = (u.taskState || {})[t.id] || {};
  const out = { ...pub, url: taskUrl(t, u), status: st.status || 'available', verifyAt: st.verifyAt || 0, opened: !!st.openedAt };
  if (t.check === 'cpa') out.verified = !!st.cpaVerified; // مهمة عروض AdBlueMedia: تُستلم فقط بعد وصول التحويل
  return out;
};
/** رابط المهمة: يستبدل {uid} بمعرّف المستخدم (يُمرَّر لـ AdBlueMedia كـ aff_sub ليعود في الـ Postback) */
const taskUrl = (t, u) => String(t.url || '').replace(/\{uid\}/g, String(u.id || ''));

/* ───────────── التسجيل والإحالة (مشترك بين التطبيق والبوت) ─────────────
   الحساب يُنشأ مرة واحدة بـ upsert ذرّي (مع مكافأة الترحيب داخل المستند نفسه)، وعند الإنشاء الفعلي فقط
   (أي أول ظهور للحساب سواء من التطبيق أو من ضغط Start في البوت) تُحتسب الإحالة لصاحب الرابط.
   لا يوجد وضع وسيط «مُنشأ لكن لم يُحتسب»: إن فشلت الإحالة تُسجَّل في السجل ولا يتعطل الدخول.
   المصادر: start_param من رابط التطبيق (startapp=ref_ID) أو من رابط البوت (start=ref_ID) — كلاهما بالصيغة نفسها. */
const parseRef = (sp) => { const m = /^(?:ref_)?(\d{3,15})$/.exec(String(sp || '').trim()); return m ? Number(m[1]) : 0; };

/** يربط الحساب الجديد بالمُحيل ويمنحه المكافأة. يعيد المُحيل أو null (مع سبب في السجل) */
async function applyReferral(u, refId, c) {
  if (!refId) return null;
  if (refId === u.id) { console.log(`[ref] skip self ${u.id}`); return null; }
  const inviter = await getUser(refId);
  if (!inviter) { console.log(`[ref] skip: inviter ${refId} not found (referred ${u.id})`); return null; }
  if (inviter.banned) { console.log(`[ref] skip: inviter ${refId} banned`); return null; }
  const rw = r2(c.referralReward);
  // ربط ذرّي: ينجح مرة واحدة فقط لهذا الحساب
  const claim = await users.updateOne({ _id: u.id, invitedBy: 0 }, { $set: { invitedBy: inviter.id, refBonus: rw } });
  if (!claim.modifiedCount) return null;
  try {
    if (rw > 0) await credit({ _id: inviter.id }, 'referral', rw, { ref: u.first_name || 'صديق' }, { expr: { referralEarnings: rnd('$referralEarnings', rw) } });
  } catch (e) { // تراجع عن الربط كي لا يُحسب صديق بلا مكافأة
    await users.updateOne({ _id: u.id }, { $set: { invitedBy: 0, refBonus: 0 } }).catch(() => {});
    throw e;
  }
  console.log(`[ref] ok: ${u.id} invited by ${inviter.id} (+${rw})`);
  return inviter;
}

/** ينشئ الحساب إن لم يكن موجودًا، أو يحدّث بياناته إن كان موجودًا.
    الإحالة لا تُحتسب إلا عند دخول المستخدم فعليًا إلى التطبيق (طلب موقّع بـ initData):
    • فتح التطبيق مباشرة لأول مرة (startapp=ref_ID): تُحتسب فورًا.
    • ضغط Start في البوت (fromBot): يُحفظ المُحيل في pendingRef فقط دون أي مكافأة، وتُحتسب عند أول دخول للتطبيق. */
async function registerUser(tgUser, startParam, { fromBot = false } = {}) {
  const id = Number(tgUser.id), c = await CFG();
  const set = { last_name: String(tgUser.last_name || '').slice(0, 64), username: String(tgUser.username || '').slice(0, 64), lastSeen: Date.now() };
  if (tgUser.first_name) set.first_name = String(tgUser.first_name).slice(0, 64);
  if (tgUser.photo_url) set.photo_url = String(tgUser.photo_url).slice(0, 300);
  const welcome = c.welcomeBonus > 0 ? r2(c.welcomeBonus) : 0;
  const ins = mkUser(id, { balance: welcome, totalEarned: welcome, history: welcome ? [{ type: 'welcome', amount: welcome, at: Date.now() }] : [] });
  for (const k of Object.keys(set)) delete ins[k];

  let res;
  for (let i = 0; i < 2; i++) { // إعادة محاولة واحدة عند سباق الإنشاء (E11000) — الطرف الآخر هو من أنشأ ويتولى الإحالة
    try { res = await users.findOneAndUpdate({ _id: id }, { $set: set, $setOnInsert: ins }, { upsert: true, returnDocument: 'after', includeResultMetadata: true }); break; }
    catch (e) { if (e.code !== 11000 || i) throw e; }
  }
  let u = res.value;
  const created = !(res.lastErrorObject && res.lastErrorObject.updatedExisting);
  let inviter = null;
  if (created && !u.banned) {
    const refId = parseRef(startParam);
    if (fromBot) { // Start في البوت: تأجيل الإحالة حتى يدخل التطبيق فعلًا
      if (refId && refId !== id) await users.updateOne({ _id: id, invitedBy: 0 }, { $set: { pendingRef: refId } }).catch((e) => console.error('pendingRef:', e.message));
    } else {
      try { inviter = await applyReferral(u, refId, c); }
      catch (e) { console.error('referral:', e.message); }
    }
  } else if (!fromBot && !u.banned && u.pendingRef > 0 && !u.invitedBy) {
    // أول دخول فعلي للتطبيق بعد Start في البوت: يُحتسب المُحيل المؤجَّل مرة واحدة (حجز ذرّي)
    const refId = u.pendingRef;
    const claim = await users.updateOne({ _id: id, pendingRef: refId, invitedBy: 0 }, { $set: { pendingRef: 0 } });
    if (claim.modifiedCount) {
      try { inviter = await applyReferral(u, refId, c); }
      catch (e) { console.error('referral:', e.message); await users.updateOne({ _id: id, pendingRef: 0 }, { $set: { pendingRef: refId } }).catch(() => {}); } // يُعاد المحاولة عند الدخول التالي
    }
  }
  if (inviter) { u = await getUser(id); await notifyInviter(inviter, c.referralReward); }
  return { u, created, inviter };
}

/** رسالة من البوت للمُحيل (تفشل بصمت إن لم يبدأ محادثة مع البوت) */
async function notifyInviter(inviter, reward) {
  if (!BOT_TOKEN) return;
  try { await tgCall('sendMessage', { chat_id: inviter.id, text: `🎉 انضم صديق جديد عبر رابطك!\nأُضيفت مكافأة الإحالة (${r2(reward)}) إلى رصيدك.` }); }
  catch { /* اختياري */ }
}

/* ───────────── التحقق من هوية تيليجرام ───────────── */
function verifyInitData(raw) {
  if (!raw) fail('not_telegram', 401);
  const params = new URLSearchParams(raw), hash = params.get('hash');
  if (!hash || !BOT_TOKEN) fail('not_telegram', 401);
  params.delete('hash');
  const dcs = [...params.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
  const calc = crypto.createHmac('sha256', secret).update(dcs).digest('hex');
  if (!safeEq(calc, hash)) fail('bad_session', 401);
  const authDate = Number(params.get('auth_date')) || 0;
  if (!authDate || Date.now() / 1000 - authDate > INIT_MAX_AGE) fail('expired', 401);
  let user; try { user = JSON.parse(params.get('user') || ''); } catch { user = null; }
  if (!user || !user.id) fail('bad_session', 401);
  return { user, start_param: params.get('start_param') || '' };
}

/** وسيط المستخدم: يتحقق من initData في كل طلب، ينشئ الحساب أول مرة (ذرّيًا)، ويرفض المحظور */
async function auth(req, res, next) {
  try {
    let tg;
    if (DEV_MODE && req.headers['x-dev-user-id']) tg = { user: { id: Number(req.headers['x-dev-user-id']), first_name: 'Dev' }, start_param: '' };
    else tg = verifyInitData(req.headers['x-telegram-init-data']);
    const id = Number(tg.user.id);
    if (!Number.isSafeInteger(id) || id <= 0) fail('bad_session', 401);

    const { u } = await registerUser(tg.user, req.query.start_param || tg.start_param);
    if (u.banned) fail('banned', 403);
    req.tg = tg; req.u = u;
    next();
  } catch (e) { next(e); }
}

/* ───────────── التطبيق ───────────── */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => { // CORS لدومين التطبيق فقط
  const o = req.headers.origin;
  if (o && (ALLOWED.includes('*') || ALLOWED.includes(o))) {
    res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', DEV_MODE ? 'Content-Type, x-telegram-init-data, x-admin-token, Idempotency-Key, x-dev-user-id' : 'Content-Type, x-telegram-init-data, x-admin-token, Idempotency-Key');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' })); // Reward Callback قد يصل كنموذج

app.use(async (req, res, next) => { // انتظار الاتصال بقاعدة البيانات
  try { await dbReady(); next(); }
  catch (e) {
    console.error('mongo:', e.name, e.code || '', e.message);
    // تلميح آمن لسبب الفشل (بدون أي أسرار) لتسهيل التشخيص
    const m = String(e.message || ''), n = String(e.name || '');
    const hint = !MONGODB_URI ? 'MONGODB_URI_missing'
      : /bad auth|Authentication failed|AuthenticationFailed/i.test(m) ? 'wrong_username_or_password'
      : /ENOTFOUND|querySrv|ECONNREFUSED.*53/i.test(m) ? 'wrong_cluster_host_or_dns'
      : n === 'MongoParseError' || /Invalid (scheme|connection string)|must begin with|URI/i.test(m) ? 'invalid_uri_format'
      : n === 'MongoServerSelectionError' ? 'cannot_reach_atlas_check_network_access_0.0.0.0/0'
      : /Cannot find module/i.test(m) ? 'mongodb_package_missing' : n || 'unknown';
    res.status(503).json({ success: false, code: 'db_unavailable', message: 'قاعدة البيانات غير متاحة', hint });
  }
});

// حدّ معدّل بسيط في الذاكرة (لكل مفتاح: عدد الطلبات في نافذة زمنية)
const hits = new Map();
const limiter = (name, max, windowMs, keyFn = (req) => req.ip) => (req, res, next) => {
  const k = `${name}:${keyFn(req)}`, now = Date.now(), h = hits.get(k);
  if (!h || now > h.reset) { hits.set(k, { n: 1, reset: now + windowMs }); return next(); }
  if (++h.n > max) return next(new AppError('rate_limited', 429, { wait: Math.ceil((h.reset - now) / 1000) }));
  next();
};
setInterval(() => { const n = Date.now(); for (const [k, h] of hits) if (n > h.reset) hits.delete(k); }, 60000).unref();
const globalLimit = limiter('global', 120, 60000);
app.use('/api', (req, res, next) => (req.path === '/crash/state' ? next() : globalLimit(req, res, next))); // استعلام الصاروخ الدوري له حدّ خاص به

const wrap = (fn) => (req, res, next) => Promise.resolve().then(() => fn(req, res)).then((out) => { if (out !== undefined && !res.headersSent) res.json(out); }).catch(next);

/* ═══════════════ عام ═══════════════ */
app.get('/health', wrap(async () => ({ ok: true, users: await users.estimatedDocumentCount() })));
app.get('/api/config', wrap(async () => ({ config: await CFG() })));

/* ═══════════════ webhook البوت (احتساب إحالة /start ref_<id>) ═══════════════
   خارج /api عمدًا حتى لا يخضع لحدّ المعدّل العام (كل الطلبات من خوادم تيليجرام). */
const tgCall = async (method, body) => {
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), signal: AbortSignal.timeout(8000) });
  return r.json();
};

/** يسجّل webhook البوت ويعيد النتيجة + حالته عند تيليجرام (آخر خطأ وعدد الرسائل المعلّقة) */
async function setupWebhook(base) {
  const url = `${base}/telegram/webhook`;
  const r = await tgCall('setWebhook', { url, secret_token: WEBHOOK_SECRET, allowed_updates: ['message'] }).catch((e) => ({ ok: false, description: e.message }));
  const i = await tgCall('getWebhookInfo').catch(() => null);
  return { success: !!r.ok, webhook_url: url, telegram: r, info: i && i.result ? { url: i.result.url, pending: i.result.pending_update_count, last_error: i.result.last_error_message || null } : null };
}

async function ensureWebhook() { // يُسجَّل مرة واحدة فقط ما لم يتغير الرابط أو السر
  if (!BOT_TOKEN || !PUBLIC_URL || !WEBHOOK_SECRET) return;
  const sig = crypto.createHash('sha256').update(`${PUBLIC_URL}|${WEBHOOK_SECRET}`).digest('hex');
  const m = await metaC.findOne({ _id: 'webhook' });
  if (m && m.sig === sig) return;
  const j = await tgCall('setWebhook', { url: `${PUBLIC_URL}/telegram/webhook`, secret_token: WEBHOOK_SECRET, allowed_updates: ['message'] });
  console.log(j.ok ? '✅ تم تسجيل webhook البوت' : `⚠️  فشل تسجيل webhook: ${j.description}`);
  if (j.ok) await metaC.updateOne({ _id: 'webhook' }, { $set: { sig } }, { upsert: true });
}

async function sendWelcome(chatId) {
  // رسالة الترحيب تُرسل لكل من يضغط /start (عبر الـ webhook، دون polling حتى لا يتعارض مع الاستضافة serverless)
  const welcomeText = `*✅ اهلا وسهلا بك في تطبيق Money Slayer للربح من المنزل بدون مجهود وبسهولة تامة ونطلق على مشروعنا " مملكة الربح السريع " اضغط هنا على اربح الان الموجودة في الاسفل واكسب 👇💎*`;
  await tgCall('sendMessage', {
    chat_id: chatId,
    text: welcomeText,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [{ text: 'اربح الان 💸', web_app: { url: FRONTEND_URL } }],          // فتح التطبيق
        [{ text: 'اشترك في قناتنا 💎', url: CHANNEL_URL }],                  // القناة
        [{ text: 'انضم لمجموعتنا على تلجرام 💡', url: GROUP_URL }],         // المجموعة
      ],
    },
  });
}

async function handleUpdate(up) {
  const m = up && up.message;
  if (!m || !m.from || m.from.is_bot || !m.chat || m.chat.type !== 'private') return;
  const t = /^\/start(?:@\w+)?(?:\s+(\S+))?/.exec(String(m.text || ''));
  if (!t) return;
  // ضغط Start ينشئ الحساب فقط ويحفظ المُحيل مؤجَّلًا (pendingRef) — لا مكافأة إحالة حتى يفتح المستخدم التطبيق فعلًا
  try { await registerUser(m.from, t[1], { fromBot: true }); } catch (e) { console.error('start-register:', e.message); }
  await sendWelcome(m.chat.id);
}

app.post('/telegram/webhook', async (req, res) => {
  if (!BOT_TOKEN || !WEBHOOK_SECRET || !safeEq(req.headers['x-telegram-bot-api-secret-token'] || '', WEBHOOK_SECRET)) return res.sendStatus(403);
  try { await handleUpdate(req.body); } catch (e) { console.error('webhook:', e.message); }
  res.sendStatus(200); // الرد بعد المعالجة (مطلوب في بيئات serverless)
});

// تسجيل/فحص الـ webhook بضغطة واحدة: افتح في المتصفح  https://<دومين-الخادم>/telegram/setup?key=<WEBHOOK_SECRET>
// (اضبط WEBHOOK_SECRET صراحةً في متغيرات البيئة لتعرف قيمته). النتيجة تُظهر last_error إن كان تيليجرام لا يستطيع الوصول للخادم.
app.get('/telegram/setup', limiter('tgsetup', 10, 60000), wrap(async (req) => {
  if (!BOT_TOKEN || !WEBHOOK_SECRET) fail('not_found', 404);
  if (!safeEq(String(req.query.key || ''), WEBHOOK_SECRET)) fail('unauthorized', 403);
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return setupWebhook(PUBLIC_URL || `https://${host}`);
}));

/* ═══════════════ Postback من AdBlueMedia ═══════════════
   في لوحة AdBlueMedia ← عنوان URL لإعادة الإرسال ضع (الرابط الجاهز يعرضه الأدمن عبر الإجراء postbackUrl):
     https://<دومين-الخادم>/postback/adblue?key=<POSTBACK_KEY>&uid={aff_sub}&offer_id={offer_id}&offer_name={offer_name}&payout={payout}
   ورابط مهمة العرض في لوحة الأدمن يجب أن يحمل {uid} في بارامتر التتبع (مثل &aff_sub={uid}) فيستبدله الخادم بمعرّف المستخدم.
   عند وصول تحويل صحيح: يُسجَّل مرة واحدة لكل (مستخدم، عرض) وتُوسَم مهمة العرض «متحقَّق منها» فيستطيع المستخدم الاستلام.
   خارج /api عمدًا (طلبات من خوادم AdBlueMedia، لا initData). */
app.all('/postback/adblue', limiter('postback', 300, 60000), wrap(async (req, res) => {
  const q = { ...req.query, ...(req.body || {}) };
  if (!POSTBACK_KEY || !safeEq(String(q.key || ''), POSTBACK_KEY)) fail('unauthorized', 403);
  const uid = Number(q.uid), offerId = String(q.offer_id || '').trim().slice(0, 40);
  if (!Number.isSafeInteger(uid) || uid <= 0 || !offerId) fail('bad_value');
  const u = await getUser(uid);
  if (!u) { console.warn(`[postback] unknown user ${uid} offer ${offerId}`); return res.status(200).send('user_not_found'); }
  // المهمة المرتبطة بالعرض: check=cpa و offerId يطابق رقم العرض
  const t = await tasksC.findOne({ check: 'cpa', offerId, active: { $ne: false } });
  const cid = `${uid}:${offerId}`;
  try { await cpaC.insertOne({ _id: cid, uid, offerId, offerName: String(q.offer_name || '').slice(0, 120), payout: Number(q.payout) || 0, task: t ? t._id : '', at: Date.now() }); }
  catch (e) { if (e.code === 11000) return res.status(200).send('duplicate'); throw e; }
  if (!t) { console.warn(`[postback] no task for offer ${offerId}`); return res.status(200).send('no_task'); }
  const p = `taskState.${t._id}`, now = Date.now();
  await users.updateOne({ _id: uid, [`${p}.status`]: { $exists: false } }, { $set: { [`${p}.status`]: 'started', [`${p}.verifyAt`]: 0 } });
  await users.updateOne({ _id: uid, [`${p}.status`]: 'started' }, { $set: { [`${p}.cpaVerified`]: now } });
  console.log(`[postback] verified user ${uid} offer ${offerId} task ${t._id}`);
  return res.status(200).send('ok');
}));

/* ═══════════════ Postback من Monetag ═══════════════
   يستقبل إشعارات Monetag على /postback/monetag (key=MONETAG_POSTBACK_KEY)
   يسجّل الإشعار في adImpressions دون صرف مزدوج (المكافأة تُصرف ذرّيًا عبر /api/ads/claim) ويعيد 200 ok
   حتى يعتمد Monetag SDK المشاهدة بنجاح ولا يرفض الوعد عند عودة المستخدم. */
app.all('/postback/monetag', limiter('monetagpb', 600, 60000), wrap(async (req, res) => {
  const q = { ...req.query, ...(req.body || {}) };
  if (MONETAG_POSTBACK_KEY && !safeEq(String(q.key || ''), MONETAG_POSTBACK_KEY)) fail('unauthorized', 403);
  const ymid = String(q.ymid || '').trim().slice(0, 128);
  const uid = Number(q.telegram_id || q.uid || 0) || 0;
  const eventType = String(q.event_type || 'impression').trim().slice(0, 32);
  const rewardType = String(q.reward_event_type || '').trim().slice(0, 32);
  const zoneId = String(q.zone_id || '').trim().slice(0, 32);
  const subZoneId = String(q.sub_zone_id || '').trim().slice(0, 32);
  const price = Number(q.estimated_price) || 0;
  const id = ymid ? `monetag:${ymid}:${eventType}` : `monetag:${Date.now()}:${crypto.randomBytes(4).toString('hex')}`;
  try {
    await adImps.insertOne({ _id: id, provider: 'monetag', ymid, uid, eventType, rewardType, zoneId, subZoneId, price, at: Date.now() });
  } catch (e) {
    if (e?.code !== 11000) throw e;
  }
  return res.status(200).send('ok');
}));

/* ═══════════════ Reward Callback من CleanAds ═══════════════
   يُسجَّل في لوحة CleanAds (Placement pl_9NsXb2HuwNOD) الرابط:  https://<دومين-Railway>/callback/cleanads
   يستقبل: imp_id, placement_id, user_id, user_verified, ts, sig (GET بالـquery أو POST)
   التوقيع: HMAC_SHA256(callback_secret, "imp_id:user_id:ts") — يُقارَن بـ timingSafeEqual
   الحماية: توقيع صحيح + عمر الإشعار ≤ 3600 ثانية + مطابقة Placement + قيد فريد على imp_id (مجموعة adImpressions)
            + الحد اليومي والفاصل الزمني يُفرضان ذرّيًا داخل نفس تحديث الرصيد.
   المكافأة تُمنح هنا فقط — نجاح ad.show() في الواجهة لا يكفي أبدًا. خارج /api عمدًا (طلبات من خوادم CleanAds). */
const AD_REF = 'مشاهدة إعلان';

/** يقارن التوقيع (hex أو base64) مع HMAC المتوقَّع بزمن ثابت */
function cleanAdsSigOk(sig, expected) {
  const given = /^[0-9a-f]{64}$/i.test(sig) ? Buffer.from(sig, 'hex') : (/^[A-Za-z0-9+/_-]{43}=?$/.test(sig) ? Buffer.from(sig, 'base64') : null);
  return !!given && given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

/** يتحقق من حقول الإشعار والتوقيع والعمر والـPlacement. يعيد { ok:true, ... } أو { ok:false, status, code } */
function checkCleanAdsCallback(q, nowMs = Date.now()) {
  if (!CLEANADS_CALLBACK_SECRET) return { ok: false, status: 503, code: 'not_configured' };
  const impId = String(q.imp_id ?? '').trim(), userId = String(q.user_id ?? '').trim();
  const tsRaw = String(q.ts ?? '').trim(), sig = String(q.sig ?? '').trim(), placement = String(q.placement_id ?? '').trim();
  if (!impId || !userId || !tsRaw || !sig) return { ok: false, status: 400, code: 'bad_request' };
  if (!/^[\w.:-]{1,128}$/.test(impId) || !/^\d{1,13}$/.test(tsRaw) || userId.length > 64) return { ok: false, status: 400, code: 'bad_request' };
  const expected = crypto.createHmac('sha256', CLEANADS_CALLBACK_SECRET).update(`${impId}:${userId}:${tsRaw}`).digest();
  if (!cleanAdsSigOk(sig, expected)) return { ok: false, status: 401, code: 'bad_signature' };
  const n = Number(tsRaw), secs = n > 1e11 ? Math.floor(n / 1000) : n; // ts بالثواني (يُقبل ms احتياطًا)
  const age = nowMs / 1000 - secs;
  if (age > CLEANADS_MAX_AGE) return { ok: false, status: 400, code: 'expired' };
  if (age < -300) return { ok: false, status: 400, code: 'bad_ts' };
  if (placement !== CLEANADS_PLACEMENT_ID) return { ok: false, status: 400, code: 'bad_placement' };
  return { ok: true, impId, userId, secs, placement, verified: /^(1|true|yes)$/i.test(String(q.user_verified ?? '').trim()) };
}

app.all('/callback/cleanads', limiter('cleanads', 600, 60000), wrap(async (req, res) => {
  const now = Date.now();
  const c = checkCleanAdsCallback({ ...req.query, ...(req.body || {}) }, now);
  if (!c.ok) { if (c.code === 'not_configured') console.error('cleanads: CLEANADS_CALLBACK_SECRET غير مضبوط'); return res.status(c.status).json({ ok: false, code: c.code }); }
  const skip = (reason) => res.status(200).json({ ok: true, rewarded: false, reason }); // 200 حتى لا يعيد CleanAds الإرسال بلا فائدة

  if (CLEANADS_REQUIRE_VERIFIED && !c.verified) return skip('unverified');
  const uid = /^\d{1,15}$/.test(c.userId) ? Number(c.userId) : 0;
  if (!Number.isSafeInteger(uid) || uid <= 0) return skip('no_user');
  const u = await getUser(uid);
  if (!u) return skip('no_user');
  if (u.banned) return skip('banned');

  // قيد فريد على imp_id: أول من يسجّله يصرف المكافأة. سجل عالق بحالة processing (انقطاع) يُستعاد بعد 60 ثانية
  let own = false;
  try { await adImps.insertOne({ _id: c.impId, uid, placement: c.placement, ts: c.secs, verified: c.verified, at: now, status: 'processing' }); own = true; }
  catch (e) {
    if (e?.code !== 11000) throw e;
    own = (await adImps.updateOne({ _id: c.impId, status: 'processing', at: { $lt: now - 60000 } }, { $set: { at: now } })).modifiedCount === 1;
    if (!own) return skip('duplicate');
  }

  try {
    const a = (await CFG()).ads, ap = `adDays.${dayKey(now)}`;
    if (!a.enabled) { await adImps.updateOne({ _id: c.impId }, { $set: { status: 'rejected', reason: 'ads_disabled' } }); return skip('ads_disabled'); }
    // الحد اليومي والفاصل الزمني داخل فلتر نفس التحديث الذرّي الذي يضيف الرصيد
    const nu = await credit(
      { _id: uid, banned: { $ne: true }, [ap]: { $not: { $gte: a.dailyLimit } }, lastAd: { $not: { $gt: now - a.cooldown * 1000 } } },
      'gift', a.reward, { ref: AD_REF },
      { set: { lastAd: now }, inc: { [ap]: 1 }, expr: { adsEarned: rnd('$adsEarned', r2(a.reward)) } },
    );
    if (!nu) {
      const cur = (await getUser(uid)) || {};
      const reason = ((cur.adDays || {})[dayKey(now)] || 0) >= a.dailyLimit ? 'daily_limit' : 'cooldown';
      await adImps.updateOne({ _id: c.impId }, { $set: { status: 'rejected', reason } });
      return skip(reason);
    }
    await adImps.updateOne({ _id: c.impId }, { $set: { status: 'rewarded', reward: a.reward, rewardedAt: Date.now() } });
    return res.status(200).json({ ok: true, rewarded: true });
  } catch (e) {
    await adImps.deleteOne({ _id: c.impId, status: 'processing' }).catch(() => {}); // فشل مؤقت: يُسمح بإعادة الإرسال
    throw e;
  }
}));

/* ═══════════════ المستخدم ═══════════════
   (مسار postback AdBlueMedia أعلاه خارج /api) */
const U = express.Router();
U.use(auth);

// GET /api/user/profile?start_param=  — الحساب والإحالة يُنشآن في auth (onboard) عند أول طلب
U.get('/user/profile', wrap(async (req) => {
  const u = req.u;
  return { user: { id: u.id, first_name: u.first_name, last_name: u.last_name, username: u.username, photo_url: u.photo_url }, profile: await profileOf(u) };
}));

// GET /api/tasks
U.get('/tasks', wrap(async (req) => {
  const list = await tasksC.find({ active: { $ne: false } }).sort({ ord: 1 }).toArray();
  return { tasks: list.map((t) => publicTask(t, req.u)) };
}));

// POST /api/tasks/start {id}
U.post('/tasks/start', wrap(async (req) => {
  const u = req.u, id = String(req.body?.id || '');
  if (!ID_RE.test(id)) fail('not_found', 404);
  const t = await tasksC.findOne({ _id: id, active: { $ne: false } });
  if (!t) fail('not_found', 404);
  const cur = (u.taskState || {})[id];
  if (cur?.status === 'done') fail('task_done', 409);
  let st = cur;
  if (!cur) { // الوقت من الخادم لا من العميل
    st = { status: 'started', verifyAt: Date.now() + (Number(t.verifySeconds) || 10) * 1000 };
    const r = await users.updateOne({ _id: u.id, [`taskState.${id}`]: { $exists: false } }, { $set: { [`taskState.${id}`]: st } });
    if (!r.modifiedCount) { st = ((await getUser(u.id)).taskState || {})[id] || st; if (st.status === 'done') fail('task_done', 409); }
  }
  return { task: publicTask(t, { id: u.id, taskState: { [id]: st } }), url: taskUrl(t, u) };
}));

// POST /api/tasks/opened {id} — مهمة القصة: يسجّل الخادم لحظة فتح المستخدم محرر القصص، ومنها يبدأ عدّاد الانتظار (verifySeconds، الافتراضي 60 ثانية).
// لا يمكن استلام مهمة القصة قبل هذا الاستدعاء. (لا يثبت النشر الفعلي: تيليجرام لا يتيح ذلك — يمنع الاستلام العشوائي فقط)
U.post('/tasks/opened', wrap(async (req) => {
  const u = req.u, id = String(req.body?.id || '');
  if (!ID_RE.test(id)) fail('not_found', 404);
  const t = await tasksC.findOne({ _id: id, active: { $ne: false } });
  if (!t || t.check !== 'story') fail('not_found', 404);
  if ((u.taskState || {})[id]?.status === 'done') fail('task_done', 409);
  const p = `taskState.${id}`, now = Date.now();
  await users.updateOne(
    { _id: u.id, [`${p}.openedAt`]: { $exists: false }, $or: [{ [`${p}.status`]: { $exists: false } }, { [`${p}.status`]: 'started' }] },
    { $set: { [`${p}.status`]: 'started', [`${p}.openedAt`]: now, [`${p}.verifyAt`]: now + (Number(t.verifySeconds) || 60) * 1000 } },
  );
  const nu = await getUser(u.id);
  return { task: publicTask(t, nu) };
}));

/* التحقق الفعلي من مهام تيليجرام (انضمام لقناة/مجموعة): لا مكافأة إن لم يكن المستخدم عضوًا فعلًا.
   الهدف يُحدَّد بـ task.verifyChat (مثل @channel أو -100123…) أو يُستنتج تلقائيًا من رابط t.me/<اسم> العام.
   لإيقاف التحقق التلقائي لمهمة معيّنة اجعل verifyMembership=false. شرط العمل: البوت مشرف في القناة/المجموعة. */
function verifyTarget(t) {
  if (t.verifyChat) return String(t.verifyChat).trim();
  if (t.verifyMembership === false) return '';
  const m = /^https?:\/\/(?:www\.)?(?:t|telegram)\.me\/([A-Za-z][A-Za-z0-9_]{3,31})(?:\/\d+)?\/?(?:\?.*)?$/i.exec(String(t.url || '').trim());
  if (!m || /bot$/i.test(m[1])) return ''; // روابط البوتات والدعوات الخاصة لا يمكن التحقق منها تلقائيًا
  return `@${m[1]}`;
}

async function isChatMember(chat, userId) {
  if (!BOT_TOKEN) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getChatMember?chat_id=${encodeURIComponent(chat)}&user_id=${userId}`, { signal: AbortSignal.timeout(8000) });
    const j = await r.json();
    if (!j.ok) { console.warn(`[verify] getChatMember ${chat}: ${j.description || 'error'} — تأكد أن البوت مشرف في القناة/المجموعة`); return false; }
    return ['creator', 'administrator', 'member', 'restricted'].includes(j.result?.status) && j.result?.is_member !== false;
  } catch (e) { console.warn('[verify]', e.message); return false; }
}

/* مهام الملف الشخصي (تُختار لكل مهمة من لوحة الأدمن عبر الحقل task.check):
   • bio   : رابط إحالة المستخدم نفسه (ref_<id> + اسم البوت) موجود في سيرته على تيليجرام — يُتحقق منه فعليًا عبر getChat.
   • name  : الاسم الشخصي على تيليجرام يحتوي 💡 ونص task.checkText (افتراضيًا اسم التطبيق) — يُتحقق منه فعليًا عبر getChat.
   • story : نشر قصة بصورة task.storyImage ورابط الإحالة. تيليجرام لا يتيح للبوتات قراءة القصص، فلا يمكن التحقق منها آليًا؛
             المهمة تعتمد على مدة الانتظار verifySeconds فقط (الأفضل رفع مكافأتها قليلًا أو جعلها أقل قيمة من مهمتي البيو والاسم).
   شرط التحقق: أن يكون المستخدم قد فتح البوت (Start) مرة على الأقل، وإلا يرفض تيليجرام getChat. */
const CHECKS = ['bio', 'name', 'story'];
async function profileInfo(userId) {
  if (!BOT_TOKEN) return null;
  try {
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getChat?chat_id=${userId}`, { signal: AbortSignal.timeout(8000) });
    const j = await r.json();
    if (!j.ok) { console.warn(`[verify] getChat ${userId}: ${j.description || 'error'}`); return null; }
    return j.result || null;
  } catch (e) { console.warn('[verify]', e.message); return null; }
}
/** يعيد null عند النجاح أو رمز الخطأ: need_start | bio_missing | name_missing */
async function checkProfile(kind, t, u, c) {
  if (kind === 'story') return null;
  const info = await profileInfo(u.id);
  if (!info) return 'need_start';
  const bot = String(c.botUsername || '').replace(/^@/, '').toLowerCase();
  if (kind === 'bio') {
    const bio = String(info.bio || '').toLowerCase();
    return bio.includes(`ref_${u.id}`) && (!bot || bio.includes(bot)) ? null : 'bio_missing';
  }
  const full = `${info.first_name || ''} ${info.last_name || ''}`.toLowerCase();
  const need = String(t.checkText || c.appName || '').trim().toLowerCase();
  return full.includes('💡') && (!need || full.includes(need)) ? null : 'name_missing';
}
const CHECK_MSG = {
  need_start: 'افتح البوت واضغط «Start» مرة واحدة ثم أعد المحاولة',
  bio_missing: 'لم نجد رابط إحالتك في سيرتك (البيو). ضعه ثم اضغط استلام',
  name_missing: 'لم نجد 💡 واسم البوت في اسمك الشخصي. أضفهما ثم اضغط استلام',
};

// POST /api/tasks/claim {id}
U.post('/tasks/claim', wrap(async (req) => {
  const u = req.u, id = String(req.body?.id || '');
  if (!ID_RE.test(id)) fail('not_found', 404);
  const t = await tasksC.findOne({ _id: id });
  if (!t) fail('not_found', 404);
  const p = `taskState.${id}`, st = (u.taskState || {})[id];
  if (st?.status === 'done') fail('task_done', 409);
  if (!st) fail('task_pending', 409);
  if (t.check === 'cpa') { // عروض AdBlueMedia: لا مكافأة إلا بعد أن يؤكد AdBlueMedia التحويل عبر Postback
    if (!st.cpaVerified) fail('cpa_pending', 409, { wait: 10, message: 'لم يصل تأكيد إتمام العرض بعد. أكمل العرض كاملًا ثم اضغط استلام (قد يستغرق التأكيد بضع دقائق)' });
    const nu = await credit({ _id: u.id, [`${p}.status`]: 'started', [`${p}.cpaVerified`]: { $gt: 0 } }, 'task', t.reward, { ref: t.title },
      { set: { [p]: { status: 'done', verifyAt: st.verifyAt || 0, cpaVerified: st.cpaVerified } }, inc: { completed: 1, [`taskDays.${dayKey()}`]: 1 } });
    if (!nu) fail('task_done', 409);
    return { profile: await profileOf(nu), reward: t.reward, task: publicTask(t, nu) };
  }
  if (t.check === 'story' && !st.openedAt) fail('story_not_opened', 409, { message: 'افتح محرر القصة أولًا' });
  if (Date.now() < st.verifyAt) fail('task_pending', 409, { wait: Math.ceil((st.verifyAt - Date.now()) / 1000) });
  const kind = CHECKS.includes(t.check) ? t.check : '';
  const vChat = kind ? '' : verifyTarget(t);
  if (vChat || kind === 'bio' || kind === 'name') {
    // قفل ضد الاستلام المزدوج أثناء انتظار تيليجرام (ينتهي تلقائيًا بعد 60 ثانية)
    const lk = await users.updateOne(
      { _id: u.id, [`${p}.status`]: 'started', $or: [{ [`${p}.claiming`]: { $exists: false } }, { [`${p}.claiming`]: { $lt: Date.now() - 60000 } }] },
      { $set: { [`${p}.claiming`]: Date.now() } },
    );
    if (!lk.matchedCount) fail('task_pending', 409);
    let ok = false, code = '';
    try {
      if (kind) { code = (await checkProfile(kind, t, u, await CFG())) || ''; ok = !code; }
      else ok = await isChatMember(vChat, u.id);
    } finally { await users.updateOne({ _id: u.id }, { $unset: { [`${p}.claiming`]: '' } }); }
    if (!ok) fail(code || 'not_joined', 409, { wait: 5, message: CHECK_MSG[code] || 'لم يتم التحقق من تنفيذ المهمة — انضم أولًا ثم اضغط استلام' });
  }
  const day = dayKey();
  const nu = await credit({ _id: u.id, [`${p}.status`]: 'started' }, 'task', t.reward, { ref: t.title },
    { set: { [p]: { status: 'done', verifyAt: st.verifyAt } }, inc: { completed: 1, [`taskDays.${day}`]: 1 } });
  if (!nu) fail('task_done', 409);
  return { profile: await profileOf(nu), reward: t.reward, task: publicTask(t, nu) };
}));

// POST /api/checkin
U.post('/checkin', wrap(async (req) => {
  const u = req.u, c = await CFG();
  if (u.lastCheckin && Date.now() - u.lastCheckin < DAY) fail('checkin_wait', 429);
  const streak = curStreak(u) + 1, r = c.checkinRewards, reward = r[(streak - 1) % r.length];
  const nu = await credit({ _id: u.id, lastCheckin: u.lastCheckin }, 'checkin', reward, {}, { set: { streak, lastCheckin: Date.now() } });
  if (!nu) fail('checkin_wait', 429);
  return { profile: await profileOf(nu), reward, streak };
}));

// POST /api/chest — صندوق المهام اليومي
U.post('/chest', wrap(async (req) => {
  const u = req.u, p = dailyOf(u, await CFG());
  if (p.claimed) fail('task_done', 409);
  if (p.done < p.goal) fail('task_pending', 409);
  const nu = await credit({ _id: u.id, chestDay: { $ne: dayKey() } }, 'gift', p.reward, { ref: 'صندوق المهام' }, { set: { chestDay: dayKey() } });
  if (!nu) fail('task_done', 409);
  return { profile: await profileOf(nu), reward: p.reward };
}));

// GET /api/leaderboard[?limit=5..20] — الترتيب حسب الرصيد الحالي (balance) لحظيًا: يصعد المستخدم عند زيادة رصيده ويهبط عند السحب أو الخصم أو خسارة الألعاب
U.get('/leaderboard', wrap(async (req) => {
  const base = { banned: { $ne: true } }, limit = Math.min(20, Math.max(3, Math.round(Number(req.query.limit)) || 5));
  const [rows, cur] = await Promise.all([
    users.find(base).sort({ balance: -1, joinedAt: 1 }).limit(limit).project({ id: 1, first_name: 1, last_name: 1, balance: 1, photo_url: 1 }).toArray(),
    getUser(req.u.id), // رصيد المستخدم الآن (req.u قد يسبق آخر عملية بلحظات)
  ]);
  const u = cur || req.u, mine = r2(u.balance);
  // الخصوصية: يُعاد للعميل الاسم المختصر + الصورة (رابط https فقط) + المبلغ — دون معرّف أو يوزر أو أي رابط يؤدي لحساب الشخص
  const pic = (x) => (/^https:\/\//i.test(x.photo_url || '') ? x.photo_url : '');
  const mk = (x, i) => { const amount = r2(x.balance); return { name: x.id === u.id ? 'أنت' : `${x.first_name} ${(x.last_name || '')[0] || ''}.`.trim(), photo: pic(x), amount, total: amount, me: x.id === u.id, rank: i + 1 }; };
  const top = rows.map(mk);
  let me = top.find((x) => x.me);
  if (!me) {
    const ahead = await users.countDocuments({ ...base, $or: [{ balance: { $gt: u.balance } }, { balance: u.balance, joinedAt: { $lt: u.joinedAt } }] });
    me = { name: 'أنت', photo: pic(u), amount: mine, total: mine, me: true, rank: ahead + 1 };
  }
  return { top, me };
}));

// GET /api/referrals
U.get('/referrals', wrap(async (req) => {
  const list = await users.find({ invitedBy: req.u.id }).sort({ joinedAt: -1 }).limit(500).toArray();
  const f = list.map((x) => ({ name: x.first_name, joinedAt: x.joinedAt, earned: x.refBonus || 0 }));
  return { friends: f, stats: { count: await users.countDocuments({ invitedBy: req.u.id }), earned: r2(req.u.referralEarnings) } };
}));

// POST /api/referrals/milestone {friends}
U.post('/referrals/milestone', wrap(async (req) => {
  const u = req.u, c = await CFG(), m = c.milestones.find((x) => x.friends === Number(req.body?.friends));
  if (!m) fail('not_found', 404);
  if ((u.milestones || []).includes(m.friends)) fail('task_done', 409);
  if ((await users.countDocuments({ invitedBy: u.id })) < m.friends) fail('task_pending', 409);
  const nu = await credit({ _id: u.id, milestones: { $ne: m.friends } }, 'referral', m.bonus, { ref: `جائزة ${m.friends} أصدقاء` },
    { expr: { milestones: { $concatArrays: [{ $ifNull: ['$milestones', []] }, [m.friends]] } } });
  if (!nu) fail('task_done', 409);
  return { profile: await profileOf(nu), reward: m.bonus };
}));

// POST /api/promo/redeem {code}
U.post('/promo/redeem', limiter('promo', 10, 60000, (r) => r.u.id), wrap(async (req) => {
  const u = req.u, code = String(req.body?.code || '').trim().toUpperCase().slice(0, 40);
  const p = code ? await promos.findOne({ _id: code }) : null;
  if (!code || !p || p.active === false) fail('promo_invalid', 404);
  if ((u.usedPromos || []).includes(code)) fail('promo_used', 409);
  if (p.expiresAt && Date.now() > p.expiresAt) fail('promo_expired', 410);
  if (p.maxUses && p.uses >= p.maxUses) fail('promo_limit', 409);
  // 1) حجز استخدام من الكود (يمنع تجاوز الحد عند الطلبات المتزامنة)
  const claimed = await promos.updateOne(
    { _id: code, $expr: { $or: [{ $not: ['$maxUses'] }, { $lt: [{ $ifNull: ['$uses', 0] }, '$maxUses'] }] } },
    { $inc: { uses: 1 }, $push: { usedBy: { id: u.id, name: u.first_name, at: Date.now() } } },
  );
  if (!claimed.modifiedCount) fail('promo_limit', 409);
  // 2) منح المكافأة مرة واحدة فقط لكل مستخدم
  const nu = await credit({ _id: u.id, usedPromos: { $ne: code } }, 'gift', p.reward, { ref: `كود برومو ${code}` },
    { expr: { usedPromos: { $concatArrays: [{ $ifNull: ['$usedPromos', []] }, [code]] } } });
  if (!nu) { // طلب مكرر متزامن: تراجع عن الحجز
    await promos.updateOne({ _id: code }, { $inc: { uses: -1 }, $pull: { usedBy: { id: u.id } } });
    fail('promo_used', 409);
  }
  return { profile: await profileOf(nu), reward: p.reward };
}));

// POST /api/ads/start — يفتح جلسة مشاهدة إعلان (Monetag show_<zoneId>('pop') / Direct Link / Adsgram)
U.post('/ads/start', limiter('adsstart', 40, 60000, (r) => r.u.id), wrap(async (req) => {
  const u = (await getUser(req.u.id)) || req.u, a = (await CFG()).ads, now = Date.now(), done = (u.adDays || {})[dayKey(now)] || 0;
  if (!a.enabled) fail('ads_disabled', 403);
  if (done >= a.dailyLimit) fail('ads_limit', 409);
  const nextAt = u.lastAd ? u.lastAd + a.cooldown * 1000 : 0;
  if (nextAt && now < nextAt) fail('ads_wait', 429, { wait: Math.ceil((nextAt - now) / 1000) });
  await users.updateOne({ _id: u.id }, { $set: { adStart: now } });
  return {
    zoneId: a.zoneId || MONETAG_ZONE_ID,
    duration: a.duration || ADS_DURATION,
    reward: a.reward,
    directLink: a.directLink || '',
    blockId: a.blockId || '',
    ads: (await profileOf(u)).ads,
  };
}));

// POST /api/ads/claim — يصرف مكافأة الإعلان ذرّيًا بعد مرور مدة الإعلان والتحقق من الحد اليومي والفاصل
U.post('/ads/claim', limiter('adsclaim', 30, 60000, (r) => r.u.id), wrap(async (req) => {
  const u = (await getUser(req.u.id)) || req.u, a = (await CFG()).ads, now = Date.now();
  const day = dayKey(now), ap = `adDays.${day}`;
  if (!a.enabled) fail('ads_disabled', 403);
  if (!u.adStart) fail('ads_pending', 409);
  const minMs = Math.max(0, (Number(a.duration) || ADS_DURATION) * 1000 - 1500);
  if (now - u.adStart < minMs) fail('ads_pending', 409, { wait: Math.ceil((minMs - (now - u.adStart)) / 1000) });
  if (((u.adDays || {})[day] || 0) >= a.dailyLimit) fail('ads_limit', 409);
  const nextAt = u.lastAd ? u.lastAd + a.cooldown * 1000 : 0;
  if (nextAt && now < nextAt) fail('ads_wait', 429, { wait: Math.ceil((nextAt - now) / 1000) });

  const nu = await credit(
    { _id: u.id, banned: { $ne: true }, adStart: u.adStart, [ap]: { $not: { $gte: a.dailyLimit } }, lastAd: { $not: { $gt: now - a.cooldown * 1000 } } },
    'gift', a.reward, { ref: AD_REF },
    { set: { lastAd: now, adStart: 0 }, inc: { [ap]: 1 }, expr: { adsEarned: rnd('$adsEarned', r2(a.reward)) } },
  );
  if (!nu) {
    const cur = (await getUser(u.id)) || {};
    if (((cur.adDays || {})[day] || 0) >= a.dailyLimit) fail('ads_limit', 409);
    if (cur.lastAd && now < cur.lastAd + a.cooldown * 1000) fail('ads_wait', 429, { wait: Math.ceil((cur.lastAd + a.cooldown * 1000 - now) / 1000) });
    fail('ads_pending', 409);
  }
  return { profile: await profileOf(nu), reward: a.reward };
}));

// ═══════════════ مسابقة السفر والعمل في هولندا ═══════════════
// الشروط: مشاهدة 5000 إعلان + دعوة 210 صديق + إكمال 50 مهمة (لا تشمل الإعلانات) منذ انطلاق المنصة.
// النقاط = إعلانات + دعوات + مهام. لوحة الصدارة تضم فقط من اعتُمدت مشاركتهم (verify)، ورتبتي تُحسب دائمًا
// بين المعتمدين (1 + عدد من نقاطهم أكبر من نقاطي) فتظهر لكل مستخدم حتى لو لم يحقق الشروط بعد.
const CONTEST = { ads: 5000, invites: 210, tasks: 50, top: 10, maxBoard: 5000 };
const adsTotalOf = (u) => Object.values(u.adDays || {}).reduce((a, n) => a + (Number(n) || 0), 0); // adDays: عدّاد يومي لكل مستخدم ولا يُحذف

const contestCounts = async (u) => ({ ads: adsTotalOf(u), invites: await users.countDocuments({ invitedBy: u.id }), tasks: u.completed || 0 });
const contestMet = (h) => h.ads >= CONTEST.ads && h.invites >= CONTEST.invites && h.tasks >= CONTEST.tasks;

async function contestOf(u) {
  const mine = await contestCounts(u);
  const rows = await users.find({ 'contest.verifiedAt': { $gt: 0 }, banned: { $ne: true } }).limit(CONTEST.maxBoard)
    .project({ id: 1, first_name: 1, last_name: 1, adDays: 1, completed: 1 }).toArray();
  const ids = rows.map((x) => x.id);
  const inv = ids.length ? await users.aggregate([{ $match: { invitedBy: { $in: ids } } }, { $group: { _id: '$invitedBy', n: { $sum: 1 } } }]).toArray() : [];
  const invMap = new Map(inv.map((x) => [x._id, x.n]));
  // الخصوصية: اسم مختصر فقط، دون معرّف أو يوزر أو صورة
  const list = rows.map((x) => {
    const r = { ads: adsTotalOf(x), invites: invMap.get(x.id) || 0, tasks: x.completed || 0 };
    return { name: `${x.first_name || ''}${x.last_name ? ` ${x.last_name[0]}.` : ''}`.trim() || '—', ...r, points: r.ads + r.invites + r.tasks, isMe: x.id === u.id };
  }).sort((a, b) => b.points - a.points);
  const points = mine.ads + mine.invites + mine.tasks;
  return {
    ...mine, points, need: { ads: CONTEST.ads, invites: CONTEST.invites, tasks: CONTEST.tasks },
    verified: !!u.contest?.verifiedAt,
    rank: 1 + list.filter((x) => !x.isMe && x.points > points).length,
    leaderboard: list.slice(0, CONTEST.top).map(({ name, ads, invites, tasks, isMe }) => ({ name, ads, invites, tasks, isMe })),
  };
}

// GET /api/contest
U.get('/contest', limiter('contest', 30, 60000, (r) => r.u.id), wrap(async (req) => ({ contest: await contestOf((await getUser(req.u.id)) || req.u) })));

// POST /api/contest/verify — التحقق على الخادم فقط (لا يُعتمد على أرقام العميل)
U.post('/contest/verify', limiter('contestv', 10, 60000, (r) => r.u.id), wrap(async (req) => {
  const u = (await getUser(req.u.id)) || req.u;
  if (!contestMet(await contestCounts(u))) fail('contest_not_met', 409);
  await users.updateOne({ _id: u.id, 'contest.verifiedAt': { $exists: false } }, { $set: { 'contest.verifiedAt': Date.now() } });
  return { verified: true, contest: await contestOf(await getUser(u.id)) };
}));

// POST /api/withdraw — خصم ذرّي: التحقق من الرصيد والخصم في تحديث واحد
U.post('/withdraw', limiter('withdraw', 5, 60000, (r) => r.u.id), wrap(async (req) => {
  const u = req.u, c = await CFG(), b = req.body || {};
  const amount = r2(Number(b.amount)), address = String(b.addr ?? b.address ?? '').trim();
  const isBank = b.method === 'bank' || b.type === 'bank';
  let m, label; const rec = {};
  if (isBank) {
    m = c.bank || { min: c.minWithdraw, fee: 0 };
    if (!IBAN_RE.test(address) || !b.bank || !String(b.holder || '').trim()) fail('bad_address');
    label = String(b.bank).slice(0, 80);
    Object.assign(rec, { bank: label, countryName: String(b.countryName || '').slice(0, 60), country: String(b.country || '').slice(0, 4), holder: String(b.holder).trim().slice(0, 80), type: 'bank' });
  } else {
    m = c.methods.find((x) => x.id === b.method);
    if (!m) fail('not_found', 404);
    try { if (!new RegExp(m.pattern).test(address)) fail('bad_address'); } catch (e) { if (e.code) throw e; }
    label = m.name + (String(m.id).startsWith('usdt') ? ` ${m.sub}` : '');
  }
  if (!(amount > 0) || amount < Math.max(m.min || 0, c.minWithdraw)) fail('below_min');
  if (amount > u.balance) fail('insufficient', 402);
  const now = Date.now();
  const w = { id: `w${now}${crypto.randomBytes(2).toString('hex')}`, method: label, amount, fee: m.fee || 0, address, status: 'pending', at: now, ...rec };
  const nu = await mutate(
    { _id: u.id, balance: { $gte: amount }, $or: [{ lastWithdrawAt: { $exists: false } }, { lastWithdrawAt: { $lte: now - 30000 } }] },
    { amount: -amount, tx: { type: 'withdraw', amount: -amount, at: now }, set: { lastWithdrawAt: now }, expr: { withdrawals: { $concatArrays: [[lit(w)], { $ifNull: ['$withdrawals', []] }] } } },
  );
  if (!nu) {
    const cur = await getUser(u.id);
    if (!cur || cur.balance < amount) fail('insufficient', 402);
    fail('rate_limited', 429, { wait: 30 });
  }
  return { profile: await profileOf(nu), withdrawal: w };
}));

/* ═══════════════ لعبة الصاروخ (جولات مشتركة، رصيد حقيقي) ═══════════════
   • كل الحساب على الخادم: نقطة الانهيار تُولَّد بـ crypto عند إنشاء الجولة وتبقى سرّية حتى تنهار.
   • الجولة مخزّنة في MongoDB (crashRounds) فتعمل على Vercel (serverless) وعلى خادم دائم بالسلوك نفسه:
     أي طلب يصل بعد انتهاء الجولة السابقة يُسوّيها ثم ينشئ التالية (إنشاء ذرّي بمفتاح متسلسل _id).
   • الرهان: إدراج مستند فريد (جولة:لاعب:خانة) ثم خصم ذرّي بشرط الرصيد؛ السحب: «حجز» ذرّي للرهان ثم إضافة الربح.
   • المضاعف = e^(0.085 × الثواني منذ الإقلاع) مقرَّبًا للأسفل لرقمين؛ السحب بعد الانهيار أو عند المضاعف ≥ نقطة الانهيار = خسارة.
   • RTP: P(نقطة الانهيار ≥ x) = rtp/(100·x) فيكون العائد المتوقع rtp% عند أي مضاعف سحب (الباقي ميزة معلنة للمنصة). أقصى مضاعف 22×. */
const CRASH_GROW = 0.085, CRASH_SHOW_MS = 3200, CRASH_CAP = 22;
const CRASH_STATUS = ['active', 'cashed', 'lost'];
const crashMsOf = (cp) => Math.round(Math.log(Math.min(CRASH_CAP, Math.max(1, cp))) / CRASH_GROW * 1000);
const crashMult = (r, t) => Math.min(CRASH_CAP, Math.floor(Math.exp(r.grow * Math.max(0, t - r.flightAt) / 1000) * 100) / 100);
function genCrashPoint(rtp) {
  const x = crypto.randomInt(0, 2 ** 32) / 2 ** 32; // [0,1)
  return Math.min(CRASH_CAP, Math.max(1, Math.floor(rtp / (1 - x)) / 100));
}
const crashPhase = (r, t) => (t < r.flightAt ? 'wait' : t < r.endAt && crashMult(r, t) < r.crashPoint ? 'fly' : 'crash');
const maskName = (u) => `${String(u.first_name || u.id).replace(/\s+/g, '').slice(0, 2)}*****`;

/** يصرف ربح رهان (حجز ذرّي ثم إضافة للرصيد). يعيد الربح أو null إن سبقه أحد */
async function crashPay(b, mult) {
  const win = r2(b.amount * mult);
  const claim = await crashBets.findOneAndUpdate({ _id: b._id, status: 'active' }, { $set: { status: 'cashed', mult, win } });
  if (!claim) return null;
  try { await credit({ _id: b.uid }, 'crash_win', win, { ref: `ربح الصاروخ ${mult.toFixed(2)}x` }, { earn: false }); }
  catch (e) { await crashBets.updateOne({ _id: b._id }, { $set: { status: 'active' }, $unset: { mult: '', win: '' } }).catch(() => {}); throw e; }
  return win;
}

/** يسوّي كل رهانات جولة انتهت: السحب التلقائي الذي سبق الانهيار يُصرف، والباقي يخسر */
async function crashSettle(r) {
  if (r.settled) return;
  let ok = true;
  for (const b of await crashBets.find({ round: r._id, status: 'active' }).toArray()) {
    try {
      if (b.autoAt >= 1.01 && b.autoAt < r.crashPoint) await crashPay(b, b.autoAt);
      else await crashBets.updateOne({ _id: b._id, status: 'active' }, { $set: { status: 'lost', mult: 0, win: 0 } });
    } catch (e) { ok = false; console.error('crash settle:', e.message); }
  }
  if (ok) await crashC.updateOne({ _id: r._id }, { $set: { settled: true } });
}

/** يصرف أثناء الطيران أي سحب تلقائي بلغه المضاعف الحالي */
async function crashAutoCash(r, m) {
  for (const b of await crashBets.find({ round: r._id, status: 'active', autoAt: { $gte: 1.01, $lte: m } }).toArray()) {
    try { await crashPay(b, b.autoAt); } catch (e) { console.error('crash auto:', e.message); }
  }
}

/** الجولة الحالية (تُسوّى القديمة وتُنشأ التالية عند الحاجة). create=false عند تعطيل اللعبة */
async function crashCurrent(create = true) {
  const c = (await RAW()).crash, now = Date.now();
  const latest = () => crashC.find().sort({ _id: -1 }).limit(1).next();
  let r = await latest();
  if (r && !r.settled && now >= r.endAt) { await crashSettle(r); r = await latest(); }
  if (create && c.enabled !== false && (!r || (r.settled && now >= r.endAt + CRASH_SHOW_MS))) {
    const waitMs = Math.round(c.waitSec * 1000), cp = genCrashPoint(c.rtp);
    const doc = { _id: r ? r._id + 1 : 1, at: now, waitMs, flightAt: now + waitMs, grow: CRASH_GROW, crashPoint: cp, endAt: now + waitMs + crashMsOf(cp), settled: false };
    try { await crashC.insertOne(doc); r = doc; } catch (e) { if (e.code !== 11000) throw e; r = await latest(); } // طلب آخر أنشأها قبلنا
  }
  return r;
}

const crashSlot = (b) => { const s = Number(b.slot); if (s !== 0 && s !== 1) fail('bad_value'); return s; };
const crashBetId = (r, u, slot) => `${r._id}:${u.id}:${slot}`;

// POST /api/ping — نبضة حضور من التطبيق كل 30 ثانية وهو ظاهر (auth يحدّث lastSeen مع كل طلب)؛ لا تُرجع بيانات
U.post('/ping', limiter('ping', 10, 60000, (req) => req.u.id), wrap(async () => ({ ok: true })));

U.get('/crash/state', limiter('crashstate', 300, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, c = (await RAW()).crash, now = Date.now();
  if (!(u.crashSeen > now - 10000)) await users.updateOne({ _id: u.id }, { $set: { crashSeen: now } }).catch(() => {}); // حضور اللاعب في اللعبة (للوحة الأدمن)
  const r = await crashCurrent(c.enabled !== false);
  if (c.enabled === false || !r) return { enabled: false, now };
  const phase = crashPhase(r, now);
  if (phase === 'fly') await crashAutoCash(r, crashMult(r, now));
  const q = { round: r._id, status: { $in: CRASH_STATUS } };
  const [all, mine, hist, me] = await Promise.all([
    crashBets.find(q).sort({ amount: -1 }).limit(60).toArray(),
    crashBets.find({ ...q, uid: u.id }).toArray(),
    crashC.find({ settled: true }).sort({ _id: -1 }).limit(30).project({ crashPoint: 1 }).toArray(),
    getUser(u.id),
  ]);
  const round = { id: r._id, phase, flightAt: r.flightAt, waitMs: r.waitMs, grow: r.grow, nextAt: r.endAt + CRASH_SHOW_MS };
  if (phase === 'crash') round.crashPoint = r.crashPoint; // لا تُكشف قبل الانهيار أبدًا
  const row = (b) => ({ slot: b.slot, amount: b.amount, status: b.status, mult: b.status === 'cashed' ? b.mult : 0, win: b.status === 'cashed' ? b.win : 0, autoAt: b.autoAt || 0 });
  return {
    enabled: true, now, round, balance: r2(me ? me.balance : u.balance), hist: hist.map((x) => x.crashPoint),
    mine: mine.map(row),
    players: all.map((b) => ({ me: b.uid === u.id, name: b.uid === u.id ? `أنت #${b.slot + 1}` : b.name, bet: b.amount, status: b.status, mult: b.status === 'cashed' ? b.mult : 0, win: b.status === 'cashed' ? b.win : 0 })),
  };
}));

U.post('/crash/bet', limiter('crashbet', 60, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, b = req.body || {}, c = (await RAW()).crash;
  if (c.enabled === false) fail('crash_disabled', 403);
  const slot = crashSlot(b), amount = r2(Number(b.amount));
  if (!(amount > 0)) fail('bad_value');
  if (amount < c.minBet) fail('below_min', 400, { min: c.minBet });
  if (amount > c.maxBet) fail('above_max', 400, { max: c.maxBet });
  let autoAt = Number(b.autoAt) || 0; autoAt = autoAt >= 1.01 ? Math.min(CRASH_CAP, r2(autoAt)) : 0;
  const r = await crashCurrent();
  if (!r || Date.now() >= r.flightAt) fail('round_started', 409); // الرهان قبل الإقلاع فقط
  const id = crashBetId(r, u, slot);
  try { await crashBets.insertOne({ _id: id, round: r._id, uid: u.id, slot, name: maskName(u), amount, autoAt, status: 'hold', at: Date.now() }); }
  catch (e) { if (e.code === 11000) fail('already_bet', 409); throw e; }
  const nu = await credit({ _id: u.id, balance: { $gte: amount } }, 'crash_bet', -amount, { ref: 'رهان الصاروخ' }, { earn: false });
  if (!nu) { await crashBets.deleteOne({ _id: id }); fail('insufficient', 402); }
  if (Date.now() >= r.flightAt) { // بدأت الجولة أثناء المعالجة: يُسترجع الرهان
    await crashBets.deleteOne({ _id: id });
    await credit({ _id: u.id }, 'crash_win', amount, { ref: 'استرجاع رهان الصاروخ' }, { earn: false });
    fail('round_started', 409);
  }
  await crashBets.updateOne({ _id: id }, { $set: { status: 'active' } });
  return { balance: r2(nu.balance), bet: { slot, amount, status: 'active', mult: 0, win: 0, autoAt } };
}));

U.post('/crash/cancel', limiter('crashcancel', 60, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, slot = crashSlot(req.body || {});
  const r = await crashCurrent(false);
  if (!r || Date.now() >= r.flightAt) fail('round_started', 409);
  const d = await crashBets.findOneAndDelete({ _id: crashBetId(r, u, slot), status: 'active' });
  if (!d) fail('not_found', 404);
  const nu = await credit({ _id: u.id }, 'crash_win', d.amount, { ref: 'إلغاء رهان الصاروخ' }, { earn: false });
  return { balance: r2(nu ? nu.balance : u.balance) };
}));

U.post('/crash/cashout', limiter('crashcash', 120, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, slot = crashSlot(req.body || {});
  const r = await crashCurrent(false), now = Date.now();
  if (!r) fail('not_found', 404);
  const bet = await crashBets.findOne({ _id: crashBetId(r, u, slot) });
  if (!bet || bet.status === 'hold') fail('not_found', 404);
  const balance = async () => r2((await getUser(u.id) || u).balance);
  if (bet.status === 'cashed') return { crashed: false, already: true, mult: bet.mult, win: bet.win, balance: await balance() };
  if (now < r.flightAt) fail('round_wait', 409);
  const m = crashMult(r, now);
  if (crashPhase(r, now) === 'crash') { // انهار قبل وصول الطلب
    await crashSettle(r);
    return { crashed: true, crashPoint: r.crashPoint, balance: await balance() };
  }
  const win = await crashPay(bet, m);
  if (win === null) { const cur = await crashBets.findOne({ _id: bet._id }); return { crashed: false, already: true, mult: cur ? cur.mult : m, win: cur ? cur.win : 0, balance: await balance() }; }
  return { crashed: false, mult: m, win, balance: await balance() };
}));

/* ═══════════════ لعبة الكنز (بالرصيد الحقيقي) ═══════════════
   نفس مبدأ الكراش: الخادم هو الحَكَم الوحيد؛ موضع القنبلة يُختار عند بدء اللعبة بـ crypto.randomInt ويبقى سريًا حتى تنتهي الجولة،
   لا يتأثر بالرصيد أو بسجل اللاعب. العائد النظري = rtp% (معلن): المضاعف بعد k خريطة آمنة = rtp/100 × 9/(9−k).
   الرهان يُخصم ذريًا عند البدء، والربح يُضاف ذريًا عند السحب (حجز الحالة أولًا ثم الإضافة، مع تراجع عند الفشل). لعبة جارية واحدة لكل مستخدم. */
const T_CELLS = 9;
const floor2 = (x) => Math.floor(x * 100 + 1e-9) / 100;
const treasureMult = (rtp, k) => (k <= 0 ? 1 : floor2((rtp / 100) * T_CELLS / (T_CELLS - k)));
const treasureMults = (rtp) => Array.from({ length: T_CELLS }, (_, k) => treasureMult(rtp, k)); // k = 0..8
const treasurePub = (g) => {
  const k = g.picked.length;
  return { bet: g.bet, picked: g.picked, safe: k, mult: treasureMult(g.rtp, k), next: k < T_CELLS - 1 ? treasureMult(g.rtp, k + 1) : 0 };
};
const balanceOf = async (id) => { const x = await getUser(id); return r2(x ? x.balance : 0); };

/** يصرف ربح لعبة جارية (حجز ذرّي ثم إضافة للرصيد). يعيد {win,mult,picked,bomb} أو null إن سبقه أحد */
async function treasurePay(g) {
  const claim = await treasureC.findOneAndUpdate({ _id: g._id, status: 'active', 'picked.0': { $exists: true } }, { $set: { status: 'cashed', doneAt: new Date() }, $unset: { act: '' } });
  if (!claim) return null;
  const k = claim.picked.length, mult = treasureMult(claim.rtp, k), win = floor2(claim.bet * mult);
  await treasureC.updateOne({ _id: claim._id }, { $set: { mult, win } });
  try { await credit({ _id: claim.uid }, 'treasure_win', win, { ref: `ربح الكنز ${mult.toFixed(2)}x` }, { earn: false }); }
  catch (e) { await treasureC.updateOne({ _id: claim._id }, { $set: { status: 'active', act: 1 }, $unset: { mult: '', win: '', doneAt: '' } }).catch(() => {}); throw e; }
  return { win, mult, picked: claim.picked, bomb: claim.bomb };
}

U.get('/treasure/state', limiter('tstate', 120, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, c = (await RAW()).treasure;
  const [g, hist, me] = await Promise.all([
    treasureC.findOne({ uid: u.id, status: 'active' }),
    treasureC.find({ uid: u.id, status: { $in: ['cashed', 'lost'] } }).sort({ at: -1 }).limit(12).project({ status: 1 }).toArray(),
    getUser(u.id),
  ]);
  return {
    enabled: c.enabled !== false, rules: { minBet: c.minBet, maxBet: c.maxBet, rtp: g ? g.rtp : c.rtp }, mults: treasureMults(g ? g.rtp : c.rtp),
    balance: r2(me ? me.balance : u.balance), game: g ? treasurePub(g) : null, hist: hist.map((x) => x.status === 'cashed'),
  };
}));

U.post('/treasure/start', limiter('tstart', 60, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, c = (await RAW()).treasure, amount = r2(Number(req.body?.amount));
  if (c.enabled === false) fail('treasure_disabled', 403);
  if (!(amount > 0)) fail('bad_value');
  if (amount < c.minBet) fail('below_min', 400, { min: c.minBet });
  if (amount > c.maxBet) fail('above_max', 400, { max: c.maxBet });
  const id = `${u.id}:${Date.now()}:${crypto.randomBytes(4).toString('hex')}`;
  const doc = { _id: id, uid: u.id, bet: amount, rtp: c.rtp, bomb: crypto.randomInt(0, T_CELLS), picked: [], status: 'hold', act: 1, at: Date.now() };
  for (let i = 0; i < 2; i++) {
    try { await treasureC.insertOne(doc); break; }
    catch (e) {
      if (e.code !== 11000) throw e;
      const ex = await treasureC.findOne({ uid: u.id, act: 1 });
      if (ex && ex.status === 'hold' && Date.now() - ex.at > 60000 && !i) { await treasureC.deleteOne({ _id: ex._id, status: 'hold' }); continue; } // بقايا قديمة لم يُخصم لها رهان
      fail('game_active', 409);
    }
  }
  const nu = await credit({ _id: u.id, balance: { $gte: amount } }, 'treasure_bet', -amount, { ref: 'رهان الكنز' }, { earn: false });
  if (!nu) { await treasureC.deleteOne({ _id: id }); fail('insufficient', 402); }
  await treasureC.updateOne({ _id: id }, { $set: { status: 'active' } });
  return { balance: r2(nu.balance), mults: treasureMults(c.rtp), game: treasurePub(doc) };
}));

U.post('/treasure/pick', limiter('tpick', 240, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, idx = Number(req.body?.index);
  if (!Number.isInteger(idx) || idx < 0 || idx >= T_CELLS) fail('bad_value');
  const g = await treasureC.findOne({ uid: u.id, status: 'active' });
  if (!g) fail('no_game', 404);
  if (g.picked.includes(idx)) fail('bad_value');
  if (idx === g.bomb) { // القنبلة: خسارة الرهان (الذي خُصم عند البدء)
    const done = await treasureC.findOneAndUpdate({ _id: g._id, status: 'active' }, { $set: { status: 'lost', doneAt: new Date() }, $unset: { act: '' } });
    if (!done) fail('conflict', 409);
    return { lost: true, bomb: g.bomb, picked: g.picked, balance: await balanceOf(u.id) };
  }
  const upd = await treasureC.findOneAndUpdate(
    { _id: g._id, status: 'active', picked: { $ne: idx }, [`picked.${T_CELLS - 2}`]: { $exists: false } },
    { $push: { picked: idx } }, { returnDocument: 'after' });
  if (!upd) fail('conflict', 409);
  if (upd.picked.length >= T_CELLS - 1) { // فتح كل الخرائط الآمنة: سحب تلقائي بأعلى مضاعف
    const r = await treasurePay(upd);
    if (r) return { cashed: true, auto: true, win: r.win, mult: r.mult, picked: r.picked, bomb: r.bomb, balance: await balanceOf(u.id) };
  }
  return { lost: false, game: treasurePub(upd) };
}));

U.post('/treasure/cashout', limiter('tcash', 120, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u;
  const g = await treasureC.findOne({ uid: u.id, status: 'active' });
  if (!g) fail('no_game', 404);
  if (!g.picked.length) fail('no_pick', 409);
  const r = await treasurePay(g);
  if (!r) fail('conflict', 409);
  return { cashed: true, win: r.win, mult: r.mult, picked: r.picked, bomb: r.bomb, balance: await balanceOf(u.id) };
}));

/* ═══════════════ الدعم الفني (محادثة واحدة لكل مستخدم) ═══════════════
   المجموعة support: _id = معرّف المستخدم · msgs[{id,from:'user'|'admin'|'bot',text,at}] (آخر 300 رسالة)
   unreadAdmin = رسائل المستخدم التي لم يقرأها الأدمن · unreadUser = ردود الأدمن التي لم يقرأها المستخدم
   autoAt = آخر رد آلي · adminAt = آخر رد للأدمن (لا يُرسل رد آلي مكرَّر خلال 6 ساعات، ولا بعد رد الأدمن بـ 30 دقيقة) */
const SUP_MAX = 300, SUP_TXT = 1000;
const SUP_WELCOME = 'أهلًا بك في مركز الدعم 👋\n\nيسعدنا خدمتك دائمًا. اكتب استفسارك أو مشكلتك هنا بالتفصيل — سواء كانت بخصوص السحب أو المهام أو الرصيد أو أي موضوع آخر — وسيصلك الرد داخل هذه الصفحة مباشرة.\n\n💡 لنساعدك أسرع: اذكر تفاصيل مشكلتك بوضوح (المبلغ، اسم المهمة، وقت حدوثها).';
const SUP_AUTO = '✅ تم استلام رسالتك بنجاح.\n\nسيرد عليك السيد قريبًا. سيصلك الرد هنا في هذه الصفحة، فلا داعي لإعادة إرسال الرسالة. شكرًا لصبرك وثقتك 🤍';
const supClean = (v) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, SUP_TXT);
const supMsg = (from, text) => ({ id: crypto.randomBytes(6).toString('hex'), from, text, at: Date.now() });
const supPush = (m) => ({ $each: [m], $slice: -SUP_MAX });
const supPub = (d, n = 100) => (d.msgs || []).slice(-n).map(({ id, from, text, at }) => ({ id, from, text, at }));

/** ينشئ محادثة المستخدم برسالة الترحيب عند أول فتح (lastAt=0 تعني: لم يكتب شيئًا بعد، فلا تظهر في لوحة الأدمن) */
async function supEnsure(u) {
  const d = await supportC.findOne({ _id: u.id });
  if (d) return d;
  try { await supportC.insertOne({ _id: u.id, uid: u.id, name: fullName(u), username: u.username || '', msgs: [supMsg('bot', SUP_WELCOME)], lastAt: 0, lastFrom: '', lastText: '', unreadAdmin: 0, unreadUser: 0, autoAt: 0, adminAt: 0 }); }
  catch (e) { if (e.code !== 11000) throw e; }
  return supportC.findOne({ _id: u.id });
}

// GET /api/support/state[?peek=1] — peek: عدد الردود غير المقروءة فقط (للشارة)؛ بدونها: الرسائل (وتُعتبر مقروءة)
U.get('/support/state', limiter('supstate', 120, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u;
  if (req.query.peek) { const d = await supportC.findOne({ _id: u.id }, { projection: { unreadUser: 1 } }); return { unread: (d && d.unreadUser) || 0 }; }
  const d = await supEnsure(u);
  if (d.unreadUser) await supportC.updateOne({ _id: u.id }, { $set: { unreadUser: 0 } });
  return { messages: supPub(d) };
}));

// POST /api/support/send {text} — يضيف رسالة المستخدم + رد آلي «سيرد عليك السيد قريبًا» + إشعار تيليجرام للأدمن (إن ضُبط ADMIN_TG_ID)
U.post('/support/send', limiter('supsend', 20, 60000, (req) => req.u.id), wrap(async (req) => {
  const u = req.u, text = supClean(req.body?.text);
  if (!text) fail('bad_value');
  await supEnsure(u);
  const now = Date.now();
  const before = await supportC.findOneAndUpdate({ _id: u.id }, {
    $push: { msgs: supPush(supMsg('user', text)) },
    $set: { lastAt: now, lastFrom: 'user', lastText: text.slice(0, 120), name: fullName(u), username: u.username || '' },
    $inc: { unreadAdmin: 1 },
  }, { returnDocument: 'before' });
  // رد آلي ذرّي: ينجح مرة واحدة فقط حتى لو وصلت رسالتان معًا
  await supportC.updateOne(
    { _id: u.id, autoAt: { $not: { $gt: now - 6 * 3600000 } }, adminAt: { $not: { $gt: now - 30 * 60000 } } },
    { $push: { msgs: supPush(supMsg('bot', SUP_AUTO)) }, $set: { autoAt: Date.now() } },
  );
  if (BOT_TOKEN && ADMIN_TG_ID && !(before && before.unreadAdmin > 0)) { // إشعار واحد لكل دفعة رسائل غير مقروءة
    await tgCall('sendMessage', { chat_id: ADMIN_TG_ID, text: `📩 رسالة دعم جديدة\n👤 ${fullName(u)}${u.username ? ` (@${u.username})` : ''}\n🆔 ${u.id}\n\n${text.slice(0, 500)}\n\nللرد: لوحة الإدارة ← الدعم` }).catch(() => {});
  }
  return { messages: supPub(await supportC.findOne({ _id: u.id })) };
}));


/* ═══════════════ أنظمة السوبر آب الـ 16 (/api/superapp/*) ═══════════════
   • كل الأسعار والمكافآت والاحتمالات مرجعها الخادم فقط (لا يُعتمد على أي مبلغ أو نتيجة من العميل).
   • كل عملية مالية ذرّية مع حماية منع التكرار (superappIdem بتقادم 24 ساعة) وحدود معدّل لكل مستخدم.
   • أخطاء المنطق (منتج/خزنة غير موجودة...) تعيد 400/409 (وليس 404) حتى لا يرجع العميل للوضع التجريبي المحلي.
   • كل مسار يعيد { ok: true, balance, state, ... } بنفس بنية الواجهة تمامًا. */

const SA_STORE_CATALOG = [
  { id: 'tg_stars_50', cat: 'telegram', name: '50 نجمة تيليجرام', price: 1.2 },
  { id: 'tg_stars_250', cat: 'telegram', name: '250 نجمة تيليجرام', price: 5.5 },
  { id: 'tg_prem_1m', cat: 'telegram', name: 'تيليجرام بريميوم (شهر)', price: 4.5 },
  { id: 'tg_prem_3m', cat: 'telegram', name: 'تيليجرام بريميوم (3 أشهر)', price: 12.5 },
  { id: 'ff_100', cat: 'games', name: 'Free Fire · 110 جوهرة', price: 1.5 },
  { id: 'ff_520', cat: 'games', name: 'Free Fire · 530 جوهرة', price: 5.8 },
  { id: 'pubg_60', cat: 'games', name: 'PUBG Mobile · 60 UC', price: 1.2 },
  { id: 'pubg_325', cat: 'games', name: 'PUBG Mobile · 325 UC', price: 5.2 },
  { id: 'gplay_5', cat: 'cards', name: 'بطاقة Google Play $5', price: 5.2 },
  { id: 'gplay_10', cat: 'cards', name: 'بطاقة Google Play $10', price: 10.2 },
  { id: 'mobile_topup', cat: 'telecom', name: 'شحن رصيد الهاتف ($3)', price: 3.1 },
  { id: 'netflix_1m', cat: 'cards', name: 'قسيمة Netflix شهرية', price: 7.9 },
];
const SA_STORE_MAP = Object.fromEntries(SA_STORE_CATALOG.map((x) => [x.id, x]));

const SA_VAULT_PLANS = [
  { id: 'v7', days: 7, rate: 0.06, label: 'خزنة 7 أيام', min: 2 },
  { id: 'v15', days: 15, rate: 0.14, label: 'خزنة 15 يوماً', min: 5 },
  { id: 'v30', days: 30, rate: 0.30, label: 'خزنة 30 يوماً', min: 10 },
];
const SA_VAULT_MAP = Object.fromEntries(SA_VAULT_PLANS.map((x) => [x.id, x]));
const SA_MAX_VAULT = 10000;

const SA_BOOSTERS = [
  { id: 'vip_pass_30', name: 'بطاقة VIP الشهرية', price: 4.9, durationDays: 30 },
  { id: 'miner_upgrade', name: 'ترقية المُعدّن التلقائي', price: 2.5, durationDays: 0 },
  { id: 'task_x2_24h', name: 'مضاعف المهام ×2 (24س)', price: 1.2, durationDays: 1 },
  { id: 'streak_shield', name: 'درع حماية السلسلة', price: 0.9, durationDays: 14 },
];
const SA_BOOSTER_MAP = Object.fromEntries(SA_BOOSTERS.map((x) => [x.id, x]));

const SA_DEFAULT_SQUADS = [
  { _id: 'sq_obsidian', id: 'sq_obsidian', name: 'نخبة أوبسيديان', tag: 'OBS', league: 'obsidian', members: 142, score: 48250, pool: 250, color: '#f5b942', channel: 'https://t.me/MoneySlayerVIP' },
  { _id: 'sq_atlas', id: 'sq_atlas', name: 'فرسان الأطلس', tag: 'ATL', league: 'diamond', members: 118, score: 39400, pool: 150, color: '#2fe0a0', channel: 'https://t.me/AtlasEarners' },
  { _id: 'sq_nile', id: 'sq_nile', name: 'صقور النيل', tag: 'NIL', league: 'diamond', members: 96, score: 31800, pool: 150, color: '#4da3ff', channel: 'https://t.me/NileSlayers' },
  { _id: 'sq_gulf', id: 'sq_gulf', name: 'رواد الخليج', tag: 'GLF', league: 'gold', members: 84, score: 24900, pool: 80, color: '#b975ff', channel: 'https://t.me/GulfProfitHub' },
  { _id: 'sq_cedar', id: 'sq_cedar', name: 'أبطال الشام', tag: 'SHM', league: 'silver', members: 63, score: 16200, pool: 40, color: '#ff5d82', channel: 'https://t.me/ShamSquad' },
];

const SA_SEASON_LEVELS = Array.from({ length: 30 }, (_, idx) => {
  const lv = idx + 1;
  return {
    level: lv,
    xpNeeded: lv * 100,
    freeCash: lv % 5 === 0 ? floor2(lv * 0.08) : 0,
    vipCash: lv % 5 === 0 ? floor2(lv * 0.28) : 0,
  };
});
const SA_SEASON_MAP = Object.fromEntries(SA_SEASON_LEVELS.map((x) => [x.level, x]));
const SA_VIP_SEASON_COST = 4.99;

// أوزان صناديق الحظ المتوازنة اقتصاديًا (~88%–90% RTP، مثل الكراش والكنز)
const SA_LOOT_BOXES = [
  {
    id: 'bronze_box', name: 'صندوق البرونز', cost: 0.5,
    rewards: [
      { label: '+$0.32 رصيد فوري', rarity: 'common', weight: 54, cash: 0.32, xp: 20 },
      { label: '+$0.60 رصيد فوري', rarity: 'rare', weight: 28, cash: 0.60, xp: 40 },
      { label: '+150 XP VIP', rarity: 'rare', weight: 11, cash: 0, xp: 150 },
      { label: '+$1.50 جائزة أسطورية!', rarity: 'legendary', weight: 7, cash: 1.50, xp: 100 },
    ],
  },
  {
    id: 'gold_box', name: 'الصندوق الذهبي', cost: 2.0,
    rewards: [
      { label: '+$1.15 رصيد فوري', rarity: 'common', weight: 64, cash: 1.15, xp: 50 },
      { label: '+$2.20 رصيد فوري', rarity: 'rare', weight: 24, cash: 2.20, xp: 90 },
      { label: '+$3.50 جائزة ملحمية', rarity: 'epic', weight: 9, cash: 3.50, xp: 140 },
      { label: '+$7.00 الجائزة الذهبية!', rarity: 'legendary', weight: 3, cash: 7.00, xp: 250 },
    ],
  },
  {
    id: 'obsidian_box', name: 'صندوق أوبسيديان', cost: 5.0,
    rewards: [
      { label: '+$2.90 رصيد فوري', rarity: 'common', weight: 65, cash: 2.90, xp: 120 },
      { label: '+$5.50 رصيد فوري', rarity: 'rare', weight: 23, cash: 5.50, xp: 200 },
      { label: '+$9.00 جائزة ملحمية', rarity: 'epic', weight: 9, cash: 9.00, xp: 350 },
      { label: '+$18.00 الجائزة الكبرى!', rarity: 'legendary', weight: 3, cash: 18.00, xp: 600 },
    ],
  },
];
const SA_BOX_MAP = Object.fromEntries(SA_LOOT_BOXES.map((x) => [x.id, x]));

// التوقعات الحية (احتمال ربح خادمي ~88%–90% RTP عبر crypto.randomInt)
const SA_PREDICTIONS = [
  { id: 'pred_btc', cat: 'crypto', title: 'سعر Bitcoin خلال الساعة القادمة', basePrice: 96420, mult: 1.88, winBps: 4700 },
  { id: 'pred_ton', cat: 'crypto', title: 'سعر Toncoin خلال الساعة القادمة', basePrice: 5.84, mult: 1.92, winBps: 4600 },
  { id: 'pred_match', cat: 'sports', title: 'قمة الليلة: فوز ريال مدريد أم برشلونة؟', basePrice: null, mult: 2.05, winBps: 4350 },
];
const SA_PRED_MAP = Object.fromEntries(SA_PREDICTIONS.map((x) => [x.id, x]));

const SA_FLASH_DROPS = [
  { _id: 'fd_1', id: 'fd_1', seatsTotal: 50, seatsLeft: 18 },
  { _id: 'fd_2', id: 'fd_2', seatsTotal: 40, seatsLeft: 11 },
  { _id: 'fd_3', id: 'fd_3', seatsTotal: 30, seatsLeft: 9 },
];
const SA_DROP_IDS = new Set(SA_FLASH_DROPS.map((d) => d.id));

const SA_BOSS_STEPS = [
  { id: 'br1', cash: 0.05 },
  { id: 'br2', cash: 0.08 },
  { id: 'br3', cash: 0.10 },
  { id: 'br4', cash: 0.12 },
  { id: 'br5', cash: 0.50, finalChest: true },
];
const SA_BOSS_MAP = Object.fromEntries(SA_BOSS_STEPS.map((x) => [x.id, x]));

const SA_JACKPOT_DAILY_CAP = 100;
const SA_PVP_MIN = 0.25, SA_PVP_MAX = 50, SA_PVP_DAILY_CAP = 40;
const SA_PRED_MIN = 0.25, SA_PRED_MAX = 100;
const SA_AUCTION_MIN_INC = 0.5;
const SA_IDEM_RE = /^[A-Za-z0-9_-]{8,128}$/;

/* ── أدوات التحقق الأمني للسوبر آب (SSRF + XSS + TRC20/RIB/IBAN + المتجر) ── */
function saStripCtrl(v, max = 120) {
  return String(v ?? '').replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, max);
}

function saIsSafeHttpsUrl(raw) {
  if (typeof raw !== 'string') return false;
  const s = raw.trim();
  if (!s || s.length > 300 || /[\s\u0000-\u001F<>"]/.test(s)) return false;
  let u;
  try { u = new URL(s); } catch { return false; }
  if (u.protocol !== 'https:' || !u.hostname || !u.hostname.includes('.')) return false;
  if (u.username || u.password) return false;
  if (u.port && u.port !== '443') return false;
  const h = u.hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h.startsWith('[')) return false;
  if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
  return true;
}

function saIsValidAutoPayoutDest(raw) {
  const s = String(raw ?? '').replace(/\s+/g, '');
  if (!s) return false;
  return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(s)
    || /^\d{24}$/.test(s)
    || /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/i.test(s);
}

function saValidateStoreTarget(cat, raw) {
  const s = saStripCtrl(raw, 120);
  if (!s) return { ok: false, code: 'bad_value' };
  if (cat === 'telegram' && !/^@?[A-Za-z0-9_]{5,32}$/.test(s)) return { ok: false, code: 'bad_value' };
  if (cat === 'games' && !/^\d{5,16}$/.test(s)) return { ok: false, code: 'bad_value' };
  if (cat === 'telecom') {
    const digits = s.replace(/[\s\-()+]/g, '');
    if (!/^\d{8,15}$/.test(digits)) return { ok: false, code: 'bad_value' };
  }
  if (cat === 'cards' && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || s.length > 120)) return { ok: false, code: 'bad_value' };
  return { ok: true, value: s };
}

function saRollWeighted(rewards) {
  const totalW = rewards.reduce((a, r) => a + r.weight, 0);
  let roll = crypto.randomInt(0, totalW);
  for (const r of rewards) {
    roll -= r.weight;
    if (roll < 0) return r;
  }
  return rewards[0];
}

/** تهيئة مجموعات السوبر آب المشتركة مرة واحدة (آمن مع Serverless) */
async function seedSuperApp() {
  const now = Date.now();
  await Promise.all([
    ...SA_DEFAULT_SQUADS.map((sq) => superSquads.updateOne({ _id: sq._id }, { $setOnInsert: { ...sq, createdAt: now } }, { upsert: true })),
    superJackpot.updateOne({ _id: 'global' }, { $setOnInsert: { currentTasks: 38420, targetTasks: 50000, prizePoolUsd: 1000, updatedAt: now } }, { upsert: true }),
    superAuction.updateOne({ _id: 'daily' }, {
      $setOnInsert: {
        item: 'اشتراك Telegram Premium (سنة كاملة) + $10 رصيد',
        currentBid: 18.5, topBidderId: 0, topBidderName: 'طارق VIP', bidsCount: 24, status: 'active',
        endsAt: now + 24 * 3600 * 1000,
        bidHistory: [
          { uid: 0, who: 'طارق VIP', amount: 18.5, at: now - 4 * 60000 },
          { uid: 0, who: 'سارة برو', amount: 17.5, at: now - 13 * 60000 },
        ],
      },
    }, { upsert: true }),
    ...SA_FLASH_DROPS.map((d) => superDrops.updateOne({ _id: d._id }, { $setOnInsert: { ...d, endsAt: now + 24 * 3600 * 1000 } }, { upsert: true })),
  ]);
}

/** تهيئة حقل superApp على مستند المستخدم إن لم يكن موجودًا (ذرّيًا) */
async function ensureUserSuper(uid) {
  const now = Date.now();
  const def = {
    mySquadId: null,
    miner: { level: 1, startedAt: now, ratePerHour: 0.035, capacityHours: 8, totalClaimed: 0 },
    activeBoosters: {},
    passivePool: 0,
    passiveClaimedTotal: 0,
    passiveFeed: [],
    pvpHistory: [],
    pvpStats: { wins: 0, losses: 0, streak: 0, netProfit: 0 },
    lastPvpAt: 0,
    pvpDays: {},
    seasonPass: { xp: 0, vipUnlocked: false, claimedFree: [], claimedVip: [] },
    lootHistory: [],
    cashback: { availableUsd: 0, ratePct: 10, totalClaimed: 0 },
    trustAuto: { score: 94, verified: true, autoPayoutEnabled: false, thresholdUsd: 10, destination: '' },
    jackpotContribution: 0,
    jackpotLastAt: 0,
    jackpotDays: {},
    claimedDrops: [],
    bossStepsDone: [],
  };
  await users.updateOne({ _id: uid, superApp: { $exists: false } }, { $set: { superApp: def } });
  return getUser(uid);
}

/** تجميع كائن SuperState (S) الكامل للمسارات 1–10 */
async function buildSuperState(uid) {
  const [u, orders, vaults, squads] = await Promise.all([
    ensureUserSuper(uid),
    superOrders.find({ uid }).sort({ at: -1 }).limit(30).toArray(),
    superVaults.find({ uid, status: { $ne: 'hold' } }).sort({ startedAt: -1 }).limit(30).toArray(),
    superSquads.find({}).sort({ score: -1 }).limit(30).toArray(),
  ]);
  const sa = u.superApp || {};
  return {
    orders: orders.map(({ _id, uid: _u, ...o }) => ({ id: _id, ...o })),
    vaults: vaults.map(({ _id, uid: _u, ...v }) => ({ id: _id, ...v })),
    mySquadId: sa.mySquadId || null,
    squads: squads.map(({ _id, ...s }) => ({ id: _id, ...s })),
    miner: sa.miner || { level: 1, startedAt: Date.now(), ratePerHour: 0.035, capacityHours: 8, totalClaimed: 0 },
    activeBoosters: sa.activeBoosters || {},
    passivePool: floor2(sa.passivePool || 0),
    passiveClaimedTotal: floor2(sa.passiveClaimedTotal || 0),
    passiveFeed: Array.isArray(sa.passiveFeed) ? sa.passiveFeed.slice(0, 20) : [],
    pvpHistory: Array.isArray(sa.pvpHistory) ? sa.pvpHistory.slice(0, 20) : [],
    pvpStats: sa.pvpStats || { wins: 0, losses: 0, streak: 0, netProfit: 0 },
  };
}

/** تجميع كائن Extra10State (E) الكامل للمسارات 11–23 */
async function buildExtra10State(uid) {
  const [u, campaigns, preds, auc, jp, drops] = await Promise.all([
    ensureUserSuper(uid),
    superCampaigns.find({ uid, status: { $ne: 'hold' } }).sort({ at: -1 }).limit(15).toArray(),
    superPreds.find({ uid, status: { $ne: 'hold' } }).sort({ at: -1 }).limit(15).toArray(),
    superAuction.findOne({ _id: 'daily' }),
    superJackpot.findOne({ _id: 'global' }),
    superDrops.find({}).toArray(),
  ]);
  const sa = u.superApp || {};
  const now = Date.now();
  const a = auc || { item: 'المزاد اليومي', currentBid: 18.5, topBidderId: 0, topBidderName: 'طارق VIP', bidsCount: 24, endsAt: now + 3600000, bidHistory: [] };
  const j = jp || { currentTasks: 38420, targetTasks: 50000, prizePoolUsd: 1000 };
  const dropsEndsAt = drops.length ? Math.max(...drops.map((d) => d.endsAt || 0)) : now + 2 * 3600 * 1000;
  return {
    sponsorCampaigns: campaigns.map(({ _id, uid: _u, ...c }) => ({ id: _id, ...c })),
    seasonPass: sa.seasonPass || { xp: 0, vipUnlocked: false, claimedFree: [], claimedVip: [] },
    lootHistory: Array.isArray(sa.lootHistory) ? sa.lootHistory.slice(0, 12) : [],
    predictions: preds.map(({ _id, uid: _u, ...p }) => ({ id: _id, ...p })),
    auction: {
      item: a.item,
      currentBid: floor2(a.currentBid || 0),
      topBidder: a.topBidderId === uid ? 'أنت (الأعلى الآن)' : (a.topBidderName || '—'),
      bidsCount: a.bidsCount || 0,
      myLastBid: a.topBidderId === uid ? floor2(a.currentBid || 0) : 0,
      endsAt: a.endsAt || now + 3600000,
      bidHistory: (a.bidHistory || []).slice(0, 8).map(({ who, amount, at }) => ({ who, amount, at })),
    },
    jackpot: {
      currentTasks: j.currentTasks || 0,
      targetTasks: j.targetTasks || 50000,
      prizePoolUsd: j.prizePoolUsd || 1000,
      myContribution: sa.jackpotContribution || 0,
      joined: (sa.jackpotContribution || 0) > 0,
      lastBoostAt: sa.jackpotLastAt || 0,
    },
    cashback: sa.cashback || { availableUsd: 0, ratePct: 10, totalClaimed: 0 },
    trustAuto: sa.trustAuto || { score: 94, verified: true, autoPayoutEnabled: false, thresholdUsd: 10, destination: '' },
    dropsEndsAt,
    claimedDrops: Array.isArray(sa.claimedDrops) ? sa.claimedDrops : [],
    bossStepsDone: Array.isArray(sa.bossStepsDone) ? sa.bossStepsDone : [],
  };
}

/** استرجاع تلقائي لأي ردّ مزاد معلّق (توافق كامل مع Serverless عند انقطاع الطلب) */
async function flushPendingAuctionRefunds() {
  const pending = await superRefunds.find({ status: 'pending' }).limit(5).toArray();
  for (const ref of pending) {
    const lock = await superRefunds.updateOne({ _id: ref._id, status: 'pending' }, { $set: { status: 'paying', payingAt: Date.now() } });
    if (!lock.modifiedCount) continue;
    try {
      await credit({ _id: ref.uid }, 'auction_refund', ref.amount, { ref: 'استرجاع مزايدة تم تجاوزها' }, { earn: false });
      await superRefunds.updateOne({ _id: ref._id }, { $set: { status: 'done', doneAt: Date.now() } });
    } catch {
      await superRefunds.updateOne({ _id: ref._id, status: 'paying' }, { $set: { status: 'pending' } }).catch(() => {});
    }
  }
}

/** غلاف منع التكرار (Idempotency) الذرّي عبر MongoDB (superappIdem مع TTL 24 ساعة) */
async function withIdem(req, handler) {
  const rawId = req.body?.requestId || req.headers['idempotency-key'] || '';
  const reqId = String(rawId).trim();
  if (!reqId) return handler();
  if (!SA_IDEM_RE.test(reqId)) fail('bad_request', 400);
  const uid = req.u.id, key = `${uid}:${req.path}:${reqId}`, now = Date.now();
  const payloadCopy = { ...(req.body || {}) }; delete payloadCopy.requestId;
  const reqHash = crypto.createHash('sha256').update(JSON.stringify(payloadCopy)).digest('hex');

  try {
    await superIdem.insertOne({ _id: key, uid, path: req.path, reqHash, status: 'processing', at: now, createdAt: new Date(now) });
  } catch (e) {
    if (e.code !== 11000) throw e;
    const ex = await superIdem.findOne({ _id: key });
    if (!ex) fail('conflict', 409);
    if (ex.reqHash !== reqHash) fail('idempotency_mismatch', 409);
    if (ex.status === 'done') return ex.response;
    if (ex.status === 'failed') fail(ex.errCode || 'conflict', ex.errStatus || 409);
    const take = await superIdem.updateOne({ _id: key, status: 'processing', at: { $lt: now - 60000 } }, { $set: { at: now } });
    if (!take.modifiedCount) fail('request_in_progress', 409);
  }

  try {
    const response = await handler();
    await superIdem.updateOne({ _id: key }, { $set: { status: 'done', response, doneAt: Date.now() } });
    return response;
  } catch (e) {
    if (e instanceof AppError) {
      await superIdem.updateOne({ _id: key }, { $set: { status: 'failed', errCode: e.code, errStatus: e.status } }).catch(() => {});
    } else {
      await superIdem.deleteOne({ _id: key, status: 'processing' }).catch(() => {});
    }
    throw e;
  }
}

// 0) GET /api/superapp/state — مزامنة شاملة للواجهات عند التحميل
U.get('/superapp/state', limiter('sastate', 60, 60000, (r) => r.u.id), wrap(async (req) => {
  await flushPendingAuctionRefunds().catch(() => {});
  const [state, extra10, bal] = await Promise.all([
    buildSuperState(req.u.id),
    buildExtra10State(req.u.id),
    balanceOf(req.u.id),
  ]);
  return { ok: true, balance: bal, state, extra10 };
}));

// 1) POST /api/superapp/store/redeem — المتجر الرقمي (أسعار الخادم فقط + خصم ذرّي)
U.post('/superapp/store/redeem', limiter('sastore', 10, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {};
  const item = SA_STORE_MAP[String(b.itemId || '')];
  if (!item) fail('bad_value', 400);
  const check = saValidateStoreTarget(item.cat, b.target);
  if (!check.ok) fail('bad_value', 400);
  const carrier = b.carrier ? saStripCtrl(b.carrier, 40) : '';
  const targetDisplay = carrier ? `${carrier} · ${check.value}` : check.value;
  const now = Date.now(), orderId = `MS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const orderDoc = { _id: orderId, uid, itemId: item.id, name: item.name, price: item.price, target: targetDisplay, carrier, status: 'hold', code: null, at: now };

  await superOrders.insertOne(orderDoc);
  let nu;
  try {
    nu = await credit({ _id: uid, banned: { $ne: true }, balance: { $gte: item.price } }, 'store_redeem', -item.price, { ref: item.name }, { earn: false });
  } catch (e) {
    await superOrders.deleteOne({ _id: orderId, status: 'hold' }).catch(() => {});
    throw e;
  }
  if (!nu) {
    await superOrders.deleteOne({ _id: orderId, status: 'hold' }).catch(() => {});
    fail('insufficient', 402);
  }
  await superOrders.updateOne({ _id: orderId }, { $set: { status: 'processing' } });
  const order = { id: orderId, itemId: item.id, name: item.name, price: item.price, target: targetDisplay, status: 'processing', code: null, at: now };
  return { ok: true, order, balance: r2(nu.balance), balanceDelta: -item.price, state: await buildSuperState(uid) };
})));

// 2) POST /api/superapp/vault/lock — إيداع خزنة العائد الذكي
U.post('/superapp/vault/lock', limiter('savault', 10, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {};
  const plan = SA_VAULT_MAP[String(b.planId || '')];
  if (!plan) fail('bad_value', 400);
  const amt = floor2(Number(b.amount));
  if (!Number.isFinite(amt) || amt <= 0) fail('bad_value', 400);
  if (amt < plan.min) fail('below_min', 400, { min: plan.min });
  if (amt > SA_MAX_VAULT) fail('above_max', 400, { max: SA_MAX_VAULT });
  const now = Date.now(), vaultId = `vlt_${now.toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
  const expectedProfit = floor2(amt * plan.rate);
  const maturesAt = now + plan.days * DAY;
  const vDoc = { _id: vaultId, uid, planId: plan.id, label: plan.label, days: plan.days, rate: plan.rate, principal: amt, expectedProfit, startedAt: now, maturesAt, status: 'hold' };

  await superVaults.insertOne(vDoc);
  let nu;
  try {
    nu = await credit({ _id: uid, banned: { $ne: true }, balance: { $gte: amt } }, 'vault_lock', -amt, { ref: plan.label }, { earn: false });
  } catch (e) {
    await superVaults.deleteOne({ _id: vaultId, status: 'hold' }).catch(() => {});
    throw e;
  }
  if (!nu) {
    await superVaults.deleteOne({ _id: vaultId, status: 'hold' }).catch(() => {});
    fail('insufficient', 402);
  }
  await superVaults.updateOne({ _id: vaultId }, { $set: { status: 'active' } });
  const vault = { id: vaultId, planId: plan.id, label: plan.label, days: plan.days, rate: plan.rate, principal: amt, expectedProfit, startedAt: now, maturesAt, status: 'active' };
  return { ok: true, vault, balance: r2(nu.balance), balanceDelta: -amt, state: await buildSuperState(uid) };
})));

// 3) POST /api/superapp/vault/claim — فك خزنة العائد الذكي (حجز ذرّي قبل الصرف)
U.post('/superapp/vault/claim', limiter('savaultc', 15, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {};
  const vaultId = String(b.vaultId || '').trim(), early = b.early === true;
  if (!ID_RE.test(vaultId)) fail('bad_value', 400);
  const now = Date.now(), nextStatus = early ? 'early_closed' : 'claimed';
  const flt = { _id: vaultId, uid, status: 'active', ...(early ? {} : { maturesAt: { $lte: now } }) };
  const v = await superVaults.findOneAndUpdate(flt, { $set: { status: nextStatus, closedAt: now } }, { returnDocument: 'before' });
  if (!v) {
    const ex = await superVaults.findOne({ _id: vaultId, uid });
    if (ex && ex.status === 'active' && !early && now < ex.maturesAt) fail('vault_not_matured', 409);
    fail('already_claimed', 409);
  }
  const elapsed = Math.max(0, Math.min(1, (now - v.startedAt) / Math.max(1, v.maturesAt - v.startedAt)));
  const earned = early ? floor2(v.expectedProfit * elapsed * 0.5) : floor2(v.expectedProfit);
  const payout = floor2(v.principal + earned);
  let nu;
  try {
    nu = await credit({ _id: uid }, 'vault_claim', payout, { ref: `${v.label}${early ? ' (فك مبكر)' : ''}` }, { earn: false });
    await superVaults.updateOne({ _id: vaultId }, { $set: { paidOut: payout } });
  } catch (e) {
    await superVaults.updateOne({ _id: vaultId, status: nextStatus }, { $set: { status: 'active' }, $unset: { closedAt: '', paidOut: '' } }).catch(() => {});
    throw e;
  }
  return { ok: true, payout, balance: r2(nu.balance), balanceDelta: payout, state: await buildSuperState(uid) };
})));

// 4) POST /api/superapp/squads/join — الانضمام لعشيرة
U.post('/superapp/squads/join', limiter('sasquad', 10, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, squadId = String(req.body?.squadId || '').trim();
  if (!ID_RE.test(squadId)) fail('bad_value', 400);
  const sq = await superSquads.findOne({ _id: squadId });
  if (!sq) fail('bad_value', 400);
  const u = await ensureUserSuper(uid);
  const prevId = u.superApp?.mySquadId || null;
  if (prevId === squadId) return { ok: true, state: await buildSuperState(uid) };
  const upd = await users.updateOne({ _id: uid, 'superApp.mySquadId': prevId }, { $set: { 'superApp.mySquadId': squadId } });
  if (!upd.modifiedCount) fail('conflict', 409);
  if (prevId) await superSquads.updateOne({ _id: prevId, members: { $gt: 1 } }, { $inc: { members: -1 } }).catch(() => {});
  await superSquads.updateOne({ _id: squadId }, { $inc: { members: 1, score: 250 } });
  return { ok: true, state: await buildSuperState(uid) };
})));

// 5) POST /api/superapp/squads/leave — مغادرة العشيرة الحالية
U.post('/superapp/squads/leave', limiter('sasquad', 10, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, u = await ensureUserSuper(uid);
  const prevId = u.superApp?.mySquadId || null;
  if (!prevId) return { ok: true, state: await buildSuperState(uid) };
  const upd = await users.updateOne({ _id: uid, 'superApp.mySquadId': prevId }, { $set: { 'superApp.mySquadId': null } });
  if (upd.modifiedCount) await superSquads.updateOne({ _id: prevId, members: { $gt: 1 } }, { $inc: { members: -1 } }).catch(() => {});
  return { ok: true, state: await buildSuperState(uid) };
})));

// 6) POST /api/superapp/squads/create — إنشاء عشيرة جديدة
U.post('/superapp/squads/create', limiter('sasqcreate', 3, 3600000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {};
  const cleanName = saStripCtrl(b.name, 28);
  if (cleanName.length < 3) fail('bad_value', 400);
  const rawTag = String(b.tag || 'VIP').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'VIP';
  const color = /^#[0-9a-fA-F]{6}$/.test(String(b.color || '')) ? String(b.color) : '#f5b942';
  const channel = String(b.channel || '').trim();
  if (channel && !saIsSafeHttpsUrl(channel)) fail('bad_url', 400);
  const u = await ensureUserSuper(uid), prevId = u.superApp?.mySquadId || null;
  const id = `sq_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
  const doc = { _id: id, id, name: cleanName, tag: rawTag, league: 'bronze', members: 1, score: 1200, pool: 15, color, channel, ownerId: uid, createdAt: Date.now() };
  await superSquads.insertOne(doc);
  await users.updateOne({ _id: uid }, { $set: { 'superApp.mySquadId': id } });
  if (prevId) await superSquads.updateOne({ _id: prevId, members: { $gt: 1 } }, { $inc: { members: -1 } }).catch(() => {});
  const { _id, ...squad } = doc;
  return { ok: true, squad, state: await buildSuperState(uid) };
})));

// 7) POST /api/superapp/miner/claim — استلام أرباح المُعدّن التلقائي (CAS ذرّي على startedAt + floor2 لمنع ثغرة التقريب)
U.post('/superapp/miner/claim', limiter('saminer', 15, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, u = await ensureUserSuper(uid), now = Date.now();
  const m = u.superApp?.miner || { level: 1, startedAt: now, ratePerHour: 0.035, capacityHours: 8, totalClaimed: 0 };
  const prevStarted = Number(m.startedAt) || now;
  const rate = Number(m.ratePerHour) || 0.035;
  const cap = Number(m.capacityHours) || 8;
  const elapsedH = Math.min(cap, Math.max(0, (now - prevStarted) / 3600000));
  const accrued = floor2(elapsedH * rate);
  if (accrued < 0.01) fail('nothing_to_claim', 409);
  const paidMs = Math.min(now - prevStarted, Math.floor((accrued / rate) * 3600000));
  const nextStarted = Math.min(now, prevStarted + paidMs);
  const nextTotal = floor2((m.totalClaimed || 0) + accrued);

  const nu = await credit(
    { _id: uid, banned: { $ne: true }, 'superApp.miner.startedAt': prevStarted },
    'miner_claim', accrued, { ref: 'استلام أرباح المُعدّن التلقائي' },
    { set: { 'superApp.miner.startedAt': nextStarted, 'superApp.miner.totalClaimed': nextTotal } },
  );
  if (!nu) fail('conflict', 409);
  return { ok: true, claimed: accrued, balance: r2(nu.balance), balanceDelta: accrued, state: await buildSuperState(uid) };
})));

// 8) POST /api/superapp/boosters/buy — شراء ترقية/مضاعف (مع حماية المستوى الأقصى Lv.5 ذرّيًا)
U.post('/superapp/boosters/buy', limiter('saboost', 10, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, boosterId = String(req.body?.boosterId || '');
  const item = SA_BOOSTER_MAP[boosterId];
  if (!item) fail('bad_value', 400);
  const u = await ensureUserSuper(uid), now = Date.now();
  let nu;
  if (boosterId === 'miner_upgrade') {
    const curLv = Number(u.superApp?.miner?.level) || 1;
    if (curLv >= 5) fail('max_level', 409);
    const nextLv = curLv + 1;
    const nextRate = Math.round(0.035 * Math.pow(1.4, nextLv - 1) * 1000) / 1000;
    const nextCap = 8 + (nextLv - 1) * 2;
    nu = await credit(
      { _id: uid, banned: { $ne: true }, balance: { $gte: item.price }, 'superApp.miner.level': curLv },
      'booster_buy', -item.price, { ref: item.name },
      { earn: false, set: { 'superApp.miner.level': nextLv, 'superApp.miner.ratePerHour': nextRate, 'superApp.miner.capacityHours': nextCap } },
    );
    if (!nu) {
      const cur = await getUser(uid);
      if ((cur?.superApp?.miner?.level || 1) >= 5) fail('max_level', 409);
      fail('insufficient', 402);
    }
  } else {
    const curExp = Number(u.superApp?.activeBoosters?.[boosterId]) || 0;
    const nextExp = Math.max(now, curExp) + item.durationDays * DAY;
    nu = await credit(
      { _id: uid, banned: { $ne: true }, balance: { $gte: item.price } },
      'booster_buy', -item.price, { ref: item.name },
      { earn: false, set: { [`superApp.activeBoosters.${boosterId}`]: nextExp } },
    );
    if (!nu) fail('insufficient', 402);
  }
  return { ok: true, booster: item, balance: r2(nu.balance), balanceDelta: -item.price, state: await buildSuperState(uid) };
})));

// 9) POST /api/superapp/network/claim — استلام عمولات الشبكة متعددة المستويات ذرّيًا
U.post('/superapp/network/claim', limiter('sanet', 15, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, u = await ensureUserSuper(uid);
  const rawPool = Number(u.superApp?.passivePool) || 0;
  const claimed = floor2(rawPool);
  if (claimed < 0.01) fail('nothing_to_claim', 409);
  const rem = floor2(Math.max(0, rawPool - claimed));
  const nextTotal = floor2((u.superApp?.passiveClaimedTotal || 0) + claimed);
  const nu = await credit(
    { _id: uid, banned: { $ne: true }, 'superApp.passivePool': { $gte: claimed } },
    'network_claim', claimed, { ref: 'عمولات شبكة المستويات' },
    { set: { 'superApp.passivePool': rem, 'superApp.passiveClaimedTotal': nextTotal } },
  );
  if (!nu) fail('nothing_to_claim', 409);
  return { ok: true, claimed, balance: r2(nu.balance), balanceDelta: claimed, state: await buildSuperState(uid) };
})));

// 10) POST /api/superapp/pvp/settle — مبارزات 1 ضد 1 (حسم خادمي بـ crypto.randomInt — لا يُعتمد على نقاط العميل)
const SA_PVP_OPPONENTS = ['كريم VIP', 'يوسف برو', 'نور الماسي', 'أمين السريع', 'سارة غولد', 'طارق النخبة'];
U.post('/superapp/pvp/settle', limiter('sapvp', 20, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {}, now = Date.now(), day = dayKey(now);
  const stake = floor2(Number(b.stake));
  if (!Number.isFinite(stake) || stake < SA_PVP_MIN) fail('below_min', 400, { min: SA_PVP_MIN });
  if (stake > SA_PVP_MAX) fail('above_max', 400, { max: SA_PVP_MAX });
  const u = await ensureUserSuper(uid);

  // حسم النتيجة على الخادم فقط: احتمال فوز 47% × مضاعف 1.90 = 89.3% RTP
  const won = crypto.randomInt(0, 1000) < 470;
  const payout = won ? floor2(stake * 1.9) : 0;
  const net = won ? floor2(payout - stake) : -stake;
  const pScore = Number.isFinite(Number(b.playerScore)) ? Math.max(10, Math.min(300, Math.round(Number(b.playerScore) * 10) / 10)) : 240;
  const oppScore = won ? Math.max(10, Math.round((pScore - (4 + crypto.randomInt(1, 25))) * 10) / 10) : Math.min(300, Math.round((pScore + (3 + crypto.randomInt(1, 20))) * 10) / 10);
  const opponentName = SA_PVP_OPPONENTS[crypto.randomInt(0, SA_PVP_OPPONENTS.length)];
  const record = { id: `pvp_${now.toString(36)}_${crypto.randomBytes(2).toString('hex')}`, stake, payout, net, won, playerScore: pScore, opponentScore: oppScore, opponentName, at: now };

  const prev = u.superApp?.pvpStats || { wins: 0, losses: 0, streak: 0, netProfit: 0 };
  const nextStats = {
    wins: prev.wins + (won ? 1 : 0),
    losses: prev.losses + (won ? 0 : 1),
    streak: won ? prev.streak + 1 : 0,
    netProfit: floor2(prev.netProfit + net),
  };
  const dp = `superApp.pvpDays.${day}`;
  const nu = await mutate(
    {
      _id: uid, banned: { $ne: true }, balance: { $gte: stake },
      'superApp.lastPvpAt': { $not: { $gt: now - 5000 } },
      [dp]: { $not: { $gte: SA_PVP_DAILY_CAP } },
    },
    {
      amount: net, earn: false,
      tx: { type: won ? 'pvp_win' : 'pvp_loss', amount: net, at: now, ref: `مبارزة PvP ضد ${opponentName}` },
      set: { 'superApp.lastPvpAt': now, 'superApp.pvpStats': nextStats },
      inc: { [dp]: 1 },
      expr: { 'superApp.pvpHistory': { $slice: [{ $concatArrays: [[lit(record)], { $ifNull: ['$superApp.pvpHistory', []] }] }, 20] } },
    },
  );
  if (!nu) {
    const cur = await getUser(uid);
    if (!cur || cur.balance < stake) fail('insufficient', 402);
    if ((cur.superApp?.pvpDays?.[day] || 0) >= SA_PVP_DAILY_CAP) fail('rate_limited', 429);
    fail('rate_limited', 429, { wait: 5 });
  }
  return { ok: true, record, balance: r2(nu.balance), balanceDelta: net, state: await buildSuperState(uid) };
})));

// 11) POST /api/superapp/sponsors/create — بوابة المعلنين الذاتية (حساب التكلفة خادميًا + رابط https آمن فقط)
U.post('/superapp/sponsors/create', limiter('sasponsor', 10, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {};
  const title = saStripCtrl(b.title, 60);
  if (title.length < 4) fail('bad_value', 400);
  if (!saIsSafeHttpsUrl(b.url)) fail('bad_url', 400);
  const count = Math.round(Number(b.targetCount));
  if (!Number.isFinite(count) || count < 100 || count > 5000) fail('bad_value', 400);
  const budgetUsd = floor2(count * 0.025);
  const now = Date.now(), campId = `cmp_${now.toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
  const doc = { _id: campId, uid, title, url: String(b.url).trim(), targetCount: count, completed: 0, budgetUsd, status: 'hold', at: now };

  await superCampaigns.insertOne(doc);
  let nu;
  try {
    nu = await credit({ _id: uid, banned: { $ne: true }, balance: { $gte: budgetUsd } }, 'sponsor_create', -budgetUsd, { ref: title }, { earn: false });
  } catch (e) {
    await superCampaigns.deleteOne({ _id: campId, status: 'hold' }).catch(() => {});
    throw e;
  }
  if (!nu) {
    await superCampaigns.deleteOne({ _id: campId, status: 'hold' }).catch(() => {});
    fail('insufficient', 402);
  }
  await superCampaigns.updateOne({ _id: campId }, { $set: { status: 'active' } });
  const campaign = { id: campId, title, url: doc.url, targetCount: count, completed: 0, budgetUsd, status: 'active', at: now };
  return { ok: true, campaign, balance: r2(nu.balance), balanceDelta: -budgetUsd, state: await buildExtra10State(uid) };
})));

// 12) POST /api/superapp/season/claim — استلام جائزة مستوى في تذكرة الموسم
U.post('/superapp/season/claim', limiter('saseason', 20, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {};
  const level = Number(b.level), track = b.track === 'vip' ? 'vip' : (b.track === 'free' ? 'free' : '');
  if (!Number.isInteger(level) || level < 1 || level > 30 || !track) fail('bad_value', 400);
  await ensureUserSuper(uid);
  const row = SA_SEASON_MAP[level];
  const cash = track === 'vip' ? row.vipCash : row.freeCash;
  const key = track === 'vip' ? 'claimedVip' : 'claimedFree';
  const flt = {
    _id: uid, banned: { $ne: true },
    'superApp.seasonPass.xp': { $gte: level * 100 },
    [`superApp.seasonPass.${key}`]: { $ne: level },
    ...(track === 'vip' ? { 'superApp.seasonPass.vipUnlocked': true } : {}),
  };
  const nu = await mutate(flt, {
    amount: cash,
    tx: cash > 0 ? { type: 'season_reward', amount: cash, at: Date.now(), ref: `تذكرة الموسم Lv.${level}` } : undefined,
    expr: { [`superApp.seasonPass.${key}`]: { $concatArrays: [{ $ifNull: [`$superApp.seasonPass.${key}`, []] }, [level]] } },
  });
  if (!nu) {
    const cur = await getUser(uid);
    const sp = cur?.superApp?.seasonPass || {};
    if (track === 'vip' && !sp.vipUnlocked) fail('forbidden', 403);
    if ((sp.xp || 0) < level * 100) fail('level_locked', 409);
    fail('already_claimed', 409);
  }
  return { ok: true, cash, balance: r2(nu.balance), balanceDelta: cash, state: await buildExtra10State(uid) };
})));

// 13) POST /api/superapp/season/claim-all — استلام كل الجوائز المفتوحة دفعة واحدة (CAS ذرّي)
U.post('/superapp/season/claim-all', limiter('saseason', 15, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, u = await ensureUserSuper(uid);
  const sp = u.superApp?.seasonPass || { xp: 0, vipUnlocked: false, claimedFree: [], claimedVip: [] };
  const currentLv = Math.min(30, Math.floor((sp.xp || 0) / 100));
  const newFree = [], newVip = [];
  let totalCash = 0;
  for (const row of SA_SEASON_LEVELS) {
    if (row.level > currentLv) break;
    if (!(sp.claimedFree || []).includes(row.level)) { newFree.push(row.level); totalCash += row.freeCash; }
    if (sp.vipUnlocked && !(sp.claimedVip || []).includes(row.level)) { newVip.push(row.level); totalCash += row.vipCash; }
  }
  const count = newFree.length + newVip.length;
  if (!count) fail('nothing_to_claim', 409);
  totalCash = floor2(totalCash);
  const flt = {
    _id: uid, banned: { $ne: true },
    ...(newFree.length ? { 'superApp.seasonPass.claimedFree': { $nin: newFree } } : {}),
    ...(newVip.length ? { 'superApp.seasonPass.vipUnlocked': true, 'superApp.seasonPass.claimedVip': { $nin: newVip } } : {}),
  };
  const expr = {};
  if (newFree.length) expr['superApp.seasonPass.claimedFree'] = { $concatArrays: [{ $ifNull: ['$superApp.seasonPass.claimedFree', []] }, lit(newFree)] };
  if (newVip.length) expr['superApp.seasonPass.claimedVip'] = { $concatArrays: [{ $ifNull: ['$superApp.seasonPass.claimedVip', []] }, lit(newVip)] };
  const nu = await mutate(flt, {
    amount: totalCash,
    tx: totalCash > 0 ? { type: 'season_reward', amount: totalCash, at: Date.now(), ref: `استلام ${count} جائزة موسمية` } : undefined,
    expr,
  });
  if (!nu) fail('conflict', 409);
  return { ok: true, count, totalCash, balance: r2(nu.balance), balanceDelta: totalCash, state: await buildExtra10State(uid) };
})));

// 14) POST /api/superapp/season/unlock-vip — فتح مسار VIP للموسم
U.post('/superapp/season/unlock-vip', limiter('saseason', 10, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id;
  await ensureUserSuper(uid);
  const nu = await credit(
    { _id: uid, banned: { $ne: true }, balance: { $gte: SA_VIP_SEASON_COST }, 'superApp.seasonPass.vipUnlocked': { $ne: true } },
    'season_vip', -SA_VIP_SEASON_COST, { ref: 'تفعيل تذكرة الموسم VIP' },
    { earn: false, set: { 'superApp.seasonPass.vipUnlocked': true } },
  );
  if (!nu) {
    const cur = await getUser(uid);
    if (cur?.superApp?.seasonPass?.vipUnlocked) fail('already_unlocked', 409);
    fail('insufficient', 402);
  }
  return { ok: true, balance: r2(nu.balance), balanceDelta: -SA_VIP_SEASON_COST, state: await buildExtra10State(uid) };
})));

// 15) POST /api/superapp/predictions/bet — وضع توقع حي
U.post('/superapp/predictions/bet', limiter('sapred', 20, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, b = req.body || {};
  const item = SA_PRED_MAP[String(b.predId || '')];
  const side = b.side === 'up' || b.side === 'down' ? b.side : '';
  const stake = floor2(Number(b.stake));
  if (!item || !side || !Number.isFinite(stake)) fail('bad_value', 400);
  if (stake < SA_PRED_MIN) fail('below_min', 400, { min: SA_PRED_MIN });
  if (stake > SA_PRED_MAX) fail('above_max', 400, { max: SA_PRED_MAX });
  const now = Date.now(), betId = `pr_${now.toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
  const potential = floor2(stake * item.mult);
  const doc = { _id: betId, uid, predId: item.id, title: item.title, side, stake, entryPrice: item.basePrice, potential, status: 'hold', at: now };

  await superPreds.insertOne(doc);
  let nu;
  try {
    nu = await credit({ _id: uid, banned: { $ne: true }, balance: { $gte: stake } }, 'pred_bet', -stake, { ref: item.title }, { earn: false });
  } catch (e) {
    await superPreds.deleteOne({ _id: betId, status: 'hold' }).catch(() => {});
    throw e;
  }
  if (!nu) {
    await superPreds.deleteOne({ _id: betId, status: 'hold' }).catch(() => {});
    fail('insufficient', 402);
  }
  await superPreds.updateOne({ _id: betId }, { $set: { status: 'open' } });
  const bet = { id: betId, predId: item.id, title: item.title, side, stake, entryPrice: item.basePrice, potential, status: 'open', at: now };
  return { ok: true, bet, balance: r2(nu.balance), balanceDelta: -stake, state: await buildExtra10State(uid) };
})));

// 16) POST /api/superapp/predictions/resolve — حسم التوقع الحي (ذرّي + crypto.randomInt خادمي)
U.post('/superapp/predictions/resolve', limiter('sapred', 20, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, betId = String(req.body?.betId || '').trim(), now = Date.now();
  if (!ID_RE.test(betId)) fail('bad_value', 400);
  const bet = await superPreds.findOneAndUpdate(
    { _id: betId, uid, status: 'open' },
    { $set: { status: 'settling', settlingAt: now } },
    { returnDocument: 'after' },
  );
  if (!bet) fail('already_claimed', 409);
  const item = SA_PRED_MAP[bet.predId] || { winBps: 4500 };
  const won = crypto.randomInt(0, 10000) < item.winBps;
  const payout = won ? floor2(bet.potential) : 0;
  let bal;
  try {
    await superPreds.updateOne({ _id: betId }, { $set: { status: won ? 'won' : 'lost', payout, settledAt: now } });
    if (won && payout > 0) {
      const nu = await credit({ _id: uid }, 'pred_win', payout, { ref: bet.title }, { earn: false });
      bal = r2(nu.balance);
    } else {
      bal = await balanceOf(uid);
    }
  } catch (e) {
    await superPreds.updateOne({ _id: betId }, { $set: { status: 'open' }, $unset: { payout: '', settledAt: '', settlingAt: '' } }).catch(() => {});
    throw e;
  }
  return { ok: true, won, payout, balance: bal, balanceDelta: payout, state: await buildExtra10State(uid) };
})));

// 17) POST /api/superapp/jackpot/contribute — المساهمة في صندوق الجائزة العالمية (تبريد 5ث + حد يومي في MongoDB)
U.post('/superapp/jackpot/contribute', limiter('sajackpot', 12, 60000, (r) => r.u.id), wrap(async (req) => {
  const uid = req.u.id, now = Date.now(), day = dayKey(now);
  await ensureUserSuper(uid);
  const dp = `superApp.jackpotDays.${day}`;
  const uUpd = await users.updateOne(
    { _id: uid, banned: { $ne: true }, 'superApp.jackpotLastAt': { $not: { $gt: now - 5000 } }, [dp]: { $not: { $gte: SA_JACKPOT_DAILY_CAP } } },
    { $set: { 'superApp.jackpotLastAt': now }, $inc: { 'superApp.jackpotContribution': 1, [dp]: 1 } },
  );
  if (!uUpd.modifiedCount) {
    const cur = await getUser(uid);
    if ((cur?.superApp?.jackpotDays?.[day] || 0) >= SA_JACKPOT_DAILY_CAP) fail('jackpot_daily_limit', 409);
    const wait = Math.max(1, Math.ceil(((cur?.superApp?.jackpotLastAt || 0) + 5000 - now) / 1000));
    fail('jackpot_cooldown', 429, { wait });
  }
  const jUpd = await superJackpot.updateOne({ _id: 'global', $expr: { $lt: ['$currentTasks', '$targetTasks'] } }, { $inc: { currentTasks: 1 }, $set: { updatedAt: now } });
  if (!jUpd.modifiedCount) {
    await users.updateOne({ _id: uid }, { $inc: { 'superApp.jackpotContribution': -1, [dp]: -1 } }).catch(() => {});
    fail('jackpot_full', 409);
  }
  return { ok: true, state: await buildExtra10State(uid) };
}));

// 18) POST /api/superapp/auction/bid — المزاد اليومي (CAS ذرّي + استرجاع فوري ومضمون للمزايد السابق)
U.post('/superapp/auction/bid', limiter('saauc', 20, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  await flushPendingAuctionRefunds().catch(() => {});
  const uid = req.u.id, now = Date.now(), bid = floor2(Number(req.body?.amount));
  if (!Number.isFinite(bid) || bid <= 0) fail('bad_value', 400);
  const a = await superAuction.findOne({ _id: 'daily' });
  if (!a || a.status !== 'active' || now >= a.endsAt) fail('auction_ended', 409);
  if (bid < floor2((a.currentBid || 0) + SA_AUCTION_MIN_INC)) fail('bid_too_low', 409);

  const isSame = a.topBidderId === uid;
  const charge = isSame ? floor2(bid - a.currentBid) : bid;
  if (charge <= 0) fail('bid_too_low', 409);

  const nu = await credit({ _id: uid, banned: { $ne: true }, balance: { $gte: charge } }, 'auction_bid', -charge, { ref: a.item }, { earn: false });
  if (!nu) fail('insufficient', 402);

  const bidderLabel = maskName(req.u);
  const prev = await superAuction.findOneAndUpdate(
    { _id: 'daily', status: 'active', endsAt: { $gt: now }, currentBid: a.currentBid, topBidderId: a.topBidderId },
    {
      $set: { currentBid: bid, topBidderId: uid, topBidderName: bidderLabel, lastBidAt: now },
      $inc: { bidsCount: 1 },
      $push: { bidHistory: { $each: [{ uid, who: bidderLabel, amount: bid, at: now }], $position: 0, $slice: 8 } },
    },
    { returnDocument: 'before' },
  );
  if (!prev) {
    // سبقنا مزايد آخر في نفس اللحظة: استرجاع فوري للمبلغ المخصوم
    await credit({ _id: uid }, 'auction_refund', charge, { ref: 'تراجع تلقائي عن مزايدة' }, { earn: false }).catch(() => {});
    fail('bid_too_low', 409);
  }
  if (prev.topBidderId && prev.topBidderId !== uid && prev.currentBid > 0) {
    const refId = `auc:daily:${prev.bidsCount}:${prev.topBidderId}`;
    try {
      await superRefunds.insertOne({ _id: refId, uid: prev.topBidderId, amount: floor2(prev.currentBid), status: 'pending', at: now });
    } catch (e) { if (e.code !== 11000) throw e; }
    await flushPendingAuctionRefunds().catch(() => {});
  }
  return { ok: true, balance: r2(nu.balance), balanceDelta: -charge, state: await buildExtra10State(uid) };
})));

// 19) POST /api/superapp/cashback/claim — استلام الكاش باك ذرّيًا
U.post('/superapp/cashback/claim', limiter('sacashback', 15, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, u = await ensureUserSuper(uid);
  const avail = Number(u.superApp?.cashback?.availableUsd) || 0;
  const claimed = floor2(avail);
  if (claimed < 0.01) fail('nothing_to_claim', 409);
  const rem = floor2(Math.max(0, avail - claimed));
  const nextTotal = floor2((u.superApp?.cashback?.totalClaimed || 0) + claimed);
  const nu = await credit(
    { _id: uid, banned: { $ne: true }, 'superApp.cashback.availableUsd': { $gte: claimed } },
    'cashback_claim', claimed, { ref: 'استرداد الكاش باك الأسبوعي' },
    { set: { 'superApp.cashback.availableUsd': rem, 'superApp.cashback.totalClaimed': nextTotal } },
  );
  if (!nu) fail('nothing_to_claim', 409);
  return { ok: true, claimed, balance: r2(nu.balance), balanceDelta: claimed, state: await buildExtra10State(uid) };
})));

// 20) POST /api/superapp/lootbox/open — فتح صندوق الحظ (سحب خادمي بـ crypto.randomInt وأوزان متوازنة)
U.post('/superapp/lootbox/open', limiter('saloot', 20, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, box = SA_BOX_MAP[String(req.body?.boxId || '')];
  if (!box) fail('bad_value', 400);
  await ensureUserSuper(uid);
  const now = Date.now(), won = saRollWeighted(box.rewards);
  const rec = { id: `lb_${now.toString(36)}_${crypto.randomBytes(2).toString('hex')}`, boxName: box.name, prize: won.label, rarity: won.rarity, cash: won.cash || 0, xp: won.xp || 0, at: now };
  const delta = floor2((won.cash || 0) - box.cost);

  const nu = await mutate(
    { _id: uid, banned: { $ne: true }, balance: { $gte: box.cost } },
    {
      amount: delta, earn: false,
      tx: { type: 'lootbox', amount: delta, at: now, ref: `${box.name}: ${won.label}` },
      inc: won.xp ? { 'superApp.seasonPass.xp': won.xp } : undefined,
      expr: { 'superApp.lootHistory': { $slice: [{ $concatArrays: [[lit(rec)], { $ifNull: ['$superApp.lootHistory', []] }] }, 12] } },
    },
  );
  if (!nu) fail('insufficient', 402);
  return { ok: true, record: rec, balance: r2(nu.balance), balanceDelta: delta, state: await buildExtra10State(uid) };
})));

// 21) POST /api/superapp/autopayout/save — حفظ إعدادات السحب التلقائي (TRC20 / RIB / IBAN)
U.post('/superapp/autopayout/save', limiter('saauto', 10, 60000, (r) => r.u.id), wrap(async (req) => {
  const uid = req.u.id, b = req.body || {};
  const enabled = b.enabled === true;
  const dest = saStripCtrl(b.destination, 64);
  if ((enabled || dest) && !saIsValidAutoPayoutDest(dest)) fail('bad_address', 400);
  const threshold = floor2(Number(b.thresholdUsd || 10));
  if (!Number.isFinite(threshold) || threshold < 5 || threshold > 1000) fail('bad_value', 400);
  await ensureUserSuper(uid);
  await users.updateOne(
    { _id: uid },
    { $set: { 'superApp.trustAuto.autoPayoutEnabled': enabled, 'superApp.trustAuto.thresholdUsd': threshold, 'superApp.trustAuto.destination': dest } },
  );
  return { ok: true, state: await buildExtra10State(uid) };
}));

// 22) POST /api/superapp/drops/claim — استلام عرض خاطف (خصم مقعد ذرّي + منع التكرار)
U.post('/superapp/drops/claim', limiter('sadrops', 15, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, dropId = String(req.body?.dropId || '').trim(), now = Date.now();
  if (!SA_DROP_IDS.has(dropId)) fail('bad_value', 400);
  await ensureUserSuper(uid);
  const seat = await superDrops.updateOne({ _id: dropId, endsAt: { $gt: now }, seatsLeft: { $gt: 0 } }, { $inc: { seatsLeft: -1 } });
  if (!seat.modifiedCount) {
    const d = await superDrops.findOne({ _id: dropId });
    if (d && now >= d.endsAt) fail('drop_expired', 409);
    fail('drop_sold_out', 409);
  }
  const uUpd = await users.updateOne(
    { _id: uid, banned: { $ne: true }, 'superApp.claimedDrops': { $ne: dropId } },
    { $push: { 'superApp.claimedDrops': dropId } },
  );
  if (!uUpd.modifiedCount) {
    await superDrops.updateOne({ _id: dropId }, { $inc: { seatsLeft: 1 } }).catch(() => {});
    fail('already_claimed', 409);
  }
  return { ok: true, state: await buildExtra10State(uid) };
})));

// 23) POST /api/superapp/bossraid/step — خطوات تحدي الزعيم المتسلسلة (br5 يتطلب br1..br4 ذرّيًا)
U.post('/superapp/bossraid/step', limiter('saboss', 15, 60000, (r) => r.u.id), wrap((req) => withIdem(req, async () => {
  const uid = req.u.id, stepId = String(req.body?.stepId || '').trim();
  const step = SA_BOSS_MAP[stepId];
  if (!step) fail('bad_value', 400);
  await ensureUserSuper(uid);
  const stepFilter = step.finalChest
    ? { $all: ['br1', 'br2', 'br3', 'br4'], $ne: 'br5' }
    : { $ne: stepId };
  const nu = await credit(
    { _id: uid, banned: { $ne: true }, 'superApp.bossStepsDone': stepFilter },
    'bossraid_step', step.cash, { ref: `تحدي الزعيم (${stepId})` },
    { expr: { 'superApp.bossStepsDone': { $concatArrays: [{ $ifNull: ['$superApp.bossStepsDone', []] }, [stepId]] } } },
  );
  if (!nu) {
    const cur = await getUser(uid);
    const done = cur?.superApp?.bossStepsDone || [];
    if (done.includes(stepId)) fail('already_claimed', 409);
    fail('prereq_missing', 409);
  }
  return { ok: true, cash: step.cash, balance: r2(nu.balance), balanceDelta: step.cash, state: await buildExtra10State(uid) };
})));

/* ═══════════════ الإدارة: POST /api/admin/:action ═══════════════ */
const signAdmin = (exp) => `${exp}.${crypto.createHmac('sha256', ADMIN_SECRET).update(String(exp)).digest('hex')}`;
const checkAdmin = (tok) => { const [exp, sig] = String(tok || '').split('.'); return !!exp && !!sig && Number(exp) > Date.now() && safeEq(signAdmin(exp), `${exp}.${sig}`); };
const AU = async (id) => { const x = await getUser(id); if (!x) fail('not_found', 404); return x; };
const isPaid = { $in: ['paid', 'approved'] };
const listTasks = async () => (await tasksC.find({}).sort({ ord: 1 }).toArray()).map(({ _id, ord, ...t }) => t); // eslint-disable-line no-unused-vars
const listPromos = async () => (await promos.find({}).sort({ createdAt: -1 }).toArray()).map(({ _id, ...p }) => p); // eslint-disable-line no-unused-vars

const ADMIN = {
  login: (b) => {
    if (!ADMIN_USER || !ADMIN_PASS || !safeEq(b.username || '', ADMIN_USER) || !safeEq(b.password || '', ADMIN_PASS)) fail('bad_login', 401);
    return { token: signAdmin(Date.now() + 12 * 3600 * 1000) };
  },
  stats: async () => {
    const [a = {}] = await users.aggregate([{ $group: {
      _id: null, users: { $sum: 1 }, newToday: { $sum: { $cond: [{ $gt: ['$joinedAt', Date.now() - DAY] }, 1, 0] } },
      banned: { $sum: { $cond: [{ $eq: ['$banned', true] }, 1, 0] } }, totalBalance: { $sum: '$balance' }, totalEarned: { $sum: '$totalEarned' },
      adsToday: { $sum: { $ifNull: [`$adDays.${dayKey()}`, 0] } }, adsPaid: { $sum: { $ifNull: ['$adsEarned', 0] } },
    } }]).toArray();
    const wd = await users.aggregate([
      { $match: { 'withdrawals.0': { $exists: true } } }, { $project: { withdrawals: 1 } }, { $unwind: '$withdrawals' },
      { $group: { _id: '$withdrawals.status', n: { $sum: 1 }, amount: { $sum: '$withdrawals.amount' } } },
    ]).toArray();
    const by = (s) => wd.find((x) => x._id === s) || { n: 0, amount: 0 };
    return { stats: {
      users: a.users || 0, newToday: a.newToday || 0, banned: a.banned || 0, totalBalance: r2(a.totalBalance || 0), totalEarned: r2(a.totalEarned || 0),
      totalPaid: r2(by('paid').amount + by('approved').amount), pendingCount: by('pending').n, pendingAmount: r2(by('pending').amount),
      activePromos: await promos.countDocuments({ active: { $ne: false } }), adsToday: a.adsToday || 0, adsPaid: r2(a.adsPaid || 0),
    } };
  },
  /* النشطون الآن: «في التطبيق الآن» = آخر طلب موقّع خلال 90 ثانية (lastSeen يُحدَّث مع كل طلب، والتطبيق يرسل /ping كل 30 ثانية وهو ظاهر)،
     «في الكراش» = يفتح شاشة اللعبة الآن (crashSeen خلال 30 ثانية) — مع رهانه في الجولة الأخيرة إن وُجد */
  online: async () => {
    const now = Date.now(), M = 60000, proj = { id: 1, first_name: 1, last_name: 1, username: 1, balance: 1, lastSeen: 1, crashSeen: 1 };
    const [bot, crash, n5, n60, n24, last] = await Promise.all([
      users.find({ lastSeen: { $gt: now - 90000 } }).sort({ lastSeen: -1 }).limit(100).project(proj).toArray(),
      users.find({ crashSeen: { $gt: now - 30000 } }).sort({ crashSeen: -1 }).limit(100).project(proj).toArray(),
      users.countDocuments({ lastSeen: { $gt: now - 90000 } }), users.countDocuments({ lastSeen: { $gt: now - 60 * M } }), users.countDocuments({ lastSeen: { $gt: now - 24 * 60 * M } }),
      crashC.find({}).sort({ _id: -1 }).limit(1).toArray(),
    ]);
    const bets = last[0] ? await crashBets.find({ round: last[0]._id, status: { $in: CRASH_STATUS } }).toArray() : [];
    const staked = new Map(); bets.forEach((b) => staked.set(b.uid, r2((staked.get(b.uid) || 0) + b.amount)));
    const row = (x) => ({ id: x.id ?? x._id, name: fullName(x), username: x.username || '', balance: r2(x.balance || 0), lastSeen: x.lastSeen || 0, crashSeen: x.crashSeen || 0, bet: staked.get(x.id ?? x._id) || 0 });
    return {
      counts: { bot5: n5, bot60: n60, bot24: n24, crash: crash.length, crashBettors: staked.size, crashStaked: r2([...staked.values()].reduce((a, v) => a + v, 0)) },
      bot: bot.map(row), crash: crash.map(row),
    };
  },
  users: async (b) => {
    const q = String(b.q || '').trim();
    const and = [];
    if (q) and.push({ $expr: { $regexMatch: { input: { $concat: [{ $toString: '$_id' }, ' ', { $ifNull: ['$first_name', ''] }, ' ', { $ifNull: ['$last_name', ''] }, ' ', { $ifNull: ['$username', ''] }] }, regex: escRe(q), options: 'i' } } });
    if (b.filter === 'banned') and.push({ banned: true });
    if (b.filter === 'rich') and.push({ balance: { $gte: 5 } });
    const flt = and.length ? { $and: and } : {};
    const limit = Math.min(Number(b.limit) || 100, 500);
    const [total, list] = await Promise.all([users.countDocuments(flt), users.find(flt).sort({ joinedAt: -1 }).limit(limit).toArray()]);
    const counts = await users.aggregate([{ $match: { invitedBy: { $in: list.map((x) => x.id) } } }, { $group: { _id: '$invitedBy', n: { $sum: 1 } } }]).toArray();
    const cm = new Map(counts.map((x) => [x._id, x.n]));
    return { total, users: list.map((x) => ({ id: x.id, name: fullName(x), username: x.username, balance: r2(x.balance), totalEarned: r2(x.totalEarned), friends: cm.get(x.id) || 0, banned: x.banned, joinedAt: x.joinedAt })) };
  },
  user: async (b) => {
    const x = await AU(b.id), inv = x.invitedBy ? await getUser(x.invitedBy) : null;
    const { _id, history, withdrawals, taskState, taskDays, adDays, onboarded, ...user } = x; // eslint-disable-line no-unused-vars
    const fr = await users.find({ invitedBy: x.id }).sort({ joinedAt: -1 }).limit(500).toArray();
    return { user: { ...user, invitedByName: inv ? fullName(inv) : '' }, history: (history || []).slice(0, 200), withdrawals: withdrawals || [],
      friends: fr.map((f) => ({ name: fullName(f), joinedAt: f.joinedAt, earned: f.refBonus || 0 })), promos: x.usedPromos || [] };
  },
  balance: async (b) => {
    const x = await AU(b.id), a = r2(Number(b.amount));
    if (!Number.isFinite(a) || a === 0) fail('bad_value');
    const ref = String(b.note || (a > 0 ? 'إضافة رصيد' : 'خصم رصيد')).slice(0, 120);
    const nu = await credit(a < 0 ? { _id: x.id, balance: { $gte: -a } } : { _id: x.id }, 'admin', a, { ref }, { earn: false });
    if (!nu) fail('insufficient', 402);
    return { ok: true };
  },
  ban: async (b) => {
    const x = await AU(b.id);
    await users.updateOne({ _id: x.id }, { $set: { banned: !!b.banned, banReason: b.banned ? String(b.reason || '').slice(0, 160) : '' } });
    return { ok: true };
  },
  delete: async (b) => {
    const x = await AU(b.id);
    await users.deleteOne({ _id: x.id });
    await users.updateMany({ invitedBy: x.id }, { $set: { invitedBy: 0 } });
    return { ok: true };
  },
  withdrawals: async (b) => {
    const pipe = [{ $match: { 'withdrawals.0': { $exists: true } } }, { $project: { withdrawals: 1, first_name: 1, last_name: 1 } }, { $unwind: '$withdrawals' }];
    if (b.status && b.status !== 'all') pipe.push({ $match: { 'withdrawals.status': b.status === 'paid' ? isPaid : String(b.status) } });
    pipe.push({ $replaceWith: { $mergeObjects: ['$withdrawals', { userId: '$_id', fn: '$first_name', ln: '$last_name' }] } }, { $sort: { at: -1 } }, { $limit: 2000 });
    const rows = await users.aggregate(pipe).toArray();
    return { withdrawals: rows.map(({ fn, ln, ...w }) => ({ ...w, userName: fullName({ first_name: fn, last_name: ln }) })) };
  },
  withdrawal: async (b) => { // الرفض يعيد المبلغ للرصيد
    const id = String(b.id || '');
    const x = await users.findOne({ 'withdrawals.id': id }, { projection: { withdrawals: { $elemMatch: { id } } } });
    if (!x || !x.withdrawals || !x.withdrawals[0]) fail('not_found', 404);
    const w = x.withdrawals[0], status = b.status === 'paid' ? 'paid' : 'rejected';
    const r = await users.updateOne(
      { _id: x._id, withdrawals: { $elemMatch: { id, status: 'pending' } } },
      { $set: { 'withdrawals.$.status': status, 'withdrawals.$.note': String(b.note || '').slice(0, 200) } },
    );
    if (!r.modifiedCount) fail('done', 409);
    if (status === 'rejected') await credit({ _id: x._id }, 'admin', w.amount, { ref: 'إرجاع سحب مرفوض' }, { earn: false });
    return { ok: true };
  },
  /* الدعم: supportUnread → {unread} · supportList {filter:'all|unread'} → {conversations,unread}
     supportThread {id} → {user,messages} (يُعلَّم مقروءًا) · supportReply {id,text} → {messages} · supportDelete {id} */
  supportUnread: async () => ({ unread: await supportC.countDocuments({ unreadAdmin: { $gt: 0 } }) }),
  supportList: async (b) => {
    const flt = { lastAt: { $gt: 0 }, ...(b.filter === 'unread' ? { unreadAdmin: { $gt: 0 } } : {}) };
    const [rows, unread] = await Promise.all([
      supportC.find(flt).sort({ lastAt: -1 }).limit(150).project({ msgs: 0 }).toArray(),
      supportC.countDocuments({ unreadAdmin: { $gt: 0 } }),
    ]);
    return { unread, conversations: rows.map((d) => ({ id: d._id, name: d.name || '—', username: d.username || '', lastText: d.lastText || '', lastFrom: d.lastFrom || '', lastAt: d.lastAt || 0, unread: d.unreadAdmin || 0 })) };
  },
  supportThread: async (b) => {
    const id = Number(b.id);
    if (!Number.isSafeInteger(id) || id <= 0) fail('bad_value');
    const d = await supportC.findOneAndUpdate({ _id: id }, { $set: { unreadAdmin: 0 } }, { returnDocument: 'after' });
    if (!d) fail('not_found', 404);
    return { user: { id: d._id, name: d.name || '—', username: d.username || '' }, messages: supPub(d, 200) };
  },
  supportReply: async (b) => {
    const id = Number(b.id), text = supClean(b.text);
    if (!Number.isSafeInteger(id) || id <= 0 || !text) fail('bad_value');
    const now = Date.now();
    const before = await supportC.findOneAndUpdate({ _id: id }, {
      $push: { msgs: supPush(supMsg('admin', text)) },
      $set: { lastAt: now, lastFrom: 'admin', lastText: text.slice(0, 120), adminAt: now, unreadAdmin: 0 },
      $inc: { unreadUser: 1 },
    }, { returnDocument: 'before' });
    if (!before) fail('not_found', 404);
    if (BOT_TOKEN && !(before.unreadUser > 0)) { // تنبيه للمستخدم في تيليجرام (يفشل بصمت إن لم يبدأ البوت)
      await tgCall('sendMessage', { chat_id: id, text: '💬 وصلك رد جديد من الدعم الفني.\nافتح التطبيق واضغط «الدعم» لقراءته.', reply_markup: { inline_keyboard: [[{ text: 'فتح الدعم 💬', web_app: { url: FRONTEND_URL } }]] } }).catch(() => {});
    }
    return { messages: supPub(await supportC.findOne({ _id: id }), 200) };
  },
  supportDelete: async (b) => {
    const id = Number(b.id);
    if (!Number.isSafeInteger(id) || id <= 0) fail('bad_value');
    await supportC.deleteOne({ _id: id });
    return { ok: true };
  },
  // يسجّل webhook البوت ويعرض حالته (للتشخيص من لوحة الإدارة)
  webhook: async (b) => {
    if (!BOT_TOKEN || !WEBHOOK_SECRET) fail('not_found', 404);
    const base = String(b.baseUrl || PUBLIC_URL || '').replace(/\/+$/, '');
    if (!/^https:\/\//i.test(base)) fail('bad_value');
    return setupWebhook(base);
  },
  // رابط Postback الجاهز للصقه في AdBlueMedia (يعرض المفتاح — للأدمن فقط)
  postbackUrl: async (b) => {
    const base = String(b.baseUrl || PUBLIC_URL || '').replace(/\/+$/, '');
    if (!/^https:\/\//i.test(base)) fail('bad_value');
    return { url: `${base}/postback/adblue?key=${POSTBACK_KEY}&uid={aff_sub}&offer_id={offer_id}&offer_name={offer_name}&payout={payout}` };
  },
  // رابط Reward Callback الجاهز للتسجيل في لوحة CleanAds (بلا أسرار — التوقيع بسر CLEANADS_CALLBACK_SECRET)
  cleanadsCallbackUrl: async (b) => {
    const base = String(b.baseUrl || PUBLIC_URL || '').replace(/\/+$/, '');
    if (!/^https:\/\//i.test(base)) fail('bad_value');
    return { url: `${base}/callback/cleanads`, placementId: CLEANADS_PLACEMENT_ID, secretSet: !!CLEANADS_CALLBACK_SECRET };
  },
  settings: async () => ({ settings: await RAW() }),
  saveSettings: async (b) => {
    if (!b.settings || typeof b.settings !== 'object') fail('bad_value');
    const s = { ...b.settings }; delete s.demo; delete s._id;
    for (const k of Object.keys(s)) if (k.startsWith('$') || k.includes('.')) delete s[k];
    if (s.ads !== undefined) s.ads = sanitizeAds(s.ads, (await RAW()).ads); // أرقام آمنة فقط (مكافأة/مؤقت/مدة/حد يومي)
    if (s.crash !== undefined) s.crash = sanitizeCrash(s.crash, (await RAW()).crash); // قواعد لعبة الصاروخ ضمن حدود آمنة
    if (s.treasure !== undefined) s.treasure = sanitizeTreasure(s.treasure, (await RAW()).treasure); // قواعد لعبة الكنز
    if (Object.keys(s).length) await settingsC.updateOne({ _id: 'main' }, { $set: s }, { upsert: true });
    cfgCache = { at: 0, v: null };
    return { settings: await RAW() };
  },
  tasks: async () => ({ tasks: await listTasks() }),
  saveTask: async (b) => {
    const t = { ...(b.task || {}) }; if (!String(t.title || '').trim()) fail('bad_value');
    t.reward = Number(t.reward); if (!Number.isFinite(t.reward) || t.reward < 0) fail('bad_value');
    if (!t.id) t.id = `t${Date.now().toString(36)}`;
    t.id = String(t.id); if (!ID_RE.test(t.id)) fail('bad_value');
    delete t._id; delete t.ord; delete t.status; delete t.verifyAt;
    // نوع التحقق الاختياري للمهمة: bio | name | story (فارغ = المهمة العادية)
    t.check = CHECKS.includes(t.check) || t.check === 'cpa' ? t.check : '';
    t.offerId = String(t.offerId || '').trim().replace(/[^0-9A-Za-z_-]/g, '').slice(0, 40); // رقم العرض في AdBlueMedia (يطابق {offer_id} في الـ Postback)
    if (t.check === 'cpa' && !t.offerId) fail('bad_value');
    if (t.check === 'cpa' && !/^https:\/\//i.test(String(t.url || ''))) fail('bad_value');
    t.verifySeconds = Math.min(3600, Math.max(0, Math.round(Number(t.verifySeconds) || 0))); // 0 = الافتراضي (10 ث للعادية، 60 ث للقصة)
    t.checkText = String(t.checkText || '').trim().slice(0, 60);
    t.storyImage = String(t.storyImage || '').trim().slice(0, 500);
    if (t.check === 'story' && !/^https:\/\//i.test(t.storyImage)) fail('bad_value'); // shareToStory يتطلب رابط https للصورة
    const old =await tasksC.findOne({ _id: t.id }, { projection: { ord: 1 } });
    await tasksC.replaceOne({ _id: t.id }, { _id: t.id, ...t, ord: old ? old.ord : Date.now() }, { upsert: true });
    return { tasks: await listTasks() };
  },
  deleteTask: async (b) => { await tasksC.deleteOne({ _id: String(b.id || '') }); return { tasks: await listTasks() }; },
  promos: async () => ({ promos: await listPromos() }),
  savePromo: async (b) => {
    const p = { ...(b.promo || {}), code: String(b.promo?.code || '').trim().toUpperCase().slice(0, 40) };
    if (!p.code) fail('bad_value');
    const exists = await promos.findOne({ _id: p.code }, { projection: { _id: 1 } });
    if (exists) {
      if (b.isNew) fail('exists', 409);
      const { code, uses, usedBy, createdAt, _id, ...rest } = p; // eslint-disable-line no-unused-vars
      if (Object.keys(rest).length) await promos.updateOne({ _id: p.code }, { $set: rest });
    } else {
      try { await promos.insertOne({ uses: 0, usedBy: [], createdAt: Date.now(), active: true, ...p, _id: p.code }); }
      catch (e) { if (e.code === 11000) fail('exists', 409); throw e; }
    }
    return { promos: await listPromos() };
  },
  deletePromo: async (b) => { await promos.deleteOne({ _id: String(b.code || '').toUpperCase() }); return { promos: await listPromos() }; },
  // محاكاة دعوة صديق لرؤية أثر «مكافأة الإحالة» (تجريبي — معطّل افتراضيًا)
  simInvite: async (b) => {
    if (!DEMO_TOOLS) fail('not_found', 404);
    const x = await AU(b.id), rw = (await RAW()).referralReward;
    const id = Math.floor(5200000000 + Math.random() * 99999999);
    try {
      await users.insertOne({ _id: id, ...mkUser(id, { first_name: 'صديق', last_name: `#${String(id).slice(-3)}`, onboarded: true, invitedBy: x.id, refBonus: rw, balance: 0.5, totalEarned: 0.5, history: [{ type: 'welcome', amount: 0.5, at: Date.now() }] }) });
    } catch (e) { if (e.code === 11000) fail('exists', 409); throw e; }
    await credit({ _id: x.id }, 'referral', rw, { ref: 'صديق تجريبي' }, { expr: { referralEarnings: rnd('$referralEarnings', r2(rw)) } });
    return { ok: true };
  },
  /* ── إدارة السوبر آب: إحصاءات + طلبات المتجر الرقمي + حملات المعلنين ── */
  superappStats: async () => {
    const [ordAgg, vltAgg, cmpAgg, squadsCount, jp, auc] = await Promise.all([
      superOrders.aggregate([{ $group: { _id: '$status', n: { $sum: 1 }, amount: { $sum: '$price' } } }]).toArray(),
      superVaults.aggregate([{ $match: { status: 'active' } }, { $group: { _id: null, n: { $sum: 1 }, principal: { $sum: '$principal' }, profit: { $sum: '$expectedProfit' } } }]).toArray(),
      superCampaigns.aggregate([{ $match: { status: 'active' } }, { $group: { _id: null, n: { $sum: 1 }, budget: { $sum: '$budgetUsd' } } }]).toArray(),
      superSquads.countDocuments(),
      superJackpot.findOne({ _id: 'global' }),
      superAuction.findOne({ _id: 'daily' }),
    ]);
    const byOrd = (s) => ordAgg.find((x) => x._id === s) || { n: 0, amount: 0 };
    return {
      stats: {
        ordersProcessing: byOrd('processing').n,
        ordersCompleted: byOrd('completed').n,
        ordersVolume: r2(byOrd('processing').amount + byOrd('completed').amount),
        activeVaults: vltAgg[0]?.n || 0,
        activeVaultsPrincipal: r2(vltAgg[0]?.principal || 0),
        activeCampaigns: cmpAgg[0]?.n || 0,
        activeCampaignsBudget: r2(cmpAgg[0]?.budget || 0),
        squadsCount,
        jackpot: jp ? { currentTasks: jp.currentTasks, targetTasks: jp.targetTasks, prizePoolUsd: jp.prizePoolUsd } : null,
        auction: auc ? { currentBid: auc.currentBid, bidsCount: auc.bidsCount, endsAt: auc.endsAt } : null,
      },
    };
  },
  superappOrders: async (b) => {
    const st = String(b.status || 'all');
    if (!['all', 'processing', 'completed', 'rejected'].includes(st)) fail('bad_value', 400);
    const limit = Math.min(500, Math.max(1, Number(b.limit) || 200));
    const flt = st === 'all' ? { status: { $ne: 'hold' } } : { status: st };
    const rows = await superOrders.find(flt).sort({ at: -1 }).limit(limit).toArray();
    return { orders: rows.map(({ _id, ...o }) => ({ id: _id, ...o })) };
  },
  superappOrder: async (b) => {
    const id = String(b.id || '').trim();
    const status = b.status === 'completed' ? 'completed' : (b.status === 'rejected' ? 'rejected' : '');
    if (!ID_RE.test(id) || !status) fail('bad_value', 400);
    const note = saStripCtrl(b.note, 200), codeStr = saStripCtrl(b.code, 120);
    const ord = await superOrders.findOneAndUpdate(
      { _id: id, status: 'processing' },
      { $set: { status, note, ...(status === 'completed' && codeStr ? { code: codeStr } : {}), handledAt: Date.now() } },
      { returnDocument: 'before' },
    );
    if (!ord) fail('done', 409);
    if (status === 'rejected') {
      try {
        await credit({ _id: ord.uid }, 'super_refund', ord.price, { ref: `إرجاع طلب متجر ${ord._id}` }, { earn: false });
      } catch (e) {
        await superOrders.updateOne({ _id: id, status: 'rejected' }, { $set: { status: 'processing' }, $unset: { handledAt: '' } }).catch(() => {});
        throw e;
      }
    }
    return { ok: true };
  },
  superappCampaigns: async (b) => {
    if (b.id && b.action) {
      const id = String(b.id).trim(), act = String(b.action);
      if (!ID_RE.test(id) || !['pause', 'resume', 'reject'].includes(act)) fail('bad_value', 400);
      if (act === 'reject') {
        const cmp = await superCampaigns.findOneAndUpdate(
          { _id: id, status: { $in: ['active', 'paused'] } },
          { $set: { status: 'rejected', handledAt: Date.now() } },
          { returnDocument: 'before' },
        );
        if (!cmp) fail('done', 409);
        const remRatio = Math.max(0, 1 - (cmp.completed || 0) / Math.max(1, cmp.targetCount || 1));
        const refund = floor2((cmp.budgetUsd || 0) * remRatio);
        if (refund > 0) {
          try {
            await credit({ _id: cmp.uid }, 'super_refund', refund, { ref: `إرجاع حملة مرفوضة ${cmp._id}` }, { earn: false });
          } catch (e) {
            await superCampaigns.updateOne({ _id: id, status: 'rejected' }, { $set: { status: cmp.status }, $unset: { handledAt: '' } }).catch(() => {});
            throw e;
          }
        }
        return { ok: true, refund };
      }
      const nextSt = act === 'pause' ? 'paused' : 'active';
      const r = await superCampaigns.updateOne({ _id: id, status: { $in: ['active', 'paused'] } }, { $set: { status: nextSt } });
      if (!r.matchedCount) fail('done', 409);
      return { ok: true };
    }
    const st = String(b.status || 'all');
    if (!['all', 'active', 'paused', 'completed', 'rejected'].includes(st)) fail('bad_value', 400);
    const limit = Math.min(500, Math.max(1, Number(b.limit) || 200));
    const flt = st === 'all' ? { status: { $ne: 'hold' } } : { status: st };
    const rows = await superCampaigns.find(flt).sort({ at: -1 }).limit(limit).toArray();
    return { campaigns: rows.map(({ _id, ...c }) => ({ id: _id, ...c })) };
  },
  // إعادة ضبط كل البيانات (تجريبي — معطّل افتراضيًا لأنه يمسح قاعدة البيانات بالكامل)
  reset: async () => {
    if (!DEMO_TOOLS) fail('not_found', 404);
    await Promise.all([users, tasksC, promos, settingsC, metaC, crashC, crashBets, treasureC, supportC, cpaC, adImps, superOrders, superVaults, superSquads, superCampaigns, superAuction, superJackpot, superDrops, superPreds, superIdem, superRefunds].map((c) => c.deleteMany({})));
    cfgCache = { at: 0, v: null };
    await seedTasks();
    await seedSuperApp();
    return { ok: true };
  },
};

app.post('/api/admin/:action', limiter('admin', 60, 60000), (req, res, next) => {
  const run = async () => {
    const action = req.params.action, fn = Object.prototype.hasOwnProperty.call(ADMIN, action) ? ADMIN[action] : null;
    if (!fn) fail('not_found', 404);
    if (action !== 'login' && !checkAdmin(req.headers['x-admin-token'])) fail('unauthorized', 401);
    return fn(req.body || {});
  };
  if (req.params.action === 'login') {
    return limiter('adminlogin', 8, 15 * 60000)(req, res, (e) => { if (e) return next(e); run().then((out) => res.json(out), next); });
  }
  run().then((out) => res.json(out), next);
});

// يُركَّب بعد مسار الأدمن حتى لا يمرّ /api/admin عبر التحقق من تيليجرام
app.use('/api', U);

/* ───────────── 404 + معالج الأخطاء (HTTP مناسب + {code,message}) ───────────── */
const MSG = { cpa_pending: 'لم يصل تأكيد إتمام العرض بعد', not_joined: 'لم يتم التحقق من تنفيذ المهمة', ads_pending: 'لم تكتمل مدة الإعلان بعد', ads_wait: 'انتظر قبل الإعلان التالي', not_telegram: 'افتح التطبيق من داخل تيليجرام', bad_session: 'جلسة غير صالحة', expired: 'انتهت الجلسة', banned: 'الحساب محظور', not_found: 'غير موجود', contest_not_met: 'لم تكتمل شروط المسابقة بعد', rate_limited: 'طلبات كثيرة، حاول لاحقًا', bad_value: 'قيمة غير صالحة', bad_request: 'الطلب غير صالح', bad_url: 'يجب استخدام رابط https:// صالح وآمن', bad_address: 'عنوان الدفع أو رقم الحساب غير صالح', below_min: 'المبلغ أقل من الحد الأدنى المطلوب', above_max: 'المبلغ يتجاوز الحد الأقصى المسموح', insufficient: 'رصيدك غير كافٍ لإتمام العملية', forbidden: 'غير مسموح بهذه العملية', duplicate_request: 'تم تنفيذ هذه العملية مسبقاً', already_claimed: 'تم استلام هذه الجائزة مسبقاً', done: 'تمت معالجة هذا الطلب مسبقاً', level_locked: 'لم تصل إلى هذا المستوى بعد', prereq_missing: 'أكمل الخطوات المطلوبة أولاً', drop_expired: 'انتهى وقت هذا العرض الخاطف', drop_sold_out: 'نفدت المقاعد المتاحة لهذا العرض', max_level: 'وصلت إلى أقصى مستوى متاح', bid_too_low: 'يجب أن تكون مزايدتك أعلى من السعر الحالي', auction_ended: 'انتهى المزاد الحالي', nothing_to_claim: 'لا توجد أرباح متاحة للاستلام حالياً', jackpot_full: 'اكتمل صندوق الجائزة العالمية', jackpot_daily_limit: 'وصلت إلى الحد اليومي للمساهمات', jackpot_cooldown: 'انتظر 5 ثوانٍ قبل المساهمة التالية', vault_not_matured: 'لم يحن موعد استحقاق هذه الخزنة بعد', already_unlocked: 'تم تفعيل هذا المسار مسبقاً', conflict: 'تعارض في الطلب، يرجى إعادة المحاولة', request_in_progress: 'الطلب قيد المعالجة حالياً', idempotency_mismatch: 'معرّف الطلب مستخدم لعملية مختلفة' };
app.use((req, res) => res.status(404).json({ success: false, code: 'not_found', message: 'المسار غير موجود' }));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) return res.status(err.status).json({ success: false, code: err.code, message: MSG[err.code] || err.code, ...err.extra });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, code: 'bad_json', message: 'JSON غير صالح' });
  console.error(err);
  res.status(500).json({ success: false, code: 'server_error', message: 'خطأ في الخادم' });
});

module.exports = app; // للتشغيل كدالة serverless (مثل Vercel)

if (require.main === module) {
  app.listen(PORT, () => console.log(`✅ الخادم يعمل على المنفذ ${PORT}`));
  dbReady().then(() => console.log('✅ تم الاتصال بقاعدة البيانات')).catch((e) => console.error('❌ فشل الاتصال بقاعدة البيانات:', e.message));
}
