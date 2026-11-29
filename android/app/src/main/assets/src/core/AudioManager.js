/**
 * 音频引擎 (AudioManager)
 * 纯 Web Audio API 零外部音频文件依赖，支持即时互动音效与经典 8-bit/16-bit BGM
 */
class AudioManager {
    constructor() {
        this.ctx = null;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.step = 0;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    playJump() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(650, now + 0.15);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.15);
    }

    playStomp() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.12);
    }

    playSlide() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.18);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.18);
    }

    playSkid() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.14);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.14);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.14);
    }

    playHurt() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.22);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.22);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.22);
    }

    playVictory() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [523, 659, 784, 1046, 784, 1046].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.09);
            gain.gain.setValueAtTime(0.2, now + idx * 0.09);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.16);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.09); osc.stop(now + idx * 0.09 + 0.16);
        });
    }

    playCarrot() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [1046, 1318, 1568].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + idx * 0.04);
            gain.gain.setValueAtTime(0.2, now + idx * 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.08);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.04); osc.stop(now + idx * 0.04 + 0.08);
        });
    }

    playMorph() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [523, 659, 784, 1046, 1318].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.035);
            gain.gain.setValueAtTime(0.22, now + idx * 0.035);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + 0.08);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.035); osc.stop(now + idx * 0.035 + 0.08);
        });
    }

    playTornado() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(360, now + 0.1);
        osc.frequency.linearRampToValueAtTime(140, now + 0.2);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.2);
    }

    playFlap() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(540, now + 0.08);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.08);
    }

    playClaw() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(650, now);
        osc.frequency.linearRampToValueAtTime(220, now + 0.12);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.12);
    }

    playShatter() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [180, 140, 95].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(f, now + idx * 0.03);
            gain.gain.setValueAtTime(0.3, now + idx * 0.03);
            gain.gain.linearRampToValueAtTime(0.01, now + idx * 0.03 + 0.09);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.03); osc.stop(now + idx * 0.03 + 0.09);
        });
    }

    playDeath() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.6);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.6);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.6);
        [370, 349, 330, 262].forEach((f, idx) => {
            const tOsc = this.ctx.createOscillator();
            const tGain = this.ctx.createGain();
            tOsc.type = 'triangle';
            tOsc.frequency.setValueAtTime(f, now + 0.12 + idx * 0.16);
            tGain.gain.setValueAtTime(0.2, now + 0.12 + idx * 0.16);
            tGain.gain.linearRampToValueAtTime(0.01, now + 0.12 + idx * 0.16 + 0.2);
            tOsc.connect(tGain); tGain.connect(this.ctx.destination);
            tOsc.start(now + 0.12 + idx * 0.16); tOsc.stop(now + 0.12 + idx * 0.16 + 0.2);
        });
    }

    playStageStart() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [523, 659, 784, 1046].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.08);
            gain.gain.setValueAtTime(0.24, now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.16);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.08); osc.stop(now + idx * 0.08 + 0.16);
        });
    }

    playRespawn() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [659, 784, 988, 1175, 1318].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + idx * 0.06);
            gain.gain.setValueAtTime(0.2, now + idx * 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.12);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.06); osc.stop(now + idx * 0.06 + 0.12);
        });
    }

    playBossHit() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.22);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.22);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.22);
    }

    playLaser() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.16);
        gain.gain.setValueAtTime(0.26, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.16);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(now); osc.stop(now + 0.16);
    }

    playBell() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [880, 1175, 1760].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + idx * 0.04);
            gain.gain.setValueAtTime(0.25, now + idx * 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.45);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.04); osc.stop(now + idx * 0.04 + 0.45);
        });
    }

    startBGM() {
        if (this.bgmPlaying) return true;
        return this.toggleBGM();
    }

    stopBGM() {
        if (!this.bgmPlaying) return false;
        return this.toggleBGM();
    }

    toggleBGM() {
        this.init();
        if (this.bgmPlaying) {
            clearInterval(this.bgmTimer);
            this.bgmTimer = null;
            this.bgmPlaying = false;
            return false;
        }
        this.bgmPlaying = true;
        this.step = 0;
        const melody = [
            392, 0, 440, 0, 493, 0, 523, 0, 587, 523, 493, 440, 392, 0, 329, 0,
            392, 0, 440, 0, 493, 0, 523, 0, 659, 587, 523, 493, 587, 0, 0, 0,
            440, 0, 493, 0, 523, 0, 587, 0, 659, 587, 523, 440, 392, 0, 349, 0,
            329, 0, 349, 0, 392, 0, 440, 0, 523, 0, 440, 0, 392, 0, 0, 0
        ];
        const bass = [
            196, 196, 220, 220, 246, 246, 261, 261, 293, 293, 246, 246, 196, 196, 164, 164,
            196, 196, 220, 220, 246, 246, 261, 261, 329, 329, 293, 293, 293, 293, 196, 196,
            220, 220, 246, 246, 261, 261, 293, 293, 329, 329, 261, 261, 196, 196, 174, 174,
            164, 164, 174, 174, 196, 196, 220, 220, 261, 261, 220, 220, 196, 196, 196, 196
        ];
        this.bgmTimer = setInterval(() => {
            if (!this.bgmPlaying || !this.ctx) return;
            const now = this.ctx.currentTime;
            const mFreq = melody[this.step % melody.length];
            const bFreq = bass[this.step % bass.length];
            if (mFreq > 0) {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(mFreq, now);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
                osc.connect(gain); gain.connect(this.ctx.destination);
                osc.start(now); osc.stop(now + 0.14);
            }
            if (bFreq > 0) {
                const bOsc = this.ctx.createOscillator();
                const bGain = this.ctx.createGain();
                bOsc.type = 'sine';
                bOsc.frequency.setValueAtTime(bFreq / 2, now);
                bGain.gain.setValueAtTime(0.18, now);
                bGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                bOsc.connect(bGain); bGain.connect(this.ctx.destination);
                bOsc.start(now); bOsc.stop(now + 0.15);
            }
            this.step++;
        }, 115);
        return true;
    }
}

export const sfx = new AudioManager();
