import { BASE_CANVAS_H, CHARACTERS, GAME_STATES, MAP_COLS, MAP_ROWS } from '../config/constants.js';

/**
 * 统一运行时状态中心 (Single Source of Truth)
 * 集中管理游戏状态机、视口尺寸、地图、实体、粒子、BOSS、主角与输入状态
 */
export const GameState = {
    mode: GAME_STATES.LOBBY,
    selectedHeroId: CHARACTERS.BUSTER,
    currentStageIndex: 0,

    // 动态视口尺寸 (由 ViewportManager 维护)
    canvasW: 960,
    canvasH: BASE_CANVAS_H,

    // 镜头与震动
    cameraX: 0,
    screenShake: 0,

    // 死亡复活倒计时句柄
    deathCountdownTimer: null,
    deathCountdownSeconds: 3,

    // 地图与动态对象集合
    tileMap: new Array(MAP_ROWS * MAP_COLS).fill(0),
    entities: [],
    particles: [],

    // 统一合并后的逻辑输入状态
    keys: { left: false, right: false, down: false, up: false, jump: false, action: false },
    keyboardKeys: { left: false, right: false, down: false, up: false, jump: false, action: false },
    touchKeys: { left: false, right: false, down: false, up: false, jump: false, action: false },
    gamepadKeys: { left: false, right: false, down: false, up: false, jump: false, action: false },

    // 关底 BOSS 状态
    boss: {
        active: false,
        x: 8400,
        y: 200,
        vx: -1.5,
        vy: 0,
        w: 96,
        h: 72,
        hp: 5,
        maxHp: 5,
        state: 'hover',
        timer: 0,
        stateTimer: 0,
        hurtTimer: 0,
        targetX: 8200,
        arenaBaseX: 8200,
        bullets: []
    },

    // 主角状态
    player: {
        x: 80, y: 368, vx: 0, vy: 0,
        w: 38, h: 72, facing: 1,
        onGround: false, wasOnGround: false,
        jumpBufferTimer: 0, coyoteTimer: 0,
        isSliding: false, slideTimer: 0,
        isCrouching: false,
        isSkidding: false, skidTimer: 0,
        hurtTimer: 0, victoryTimer: 0,
        idleTimer: 0,
        runDist: 0, runFrame: 0,
        landSquash: 0, jumpStretch: 0,
        character: CHARACTERS.BUSTER,
        animTimer: 0, animFrame: 0,
        stageClear: false,

        hp: 3,
        maxHp: 3,

        isDying: false,
        deathTimer: 0,
        deathType: 'hit',
        deathRot: 0,
        isRespawning: false,
        respawnTimer: 0,
        inDeathCeremony: false,
        lastSafeX: 80,
        lastSafeY: 368,
        deathX: 80,
        deathY: 368,
        respawnTargetX: 80,
        respawnTargetY: 368,
        checkpointX: 80,
        checkpointY: 368,
        comicText: '',
        comicTimer: 0,

        dizzySpinTimer: 0, dizzyStunTimer: 0,
        pluckyGliding: false, pluckyFlapsLeft: 4, pluckyFlapTimer: 0,
        furrballClimbing: false, furrballPounceTimer: 0,

        carrots: 0, lives: 3, score: 0, time: 240,
        hasHeart: true, invincibleTimer: 0,
        accel: 0.35, maxSpeed: 3.8, friction: 0.85, gravity: 0.58,
        jumpForce: -11.2, slideSpeed: 6.2
    }
};

export function syncKeys() {
    const { keys, keyboardKeys, touchKeys, gamepadKeys } = GameState;
    keys.left = keyboardKeys.left || touchKeys.left || gamepadKeys.left;
    keys.right = keyboardKeys.right || touchKeys.right || gamepadKeys.right;
    keys.down = keyboardKeys.down || touchKeys.down || gamepadKeys.down;
    keys.up = keyboardKeys.up || touchKeys.up || gamepadKeys.up;
    keys.jump = keyboardKeys.jump || touchKeys.jump || gamepadKeys.jump;
    keys.action = keyboardKeys.action || touchKeys.action || gamepadKeys.action;
}

export function clearAllInputs() {
    for (const bag of [GameState.keys, GameState.keyboardKeys, GameState.touchKeys, GameState.gamepadKeys]) {
        bag.left = bag.right = bag.down = bag.up = bag.jump = bag.action = false;
    }
}

export function getTile(c, r) {
    if (c < 0 || c >= MAP_COLS || r < 0 || r >= MAP_ROWS) return 0;
    return GameState.tileMap[r * MAP_COLS + c];
}

export function setTile(c, r, v) {
    if (c >= 0 && c < MAP_COLS && r >= 0 && r < MAP_ROWS) {
        GameState.tileMap[r * MAP_COLS + c] = v;
    }
}

export function spawnDust(x, y, vx, vy, color, size = 4) {
    GameState.particles.push({ x, y, vx, vy, color, life: 20, maxLife: 20, size });
}
