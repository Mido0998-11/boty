const { Telegraf, Markup } = require('telegraf');
const axios = require('axios');
const fs = require('fs');
const express = require('express');

// ==========================================
// 🔱 نظام السيادة العالمي - المطور ويزي 🔱
// ==========================================
const TOKEN = '8138541463:AAFL1LiWzzMZo8SCNubLSvCRrKqTqcEpcJo';
const ADMIN_ID = 5791865678;
const CHANNEL_USER = 'wizzy_dv_sd'; 
const DB_FILE = './wizzy_imperial_v17.json';

const bot = new Telegraf(TOKEN);

// --- 🛡️ إدارة قاعدة البيانات الاستراتيجية ---
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: {}, global_stats: { searches: 0 } }));
}
const getData = () => JSON.parse(fs.readFileSync(DB_FILE));
const saveData = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

let userMode = {}; // لحفظ وضع الرادار الحالي

// --- ⚙️ المحرك الداخلي (Port 7860) ---
const app = express();
app.get('/', (req, res) => res.send('🔱 Wizzy Imperial Core V17: ACTIVE 🔱'));
app.listen(7860);

// --- 🔱 ثوابت الأزرار الملكية ---
const B_ANIME = '🔍 قنص أنمي';
const B_MANGA = '📚 قنص مانجا';
const B_CHAR = '👤 قنص شخصية';
const B_TREND = '🔥 أنميات الموسم';
const B_TOP_C = '🏆 توب الشخصيات';
const B_TOP_M = '📖 توب مانجا';
const B_PROFILE = '🏰 ملفي الملكي';
const B_RANDOM = '🎲 اقتراح ملكي';

const mainMenu = Markup.keyboard([
    [B_ANIME, B_MANGA],
    [B_CHAR, B_TOP_C],
    [B_TREND, B_TOP_M],
    [B_PROFILE, B_RANDOM]
]).resize();

// --- 🛡️ نظام الحماية والترقية ---
async function isSub(ctx) {
    if (ctx.from.id === ADMIN_ID) return true;
    try {
        const m = await ctx.telegram.getChatMember(`@${CHANNEL_USER}`, ctx.from.id);
        return ['member', 'administrator', 'creator'].includes(m.status);
    } catch (e) { return false; }
}

function getRankInfo(xp) {
    let rank = 'مواطن ملكي 🌱';
    let bar = '░░░░░░░░░░';
    if (xp >= 500) { rank = 'محارب سايان 🔥'; bar = '▓▓░░░░░░░░'; }
    if (xp >= 1500) { rank = 'قائد أسطول 🛡️'; bar = '▓▓▓▓▓░░░░░'; }
    if (xp >= 4000) { rank = 'إمبراطور السيادة 👑'; bar = '▓▓▓▓▓▓▓▓▓▓'; }
    return { rank, bar };
}

// --- 🏠 البداية والترحيب ---
bot.start(async (ctx) => {
    let db = getData();
    if (!db.users[ctx.from.id]) {
        db.users[ctx.from.id] = { name: ctx.from.first_name, xp: 0, searches: 0 };
        saveData(db);
    }
    
    if (!(await isSub(ctx))) {
        return ctx.replyWithMarkdown(`⚠️ **الوصول مرفوض! القلعة مؤمنة.**\n\nيجب عليك الاشتراك في قناة السيادة أولاً لتفعيل الترسانة.\n\nبعد الاشتراك، اضغط /start مرة أخرى.`,
            Markup.inlineKeyboard([[Markup.button.url('انضم للسيادة 👑', `https://t.me/${CHANNEL_USER}`)]])
        );
    }
    
    ctx.replyWithMarkdown(`🏯 **أهلاً بك في رحاب "ترسانة ويزي" (الإصدار V17 الشامل)**\n\nتم تفعيل كافة محركات البحث الاستخباراتية بنجاح. استخدم الأزرار بالأسفل لبدء العمل.`, mainMenu);
});

// --- ⚙️ التحكم في أوضاع البحث ---
bot.hears(B_ANIME, (ctx) => { userMode[ctx.from.id] = 'anime'; ctx.reply('🔍 أرسل اسم الأنمي بالإنجليزي الآن:'); });
bot.hears(B_MANGA, (ctx) => { userMode[ctx.from.id] = 'manga'; ctx.reply('📚 أرسل اسم المانجا أو المانهوا:'); });
bot.hears(B_CHAR, (ctx) => { userMode[ctx.from.id] = 'char'; ctx.reply('👤 أرسل اسم الشخصية بالإنجليزي (مثل: Madara Uchiha):'); });

bot.hears(B_PROFILE, (ctx) => {
    const db = getData();
    const u = db.users[ctx.from.id] || { xp: 0, searches: 0 };
    const r = getRankInfo(u.xp);
    ctx.replyWithMarkdown(`🏰 **سجل السيادة الملكي:**\n\n📜 الرتبة: \`${r.rank}\`\n✨ الخبرة: \`${u.xp} XP\`\n📊 التقدم: \`[${r.bar}]\` \n🔍 عمليات القنص: \`${u.searches}\`\n\n🛡️ الحالة: \`مفعل بنظام ويزي\``);
});

bot.hears(B_TREND, async (ctx) => {
    const load = await ctx.reply('⏳ جاري قنص أنميات الموسم...');
    try {
        const res = await axios.get('https://api.jikan.moe/v4/seasons/now?limit=5');
        let txt = `🔥 **أبرز أنميات الموسم الحالي:**\n\n`;
        res.data.data.forEach((a, i) => txt += `${i+1}. *${a.title}* (⭐ ${a.score || '7.5'})\n`);
        ctx.replyWithMarkdown(txt);
    } catch (e) { ctx.reply('⚠️ عطل مؤقت.'); }
    finally { ctx.deleteMessage(load.message_id).catch(() => {}); }
});

bot.hears(B_TOP_C, async (ctx) => {
    const load = await ctx.reply('🏆 جاري جلب نخبة الشخصيات...');
    try {
        const res = await axios.get('https://api.jikan.moe/v4/top/characters?limit=5');
        let txt = `🏆 **الشخصيات الأكثر شعبية عالمياً:**\n\n`;
        res.data.data.forEach((a, i) => txt += `${i+1}. *${a.name}* (❤️ ${a.favorites})\n`);
        ctx.replyWithMarkdown(txt);
    } catch (e) { ctx.reply('⚠️ عطل مؤقت.'); }
    finally { ctx.deleteMessage(load.message_id).catch(() => {}); }
});

bot.hears(B_RANDOM, async (ctx) => {
    const load = await ctx.reply('🎲 جاري اختيار اقتراح ملكي...');
    try {
        const res = await axios.get('https://api.jikan.moe/v4/random/anime');
        const a = res.data.data;
        await ctx.sendPhoto(a.images.jpg.large_image_url, { 
            caption: `🎲 **اقتراح اليوم:** \`${a.title}\`\n⭐ **التقييم:** \`${a.score || '7.5'}\``,
            ...Markup.inlineKeyboard([[Markup.button.url('🎬 مشاهدة الآن', `https://witanime.pics/?s=${encodeURIComponent(a.title)}`)]])
        });
    } catch (e) { ctx.reply('⚠️ حاول مجدداً.'); }
    finally { ctx.deleteMessage(load.message_id).catch(() => {}); }
});

bot.hears('🔱 قناة السيادة', (ctx) => ctx.replyWithMarkdown(`🔱 **المصدر الرسمي:**`, Markup.inlineKeyboard([[Markup.button.url('دخول القلعة 🏰', `https://t.me/${CHANNEL_USER}`)]])));

// ==========================================
// 🔍 المحرك الشامل (قنص الأنمي والمانجا والشخصيات)
// ==========================================
bot.on('text', async (ctx) => {
    const text = ctx.message.text;
    const reserved = [B_ANIME, B_MANGA, B_CHAR, B_TREND, B_TOP_C, B_TOP_M, B_PROFILE, B_RANDOM, '🔱 قناة السيادة'];
    if (reserved.includes(text) || text.startsWith('/')) return;
    if (!(await isSub(ctx))) return;

    const mode = userMode[ctx.from.id] || 'anime';
    const load = await ctx.reply(`🚀 جاري القنص في وضع (${mode})...`);

    try {
        // تحسين رادار الشخصيات ليكون أكثر دقة (اختيار الأكثر شعبية)
        let apiUrl = `https://api.jikan.moe/v4/${mode === 'char' ? 'characters' : mode}?q=${encodeURIComponent(text)}&limit=5`;
        if (mode === 'char') apiUrl += '&order_by=favorites&sort=desc';

        const res = await axios.get(apiUrl);
        const results = res.data.data;

        if (results && results.length > 0) {
            const a = results[0]; // الشخصية الأكثر دقة

            let db = getData();
            if (db.users[ctx.from.id]) {
                db.users[ctx.from.id].xp += 50;
                db.users[ctx.from.id].searches += 1;
                saveData(db);
            }

            if (mode === 'char') {
                const charCap = `👤 **الشخصية:** \`${a.name}\`\n🇯🇵 **الاسم الياباني:** \`${a.name_kanji || '??'}\`\n❤️ **المعجبين:** \`${a.favorites}\`\n\n📜 **نبذة:** ${a.about ? a.about.substring(0, 500).replace(/\n/g, ' ') + '...' : 'لا يوجد وصف.'}`;
                await ctx.sendPhoto(a.images.jpg.image_url, { caption: charCap });
            } else {
                const isAnime = mode === 'anime';
                const cap = `🏯 **الاسم:** \`${a.title}\`\n⭐ **التقييم:** \`${a.score || '7.5'}\`\n🎭 **التصنيف:** \`${a.genres.map(g => g.name).join(', ')}\`\n🎞️ **${isAnime ? 'الحلقات' : 'الفصول'}:** \`${isAnime ? a.episodes || '??' : a.chapters || '??'}\`\n📌 **الحالة:** \`${a.status}\`\n\n📖 **القصة:** ${a.synopsis ? a.synopsis.substring(0, 300).replace(/\n/g, ' ') + '...' : 'لا يوجد وصف.'}\n\n🎁 حصلت على +50 XP!`;
                
                const url = isAnime ? `https://witanime.pics/?s=${encodeURIComponent(a.title)}` : `https://mangadex.org/search?q=${encodeURIComponent(a.title)}`;
                let btns = [[Markup.button.url(isAnime ? '🎬 مشاهدة الآن' : '📖 قراءة الآن', url)]];
                if (isAnime && a.trailer && a.trailer.url) btns.push([Markup.button.url('📺 الإعلان الرسمي', a.trailer.url)]);

                await ctx.sendPhoto(a.images.jpg.large_image_url, { caption: cap, ...Markup.inlineKeyboard(btns) });
            }
        } else { ctx.reply('❌ لم أجد نتائج بدقة، تأكد من كتابة الاسم بالإنجليزي الصحيح.'); }
    } catch (e) { ctx.reply('⚠️ عطل مؤقت في المحرك، حاول مرة أخرى.'); }
    finally { ctx.deleteMessage(load.message_id).catch(() => {}); }
});

bot.launch();
console.log("✅ الإمبراطورية العظمى V17 متصلة!");
