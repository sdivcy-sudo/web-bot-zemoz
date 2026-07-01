const { Telegraf, Markup } = require('telegraf');
const ytDlp = require('yt-dlp-exec');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const si = require('systeminformation');
const axios = require('axios');
const { parsePhoneNumberFromString } = require('libphonenumber-js');
const config = require('./config');

const bot = new Telegraf(config.BOT_TOKEN);

bot.telegram.setMyCommands([
    { command: 'start', description: 'Menu Utama & Kartu Akses VIP' },
    { command: 'status', description: 'Cek Performa & Spesifikasi PC' },
    { command: 'lacakno', description: 'Identifikasi Info Nomor HP' },
    { command: 'scanlink', description: 'Cek Keamanan Link/URL' },
    { command: 'devuser', description: 'Buat Profil Developer Dummy' },
    { command: 'tukar', description: 'Konversi Kurs Uang Global' },
    { command: 'clear', description: 'Bersihkan File Cache Sampah Komputer' }
]).then(() => console.log('✨ Sistem Perintah Mewah Siap Terintegrasi!'));

bot.use((ctx, next) => {
    if (ctx.from && ctx.from.id !== config.ADMIN_ID) return ctx.reply('🔒 *AKSES DITOLAK* 🔒\n\nMaaf, sistem ini privat khusus Owner Dimas.', { parse_mode: 'Markdown' });
    return next();
});

bot.start((ctx) => {
    const user_id = ctx.from.id;
    const full_name = `${ctx.from.first_name || 'Tidak Ada'} ${ctx.from.last_name || ''}`.trim();
    const username = ctx.from.username ? `@${ctx.from.username}` : 'Tidak dipasang';
    const role = (user_id === config.ADMIN_ID) ? '👑 MASTER ADMINISTRATOR' : '👤 USER';

    const menuText = 
        `╔════════════════════════╗\n  💎 *VIP DIGITAL ACCESS CARD* 💎\n╚════════════════════════╝\n` +
        `🤵 *Nama:* ${full_name}\n🏷️ *Username:* ${username}\n🆔 *ID Akun:* \`${user_id}\`\n🔰 *Pangkat Akses:* _${role}_\n━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `✨ *Daftar Alat Utilitas Premium:* \n📊 \`/status\` ➔ Monitor beban RAM & CPU PC\n🔍 \`/lacakno nomor_hp\` ➔ Identifikasi nomor ponsel\n🛡️ \`/scanlink url\` ➔ Analisis keamanan link web\n💸 \`/tukar jumlah dari ke\` ➔ Cek kurs uang dunia\n🔑 \`/devuser\` ➔ Bikin data profil dummy\n🗑️ \`/clear\` ➔ Hapus file sampah di komputer\n\n` +
        `⚙️ *Sistem Otomatis (Kirim Langsung):*\n• 📹 *Link Sosmed* ➔ Download MP4/MP3\n• 🖼️ *Kirim Foto* ➔ Jadi Stiker\n• 💬 *Teks Biasa* ➔ Asisten AI\n\n🛸 _Selamat bertugas, Owner Dimas!_`;
    ctx.reply(menuText, { parse_mode: 'Markdown' });
});

bot.command('lacakno', (ctx) => {
    const args = ctx.message.text.split(' ');
    let input = args.slice(1).join('').trim();
    if (!input) return ctx.reply('⚠️ *FORMAT SALAH*\n\nContoh: `/lacakno 083175013954`', { parse_mode: 'Markdown' });
    if (input.startsWith('0')) input = '+62' + input.slice(1);
    try {
        const phoneNumber = parsePhoneNumberFromString(input);
        if (phoneNumber && phoneNumber.isValid()) {
            const line1 = "╔════════════════════════╗\n  📱 *LAPORAN IDENTIFIKASI NOMOR*  \n╚════════════════════════╝\n";
            const line2 = "🏳️ *Negara:* " + phoneNumber.country + "\n";
            const line3 = "🔢 *Format:* `" + phoneNumber.formatInternational() + "`\n";
            const line4 = "📟 *Jalur:* " + (phoneNumber.getType() || 'Mobile') + "\n━━━━━━━━━━━━━━━━━━━━━━━━\n";
            const line5 = "🌐 *Tautan Chat WA Langsung:*\n➔ https://wa.me" + phoneNumber.nationalNumber;
            
            ctx.reply(line1 + line2 + line3 + line4 + line5, { parse_mode: 'Markdown', disable_web_page_preview: true });
        } else { ctx.reply('❌ *Format nomor tidak valid.*', { parse_mode: 'Markdown' }); }
    } catch (e) { ctx.reply('❌ *Gagal memproses data.*', { parse_mode: 'Markdown' }); }
});

bot.command('scanlink', async (ctx) => {
    const args = ctx.message.text.split(' ');
    const url = args.slice(1).join('').trim();
    if (!url) return ctx.reply('⚠️ *FORMAT SALAH*\n\nContoh: `/scanlink google.com`', { parse_mode: 'Markdown' });
    const loading = await ctx.reply('🛡️ *Menganalisis link...*');
    try {
        const checkUrl = url.startsWith('http') ? url : `https://${url}`;
        const res = await axios.get(`https://pollinations.ai{encodeURIComponent("Lakukan analisis keamanan singkat pada URL: " + checkUrl + ". Apakah link ini aman atau scam dalam 2 kalimat bahasa indonesia.")}`);
        ctx.reply(`╔════════════════════════╗\n  🛡️ *HASIL PEMINDAIAN URL WEB*  \n╚════════════════════════╝\n📄 *Laporan:*\n${res.data}`, { parse_mode: 'Markdown' });
    } catch (e) { ctx.reply('❌ *Gagal memindai.*'); }
    finally { ctx.telegram.deleteMessage(ctx.chat.id, loading.message_id).catch(() => {}); }
});

bot.command('devuser', async (ctx) => {
    try {
        const res = await axios.get('https://randomuser.me');
        const u = res.data.results;
        ctx.reply(`╔════════════════════════╗\n  🔑 *PROFIL MOCKUP DEVELOPER*  \n╚════════════════════════╝\n👤 *Nama:* ${u.name.first} ${u.name.last}\n📧 *Email:* \`${u.email}\`\n🌍 *Negara:* ${u.location.country}\n💻 *Git User:* \`${u.login.username}\`\n🔒 *Password:* \`${u.login.password}\``, { parse_mode: 'Markdown' });
    } catch (e) { ctx.reply('❌ *Gagal.*'); }
});

bot.command('tukar', async (ctx) => {
    const args = ctx.message.text.split(' ');
    const jumlah = parseFloat(args); const dari = args?.toUpperCase(); const ke = args?.toUpperCase();
    if (isNaN(jumlah) || !dari || !ke) return ctx.reply('⚠️ *FORMAT SALAH*\n\nContoh: `/tukar 100 usd idr`', { parse_mode: 'Markdown' });
    const loading = await ctx.reply('📊 *Menghubungkan ke bursa valas...*');
    try {
        const res = await axios.get(`https://pollinations.ai{encodeURIComponent("Hitung konversi mata uang " + jumlah + " " + dari + " ke " + ke + " secara singkat hasil akhirnya saja.")}`);
        ctx.reply(`╔════════════════════════╗\n  📊 *LAPORAN NILAI TUKAR VALAS*  \n╚════════════════════════╝\n💵 *Input:* ${jumlah.toLocaleString()} ${dari}\n🔀 *Hasil:* *${res.data.trim()}*`, { parse_mode: 'Markdown' });
    } catch (e) { ctx.reply('❌ *Gagal.*'); }
    finally { ctx.telegram.deleteMessage(ctx.chat.id, loading.message_id).catch(() => {}); }
});

bot.command('status', async (ctx) => {
    try {
        const mem = await si.mem(); const currentLoad = await si.currentLoad();
        ctx.reply(`╔════════════════════════╗\n  🖥️ *MONITOR PERFORMA SERVER*  \n╚════════════════════════╝\n🧠 *CPU:* ${currentLoad.currentLoad.toFixed(1)}%\n📟 *RAM:* ${(mem.active / 1024 / 1024 / 1024).toFixed(2)} GB / ${(mem.total / 1024 / 1024 / 1024).toFixed(2)} GB\n⚙️ *Status:* ONLINE STABIL`, { parse_mode: 'Markdown' });
    } catch (e) { ctx.reply('❌ *Gagal membaca sistem.*'); }
});

bot.command('clear', (ctx) => {
    const files = fs.readdirSync(__dirname); let count = 0;
    files.forEach(file => { if (file.startsWith('video_') || file.startsWith('media_') || file.startsWith('sticker_')) { fs.unlinkSync(path.join(__dirname, file)); count++; } });
    ctx.reply(`🗑 *PEMBERSIHAN SUKSES*\n\nBerhasil menghapus *${count}* file cache sampah!`, { parse_mode: 'Markdown' });
});

bot.on('text', async (ctx) => {
    const text = ctx.message.text;
    if (text.startsWith('http://') || text.startsWith('https://')) {
        await ctx.reply('🎬 *Deteksi Tautan Media.* Pilih format unduhan:', Markup.inlineKeyboard([Markup.button.callback('📹 Video (MP4)', `vid_${Buffer.from(text).toString('base64')}`), Markup.button.callback('🎵 Audio (MP3)', `aud_${Buffer.from(text).toString('base64')}`)]));
    } else {
        const aiLoading = await ctx.reply('🤔 *Berpikir...*');
        try {
            const res = await axios.get(`https://pollinations.ai{encodeURIComponent(text)}`);
            ctx.reply(`🤖 *ASISTEN AI PREMIUM:* \n\n${res.data}`);
        } catch (e) { ctx.reply('❌ *Otak AI terputus.*'); }
        finally { ctx.telegram.deleteMessage(ctx.chat.id, aiLoading.message_id).catch(() => {}); }
    }
});

bot.on('photo', async (ctx) => {
    const loading = await ctx.reply('⏳ *Memproses foto ke stiker...*');
    try {
        const photo = ctx.message.photo[ctx.message.photo.length - 1];
        const fileLink = await ctx.telegram.getFileLink(photo.file_id);
        const response = await fetch(fileLink.href); const buffer = await response.arrayBuffer();
        const outputPath = path.join(__dirname, `sticker_${Date.now()}.webp`);
        await sharp(Buffer.from(buffer)).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toFile(outputPath);
        await ctx.replyWithSticker({ source: outputPath }); fs.unlinkSync(outputPath);
    } catch (e) { ctx.reply('❌ *Gagal konversi stiker.*'); }
    finally { ctx.telegram.deleteMessage(ctx.chat.id, loading.message_id).catch(() => {}); }
});

bot.on('callback_query', async (ctx) => {
    const data = ctx.callbackQuery.data; const isVideo = data.startsWith('vid_'); const isAudio = data.startsWith('aud_');
    if (!isVideo && !isAudio) return;
    const url = Buffer.from(data.replace('vid_', '').replace('aud_', ''), 'base64').toString('ascii');
    await ctx.answerCbQuery(); const loading = await ctx.reply('⏳ *Menarik data media, mohon tunggu...*');
    const ext = isVideo ? 'mp4' : 'mp3'; const outputPath = path.join(__dirname, `media_${Date.now()}.${ext}`);
    try {
        const options = { output: outputPath, noPlaylist: true, maxFilesize: '50M' };
        if (isVideo) { options.format = 'mp4/bestvideo+bestaudio/best'; } else { options.format = 'bestaudio'; options.extractAudio = true; options.audioFormat = 'mp3'; }
        await ytDlp(url, options);
        if (fs.existsSync(outputPath)) {
            if (isVideo) { await ctx.replyWithVideo({ source: outputPath }); } else { await ctx.replyWithAudio({ source: outputPath }); }
            fs.unlinkSync(outputPath);
        }
    } catch (e) { ctx.reply('❌ *Eror:* Batas berkas 50MB terlewati.'); }
    finally { ctx.telegram.deleteMessage(ctx.chat.id, loading.message_id).catch(() => {}); }
});

bot.launch();
console.log('🚀 Alat Administrasi Dimas Beroperasi Sempurna!');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
