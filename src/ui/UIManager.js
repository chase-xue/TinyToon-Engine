import { CHARACTERS, GAME_STATES, HERO_CONFIGS, STAGE_CONFIGS } from '../config/constants.js';
import { GameState } from '../core/GameState.js';
import { sfx } from '../core/AudioManager.js';

/**
 * 手游 UI 管理器 (UIManager)
 * 负责启动主大厅、选关、局内 HUD、王者荣耀英雄栏、暂停菜单、复活仪式、通关/失败结算弹窗
 */
export class UIManager {
    constructor() {
        this.callbacks = {};
        this._alertTimer = null;
    }

    bindCallbacks(callbacks) {
        this.callbacks = callbacks;
        this._bindLobbyControls();
        this._bindInGameHUDControls();
        this._bindModalControls();
    }

    _bindLobbyControls() {
        // 选关卡片
        document.querySelectorAll('.lobby-stage-card').forEach(card => {
            const idx = parseInt(card.getAttribute('data-stage'), 10);
            const onPick = (e) => {
                e.preventDefault();
                sfx.init();
                GameState.currentStageIndex = idx;
                this.syncLobbySelection();
            };
            card.addEventListener('click', onPick);
        });

        // 首发英雄卡片
        document.querySelectorAll('.lobby-hero-card').forEach(card => {
            const heroId = parseInt(card.getAttribute('data-hero'), 10);
            const onPick = (e) => {
                e.preventDefault();
                sfx.init();
                GameState.selectedHeroId = heroId;
                this.syncLobbySelection();
            };
            card.addEventListener('click', onPick);
        });

        // 开始冒险主按钮
        const btnStart = document.getElementById('btn-lobby-start');
        if (btnStart) {
            btnStart.onclick = (e) => {
                e.preventDefault();
                sfx.init();
                sfx.startBGM();
                this.syncBgmIcons(true);
                if (this.callbacks.onStartGame) {
                    this.callbacks.onStartGame(GameState.currentStageIndex, GameState.selectedHeroId);
                }
            };
        }

        // 大厅顶部音乐与全屏按钮
        const lobbyBgm = document.getElementById('lobby-btn-bgm');
        if (lobbyBgm) {
            lobbyBgm.onclick = (e) => {
                e.preventDefault();
                const on = sfx.toggleBGM();
                this.syncBgmIcons(on);
            };
        }
        const lobbyFs = document.getElementById('lobby-btn-fs');
        if (lobbyFs) {
            lobbyFs.onclick = (e) => {
                e.preventDefault();
                this.toggleFullscreen();
            };
        }
    }

    _bindInGameHUDControls() {
        // 顶部英雄头像秒切
        document.querySelectorAll('.touch-hero-btn[data-hero]').forEach(btn => {
            const heroId = parseInt(btn.getAttribute('data-hero'), 10);
            const onSwitch = (e) => {
                e.preventDefault();
                if (GameState.mode !== GAME_STATES.PLAYING) return;
                sfx.init();
                if (navigator.vibrate) navigator.vibrate(18);
                if (this.callbacks.onSwitchHero) this.callbacks.onSwitchHero(heroId);
            };
            btn.addEventListener('touchstart', onSwitch, { passive: false });
            btn.addEventListener('click', onSwitch);
        });

        // 局内音乐开关
        const btnBgm = document.getElementById('touch-btn-bgm');
        if (btnBgm) {
            const onToggle = (e) => {
                e.preventDefault();
                const on = sfx.toggleBGM();
                this.syncBgmIcons(on);
            };
            btnBgm.addEventListener('touchstart', onToggle, { passive: false });
            btnBgm.addEventListener('click', onToggle);
        }

        // 局内全屏按钮
        const btnFs = document.getElementById('touch-btn-fs');
        if (btnFs) {
            const onFs = (e) => {
                e.preventDefault();
                this.toggleFullscreen();
            };
            btnFs.addEventListener('touchstart', onFs, { passive: false });
            btnFs.addEventListener('click', onFs);
        }

        // 局内暂停按钮
        const btnPause = document.getElementById('touch-btn-pause');
        if (btnPause) {
            const onPause = (e) => {
                e.preventDefault();
                if (this.callbacks.onTogglePause) this.callbacks.onTogglePause();
            };
            btnPause.addEventListener('touchstart', onPause, { passive: false });
            btnPause.addEventListener('click', onPause);
        }
    }

    _bindModalControls() {
        // 暂停弹窗按钮
        const btnResume = document.getElementById('btn-pause-resume');
        if (btnResume) btnResume.onclick = () => this.callbacks.onResume && this.callbacks.onResume();

        const btnPauseRetry = document.getElementById('btn-pause-retry');
        if (btnPauseRetry) btnPauseRetry.onclick = () => this.callbacks.onRetryStage && this.callbacks.onRetryStage();

        const btnPauseBgm = document.getElementById('btn-pause-bgm');
        if (btnPauseBgm) {
            btnPauseBgm.onclick = () => {
                const on = sfx.toggleBGM();
                this.syncBgmIcons(on);
            };
        }

        const btnPauseLobby = document.getElementById('btn-pause-lobby');
        if (btnPauseLobby) btnPauseLobby.onclick = () => this.callbacks.onReturnLobby && this.callbacks.onReturnLobby();

        // 通关弹窗按钮
        const btnReplay = document.getElementById('btn-replay');
        if (btnReplay) btnReplay.onclick = () => this.callbacks.onRetryStage && this.callbacks.onRetryStage();

        const btnContinue = document.getElementById('btn-continue');
        if (btnContinue) btnContinue.onclick = () => this.callbacks.onNextStage && this.callbacks.onNextStage();

        // 阵亡复活弹窗按钮
        const btnRespawnNow = document.getElementById('btn-respawn-now');
        if (btnRespawnNow) btnRespawnNow.onclick = () => this.callbacks.onReviveNow && this.callbacks.onReviveNow();

        const btnRestartStage = document.getElementById('btn-restart-stage');
        if (btnRestartStage) btnRestartStage.onclick = () => this.callbacks.onRetryStage && this.callbacks.onRetryStage();

        // Game Over 弹窗按钮
        const btnGoRestart = document.getElementById('btn-go-restart');
        if (btnGoRestart) btnGoRestart.onclick = () => this.callbacks.onRestartAll && this.callbacks.onRestartAll();

        const btnGoRevive = document.getElementById('btn-go-revive');
        if (btnGoRevive) btnGoRevive.onclick = () => this.callbacks.onCoinRevive && this.callbacks.onCoinRevive();

        const btnGoLobby = document.getElementById('btn-go-lobby');
        if (btnGoLobby) btnGoLobby.onclick = () => this.callbacks.onReturnLobby && this.callbacks.onReturnLobby();
    }

    toggleFullscreen() {
        const el = document.documentElement;
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
            if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
            else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        } else {
            if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
            else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
    }

    syncBgmIcons(isOn) {
        const icon = isOn ? '🔊' : '🔇';
        const el1 = document.getElementById('touch-bgm-icon');
        if (el1) el1.innerText = icon;
        const el2 = document.getElementById('lobby-bgm-icon');
        if (el2) el2.innerText = icon;
        const el3 = document.getElementById('btn-pause-bgm');
        if (el3) el3.innerText = isOn ? '🔊 关闭背景音乐' : '🔇 开启背景音乐';
    }

    syncLobbySelection() {
        document.querySelectorAll('.lobby-stage-card').forEach(card => {
            const idx = parseInt(card.getAttribute('data-stage'), 10);
            card.classList.toggle('active', idx === GameState.currentStageIndex);
        });
        document.querySelectorAll('.lobby-hero-card').forEach(card => {
            const id = parseInt(card.getAttribute('data-hero'), 10);
            card.classList.toggle('active', id === GameState.selectedHeroId);
        });
        const stageCfg = STAGE_CONFIGS[GameState.currentStageIndex];
        const btnStart = document.getElementById('btn-lobby-start');
        if (btnStart && stageCfg) {
            btnStart.innerText = `▶ 开始冒险 • STAGE ${stageCfg.id} ${stageCfg.name}`;
        }
    }

    showLobby() {
        GameState.mode = GAME_STATES.LOBBY;
        this.hideAllModals();
        const lobby = document.getElementById('lobby-overlay');
        if (lobby) lobby.style.display = 'flex';
        const hud = document.getElementById('hud-container');
        if (hud) hud.style.display = 'none';
        const controls = document.getElementById('mobile-controls-overlay');
        if (controls) controls.style.display = 'none';
        const bossHud = document.getElementById('boss-hud');
        if (bossHud) bossHud.style.display = 'none';
        this.syncLobbySelection();
    }

    showInGameUI() {
        const lobby = document.getElementById('lobby-overlay');
        if (lobby) lobby.style.display = 'none';
        const hud = document.getElementById('hud-container');
        if (hud) hud.style.display = 'flex';
        const controls = document.getElementById('mobile-controls-overlay');
        if (controls) controls.style.display = 'block';
    }

    showPauseModal(show) {
        const modal = document.getElementById('pause-modal');
        if (modal) modal.style.display = show ? 'block' : 'none';
    }

    hideAllModals() {
        ['stage-clear-modal', 'game-over-modal', 'death-modal', 'pause-modal'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
    }

    showAlertBanner(msg, duration = 3000) {
        const b = document.getElementById('banner-alert');
        if (!b) return;
        b.innerText = msg;
        b.style.display = 'block';
        if (this._alertTimer) clearTimeout(this._alertTimer);
        this._alertTimer = setTimeout(() => {
            b.style.display = 'none';
        }, duration);
    }

    syncHeroUI(heroId) {
        const cfg = HERO_CONFIGS[heroId] || HERO_CONFIGS[CHARACTERS.BUSTER];
        document.querySelectorAll('.touch-hero-btn[data-hero]').forEach(el => el.classList.remove('active'));
        const activeBtn = document.getElementById(`touch-hero-${heroId}`);
        if (activeBtn) activeBtn.classList.add('active');

        const skillIconEl = document.getElementById('touch-skill-icon');
        const skillTextEl = document.getElementById('touch-skill-text');
        if (skillIconEl) skillIconEl.innerText = cfg.skillIcon;
        if (skillTextEl) skillTextEl.innerText = cfg.skillName;
    }

    updateBossHUD() {
        const { boss } = GameState;
        const fill = document.getElementById('boss-hp-fill');
        const txt = document.getElementById('boss-hp-text');
        if (fill) fill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
        if (txt) txt.innerText = `HP: ${Math.max(0, boss.hp)}/${boss.maxHp}`;
    }

    updateLivesHUD() {
        const { player } = GameState;
        const livesEl = document.getElementById('hud-lives');
        if (livesEl) livesEl.innerText = `🐰 × ${player.lives}`;

        const box = document.getElementById('hud-hearts-box');
        if (box) {
            box.innerHTML = '';
            const maxHearts = player.maxHp || 3;
            const curHearts = Math.max(0, player.hp !== undefined ? player.hp : 3);
            for (let i = 0; i < maxHearts; i++) {
                const h = document.createElement('div');
                h.className = 'hud-heart';
                if (i >= curHearts) {
                    h.style.opacity = '0.22';
                    h.style.filter = 'grayscale(100%)';
                }
                box.appendChild(h);
            }
        }

        const shieldBadge = document.getElementById('hud-shield-badge');
        if (shieldBadge) {
            if (player.character !== CHARACTERS.BUSTER) {
                const cfg = HERO_CONFIGS[player.character];
                shieldBadge.style.display = 'inline-block';
                shieldBadge.innerText = `🛡️ 替身(${cfg ? cfg.name : '伙伴'})`;
            } else {
                shieldBadge.style.display = 'none';
            }
        }

        const carrotsEl = document.getElementById('hud-carrots');
        if (carrotsEl) carrotsEl.innerText = player.carrots;
        const scoreEl = document.getElementById('hud-score');
        if (scoreEl) scoreEl.innerText = String(player.score).padStart(6, '0');
    }

    triggerStageIntro(stageIdx) {
        const overlay = document.getElementById('stage-intro-overlay');
        const badge = document.getElementById('intro-stage-badge');
        const title = document.getElementById('intro-stage-title');
        const desc = document.getElementById('intro-stage-desc');
        const st = STAGE_CONFIGS[stageIdx];
        if (!st || !overlay) return;

        badge.innerText = st.title;
        title.innerText = st.subtitle;
        desc.innerText = `${st.fullName} • ${st.desc}`;
        overlay.style.display = 'flex';
        overlay.style.opacity = '1';
        sfx.playStageStart();

        setTimeout(() => {
            overlay.style.transition = 'opacity 0.4s ease';
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none';
                overlay.style.opacity = '1';
                overlay.style.transition = '';
            }, 400);
        }, 1500);
    }

    showStageClearModal() {
        GameState.mode = GAME_STATES.STAGE_CLEAR;
        const { player, currentStageIndex } = GameState;
        const m = document.getElementById('stage-clear-modal');
        if (!m) return;
        m.style.display = 'block';
        const st = STAGE_CONFIGS[currentStageIndex];
        const nextSt = STAGE_CONFIGS[currentStageIndex + 1];

        const title = document.getElementById('clear-title');
        const subtitle = document.getElementById('clear-subtitle');
        const nextBtn = document.getElementById('btn-continue');
        if (title) title.innerText = `🎉 STAGE ${currentStageIndex + 1} CLEAR!`;
        if (subtitle) subtitle.innerText = `${st.subtitle} CONQUERED!`;
        if (nextBtn) {
            nextBtn.innerText = nextSt
                ? `🚀 下一关: ${nextSt.name} ➔`
                : '🏆 拯救宇宙！重玩第 1 关 ➔';
        }
        const cEl = document.getElementById('clear-carrots');
        const sEl = document.getElementById('clear-score');
        const lEl = document.getElementById('clear-lives');
        if (cEl) cEl.innerText = player.carrots;
        if (sEl) sEl.innerText = player.score;
        if (lEl) lEl.innerText = player.lives;
    }

    showGameOverModal() {
        GameState.mode = GAME_STATES.GAME_OVER;
        const { player } = GameState;
        const goModal = document.getElementById('game-over-modal');
        if (!goModal) return;
        goModal.style.display = 'block';
        const goCarrots = document.getElementById('go-carrots');
        const goScore = document.getElementById('go-score');
        if (goCarrots) goCarrots.innerText = player.carrots;
        if (goScore) goScore.innerText = player.score;
    }
}

export const ui = new UIManager();
