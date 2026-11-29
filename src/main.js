import { CHARACTERS, GAME_STATES, STAGE_CONFIGS } from './config/constants.js';
import { GameState, clearAllInputs } from './core/GameState.js';
import { sfx } from './core/AudioManager.js';
import { ViewportManager } from './core/ViewportManager.js';
import { InputManager } from './core/InputManager.js';
import { STAGE_BUILDERS } from './gameplay/StageBuilder.js';
import {
    executeInPlaceRevival,
    switchChar,
    triggerCharacterSkill,
    triggerJump
} from './gameplay/HeroController.js';
import { updatePhysics } from './gameplay/PhysicsSystem.js';
import { renderGame } from './gameplay/RenderEngine.js';
import { ui } from './ui/UIManager.js';

/**
 * 游戏主入口与状态机控制器 (Main Game Application)
 * 管理 LOBBY -> PLAYING -> PAUSED -> STAGE_CLEAR / GAME_OVER 生命周期与 60FPS 主循环
 */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const viewport = new ViewportManager(canvas, ctx);

function loadStage(stageIdx, heroId = null) {
    GameState.currentStageIndex = stageIdx;
    const st = STAGE_CONFIGS[stageIdx];
    const p = GameState.player;

    clearAllInputs();
    ui.hideAllModals();
    ui.showInGameUI();

    const hudStage = document.getElementById('hud-stage');
    if (hudStage) hudStage.innerText = st.id;

    const bossHud = document.getElementById('boss-hud');
    if (bossHud) bossHud.style.display = st.isBoss ? 'flex' : 'none';

    if (GameState.deathCountdownTimer) {
        clearInterval(GameState.deathCountdownTimer);
        GameState.deathCountdownTimer = null;
    }

    p.checkpointX = 80; p.checkpointY = 368;
    p.lastSafeX = 80; p.lastSafeY = 368;
    p.deathX = 80; p.deathY = 368;
    p.respawnTargetX = 80; p.respawnTargetY = 368;
    p.inDeathCeremony = false;

    p.x = 80; p.y = 368;
    p.vx = 0; p.vy = 0;
    p.isDying = false;
    p.isRespawning = false;
    p.deathTimer = 0;
    p.deathRot = 0;
    p.comicText = '';
    p.isSliding = false;
    p.isCrouching = false;
    p.furrballClimbing = false;
    p.furrballPounceTimer = 0;
    p.dizzySpinTimer = 0;
    p.dizzyStunTimer = 0;
    p.pluckyGliding = false;
    p.stageClear = false;
    p.hasHeart = true;
    p.hp = 3;
    p.maxHp = 3;
    p.invincibleTimer = 90;
    GameState.cameraX = 0;

    GameState.boss.active = !!st.isBoss;
    GameState.boss.bullets = [];

    const clearTarget = document.getElementById('clear-target-carrots');
    if (clearTarget) clearTarget.innerText = st.targetCarrots || 45;

    if (heroId !== null) {
        switchChar(heroId, true);
    }

    STAGE_BUILDERS[stageIdx]();
    GameState.mode = GAME_STATES.PLAYING;
    ui.updateLivesHUD();
    ui.triggerStageIntro(stageIdx);
}

function restartGameFromStage1() {
    const p = GameState.player;
    p.lives = 3;
    p.hp = 3;
    p.maxHp = 3;
    p.score = 0;
    p.carrots = 0;
    p.hasHeart = true;
    loadStage(0, CHARACTERS.BUSTER);
}

function retryCurrentStage() {
    if (GameState.deathCountdownTimer) {
        clearInterval(GameState.deathCountdownTimer);
        GameState.deathCountdownTimer = null;
    }
    GameState.player.inDeathCeremony = false;
    loadStage(GameState.currentStageIndex, CHARACTERS.BUSTER);
}

function nextStage() {
    if (GameState.currentStageIndex < STAGE_CONFIGS.length - 1) {
        loadStage(GameState.currentStageIndex + 1);
    } else {
        restartGameFromStage1();
    }
}

function togglePause() {
    if (GameState.mode === GAME_STATES.PLAYING) {
        GameState.mode = GAME_STATES.PAUSED;
        clearAllInputs();
        ui.showPauseModal(true);
    } else if (GameState.mode === GAME_STATES.PAUSED) {
        GameState.mode = GAME_STATES.PLAYING;
        ui.showPauseModal(false);
    }
}

function returnToLobby() {
    if (GameState.deathCountdownTimer) {
        clearInterval(GameState.deathCountdownTimer);
        GameState.deathCountdownTimer = null;
    }
    clearAllInputs();
    STAGE_BUILDERS[0]();
    GameState.cameraX = 0;
    ui.showLobby();
}

// 初始化输入系统
const input = new InputManager({
    onJump: triggerJump,
    onSkill: triggerCharacterSkill,
    onSwitchHero: (id) => switchChar(id),
    onTogglePause: togglePause
});

// 绑定 UI 回调
ui.bindCallbacks({
    onStartGame: (stageIdx, heroId) => {
        const p = GameState.player;
        p.lives = 3;
        p.hp = 3;
        p.score = 0;
        p.carrots = 0;
        loadStage(stageIdx, heroId);
    },
    onSwitchHero: (id) => switchChar(id),
    onTogglePause: togglePause,
    onResume: togglePause,
    onRetryStage: retryCurrentStage,
    onNextStage: nextStage,
    onReviveNow: executeInPlaceRevival,
    onRestartAll: restartGameFromStage1,
    onCoinRevive: () => {
        const goModal = document.getElementById('game-over-modal');
        if (goModal) goModal.style.display = 'none';
        GameState.player.lives = 3;
        GameState.mode = GAME_STATES.PLAYING;
        ui.updateLivesHUD();
        executeInPlaceRevival();
    },
    onReturnLobby: returnToLobby
});

// 启动初始化：视口适配 -> 输入绑定 -> 预渲染第一关实景作为大厅背景 -> 显示手游大厅
viewport.init();
input.init();
STAGE_BUILDERS[0]();
ui.showLobby();

// 60FPS 主循环
function gameLoop() {
    if (GameState.mode === GAME_STATES.LOBBY) {
        // 大厅模式下镜头缓慢巡航，呈现动态实景背景
        GameState.cameraX = (GameState.cameraX + 0.45) % 1800;
        renderGame(ctx);
    } else if (GameState.mode === GAME_STATES.PLAYING) {
        input.pollGamepad();
        updatePhysics();
        renderGame(ctx);
    } else {
        // 暂停 / 结算界面冻结物理，保持最后画面渲染
        renderGame(ctx);
    }
    requestAnimationFrame(gameLoop);
}
requestAnimationFrame(gameLoop);

// PWA Service Worker 注册
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}
