// ─── Optional Voice Adhan Player (Railway-safe lazy loader) ─
// Plays adhan.mp3 in a server's selected voice channel when prayer arrives.
// Uses @discordjs/voice + @snazzah/davey + ffmpeg-static (optionalDependencies).
const fs = require('fs');
const path = require('path');

const ADHAN_FILE = path.join(__dirname, 'adhan.mp3');

function loadVoiceDeps() {
    try {
        const voice = require('@discordjs/voice');
        let ffmpegPath = null;
        try { ffmpegPath = require('ffmpeg-static'); } catch {}
        if (ffmpegPath && !process.env.FFMPEG_PATH) {
            process.env.FFMPEG_PATH = ffmpegPath;
        }
        return { voice, ffmpegPath, available: true };
    } catch {
        return { voice: null, ffmpegPath: null, available: false };
    }
}

function createVoiceAdhanManager({ client }) {
    const deps = loadVoiceDeps();
    const activePlayers = new Map(); // guildId -> { connection, player }

    function isAvailable() {
        return deps.available;
    }

    function hasAudioFile() {
        return fs.existsSync(ADHAN_FILE);
    }

    function stopInGuild(guildId) {
        const active = activePlayers.get(guildId);
        if (!active) return false;
        try { active.player?.stop(); } catch {}
        try { active.connection?.destroy(); } catch {}
        activePlayers.delete(guildId);
        return true;
    }

    async function playAdhanInChannel(voiceChannel) {
        if (!deps.available) {
            return {
                ok: false,
                reason: 'ميزة الصوت تحتاج حزمة @discordjs/voice و @snazzah/davey (مضافة في optionalDependencies — أعد النشر على Railway).',
            };
        }
        if (!voiceChannel || !voiceChannel.guild) {
            return { ok: false, reason: 'لم يتم العثور على الروم الصوتي.' };
        }
        if (!hasAudioFile()) {
            return { ok: false, reason: 'ضع ملف adhan.mp3 في مجلد البوت لتشغيل الأذان الصوتي.' };
        }

        const guildId = voiceChannel.guild.id;
        stopInGuild(guildId);

        const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, entersState, VoiceConnectionStatus } = deps.voice;

        try {
            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId,
                adapterCreator: voiceChannel.guild.voiceAdapterCreator,
                selfDeaf: true,
            });

            await entersState(connection, VoiceConnectionStatus.Ready, 12_000);

            const player = createAudioPlayer();
            const resource = createAudioResource(ADHAN_FILE);
            connection.subscribe(player);
            player.play(resource);

            activePlayers.set(guildId, { connection, player });

            const cleanup = () => {
                if (activePlayers.get(guildId)?.connection === connection) {
                    stopInGuild(guildId);
                }
            };
            player.once(AudioPlayerStatus.Idle, cleanup);
            player.once('error', (err) => {
                console.error(`❌ خطأ مشغل الأذان (${voiceChannel.guild.name}):`, err.message);
                cleanup();
            });
            // Safety max disconnect after 6 minutes
            setTimeout(cleanup, 6 * 60 * 1000).unref?.();

            console.log(`🔊 بدأ الأذان الصوتي في ${voiceChannel.guild.name} / #${voiceChannel.name}`);
            return { ok: true };
        } catch (err) {
            stopInGuild(guildId);
            console.error(`❌ تعذر دخول الروم الصوتي في ${voiceChannel.guild.name}:`, err.message);
            return { ok: false, reason: err.message };
        }
    }

    async function resolveVoiceChannel(channelId) {
        if (!channelId) return null;
        try {
            return client.channels.cache.get(channelId) || await client.channels.fetch(channelId);
        } catch {
            return null;
        }
    }

    return {
        isAvailable,
        hasAudioFile,
        stopInGuild,
        playAdhanInChannel,
        resolveVoiceChannel,
        isPlaying: (guildId) => activePlayers.has(guildId),
    };
}

module.exports = { createVoiceAdhanManager };
