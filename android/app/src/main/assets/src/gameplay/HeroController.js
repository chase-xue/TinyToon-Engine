import { CHARACTERS, MAP_COLS, TILE_SIZE } from '../config/constants.js';
import { GameState, getTile, spawnDust } from '../core/GameState.js';
import { sfx } from '../core/AudioManager.js';
import { ui } from '../ui/UIManager.js';

export function switchChar(id, silent = false) {
    const p = GameState.player;
    p.character = id;
    if (p.h !== 72) {
        p.y -= (72 - p.h);
        p.h = 72;
    }
    p.isSliding = false;
    p.isCrouching = false;
    p.furrballClimbing = false;
    p.furrballPounceTimer = 0;
    p.dizzySpinTimer = 0;
    p.dizzyStunTimer = 0;
    p.pluckyGliding = false;
    if (!silent) sfx.playMorph();
    ui.syncHeroUI(id);
    ui.updateLivesHUD();
}

export function triggerCharacterSkill() {
    sfx.init();
    if (GameState.player.stageClear || GameState.player.hurtTimer > 0) return;

    if (GameState.player.character === CHARACTERS.BUSTER) {
        // 🐰 巴斯特兔：地面贴地滑铲，空中碰墙蹬墙反冲跳
        if (GameState.player.onGround && !GameState.player.isSliding) {
            GameState.player.isSliding = true;
            GameState.player.slideTimer = 36;
            GameState.player.isCrouching = false;
            // 确保双脚贴地，仅头部下移，绝对不浮空平飞
            GameState.player.y += (GameState.player.h - 32);
            GameState.player.h = 32;
            if (GameState.keys.left) GameState.player.facing = -1;
            else if (GameState.keys.right) GameState.player.facing = 1;
            GameState.player.vx = GameState.player.facing * GameState.player.slideSpeed;
            sfx.playSlide();
            for (let i = 0; i < 10; i++) spawnDust(GameState.player.x + 20, GameState.player.y + GameState.player.h, -GameState.player.facing * 3.5, -1.5, '#d8b48f', 6);
        } else if (!GameState.player.onGround) {
            const leftCol = Math.floor((GameState.player.x - 6) / TILE_SIZE);
            const rightCol = Math.floor((GameState.player.x + GameState.player.w + 6) / TILE_SIZE);
            const midRow = Math.floor((GameState.player.y + GameState.player.h / 2) / TILE_SIZE);
            if (getTile(leftCol, midRow) > 0) {
                GameState.player.vx = 4.8;
                GameState.player.vy = GameState.player.jumpForce * 0.95;
                GameState.player.facing = 1;
                sfx.playJump();
                for (let i = 0; i < 8; i++) spawnDust(GameState.player.x, GameState.player.y + GameState.player.h/2, 2.5, -1, '#fff', 5);
            } else if (getTile(rightCol, midRow) > 0) {
                GameState.player.vx = -4.8;
                GameState.player.vy = GameState.player.jumpForce * 0.95;
                GameState.player.facing = -1;
                sfx.playJump();
                for (let i = 0; i < 8; i++) spawnDust(GameState.player.x + GameState.player.w, GameState.player.y + GameState.player.h/2, -2.5, -1, '#fff', 5);
            }
        }
    } else if (GameState.player.character === CHARACTERS.PLUCKY) {
        // 🦆 普拉基鸭：空中扑腾升空（最多连扑4次）或展开长空滑翔
        if (!GameState.player.onGround) {
            if (GameState.player.pluckyFlapsLeft > 0) {
                GameState.player.pluckyFlapsLeft--;
                GameState.player.vy = -6.8;
                GameState.player.pluckyFlapTimer = 14;
                sfx.playFlap();
                for (let i = 0; i < 8; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h - 4, (Math.random()-0.5)*4, 1.5, '#e0f2fe', 4);
            } else {
                GameState.player.pluckyGliding = true;
                GameState.player.vy = 0.8;
            }
        } else {
            GameState.player.onGround = false;
            GameState.player.vy = GameState.player.jumpForce * 0.85;
            GameState.player.pluckyFlapTimer = 14;
            sfx.playJump();
        }
    } else if (GameState.player.character === CHARACTERS.DIZZY) {
        // 🌪️ 迪兹恶魔：地面或空中均可化身暴风紫龙卷，方向键随心操控，粉碎石块并秒杀一切小怪！
        if (GameState.player.dizzySpinTimer === 0 && GameState.player.dizzyStunTimer === 0) {
            GameState.player.dizzySpinTimer = 85;
            sfx.playTornado();
            GameState.screenShake = 5;
            for (let i = 0; i < 14; i++) spawnDust(GameState.player.x + 20, GameState.player.y + 40, (Math.random()-0.5)*6, (Math.random()-0.5)*4, '#c084fc', 6);
        }
    } else if (GameState.player.character === CHARACTERS.FURRBALL) {
        // 🐱 小猫福宝：靠近墙壁/木柱抓壁攀爬，地面利爪飞扑
        const leftCol = Math.floor((GameState.player.x - 8) / TILE_SIZE);
        const rightCol = Math.floor((GameState.player.x + GameState.player.w + 8) / TILE_SIZE);
        const midCol = Math.floor((GameState.player.x + GameState.player.w / 2) / TILE_SIZE);
        const midRow = Math.floor((GameState.player.y + GameState.player.h / 2) / TILE_SIZE);
        const hasWall = (getTile(leftCol, midRow) > 0) || (getTile(rightCol, midRow) > 0) || (getTile(midCol, midRow) === 5);

        if (!GameState.player.onGround && hasWall) {
            GameState.player.furrballClimbing = true;
            GameState.player.facing = (getTile(leftCol, midRow) > 0) ? -1 : 1;
            GameState.player.vx = 0;
            GameState.player.vy = 0;
            sfx.playClaw();
            for (let i = 0; i < 6; i++) spawnDust(GameState.player.x + (GameState.player.facing < 0 ? 0 : GameState.player.w), GameState.player.y + GameState.player.h/2, 0, 1, '#b45309', 4);
        } else if (GameState.player.onGround && GameState.player.furrballPounceTimer === 0) {
            // 地面利爪飞扑突进
            GameState.player.furrballPounceTimer = 24;
            GameState.player.vx = GameState.player.facing * 6.5;
            GameState.player.vy = -3.0;
            GameState.player.onGround = false;
            sfx.playClaw();
            for (let i = 0; i < 10; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h, -GameState.player.facing * 3, -1, '#cbd5e1', 5);
        }
    }
}

export function triggerJump() {
    sfx.init();
    if (GameState.player.stageClear || GameState.player.dizzyStunTimer > 0 || GameState.player.hurtTimer > 0) return;

    if (GameState.player.furrballClimbing) {
        // 福宝反向蹬墙高跳
        GameState.player.furrballClimbing = false;
        GameState.player.vy = GameState.player.jumpForce * 0.95;
        GameState.player.vx = -GameState.player.facing * 4.6;
        sfx.playJump();
        for (let i = 0; i < 8; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h, (Math.random()-0.5)*3, -1, '#fff', 5);
        return;
    }

    if (GameState.player.isSliding) {
        // 滑铲中蹬地飞跃
        GameState.player.isSliding = false;
        GameState.player.h = 72;
        GameState.player.onGround = false;
        GameState.player.vy = GameState.player.jumpForce;
        GameState.player.jumpStretch = 1.0;
        sfx.playJump();
        for (let i = 0; i < 8; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h, (Math.random()-0.5)*3, -1, '#fff', 5);
        return;
    }

    if (GameState.player.character === CHARACTERS.DIZZY && GameState.player.dizzySpinTimer > 0) {
        // 迪兹旋风起跳
        if (GameState.player.onGround) {
            GameState.player.onGround = false;
            GameState.player.vy = GameState.player.jumpForce * 0.9;
            sfx.playJump();
            for (let i = 0; i < 8; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h, (Math.random()-0.5)*3, -1, '#c084fc', 5);
        }
        return;
    }

    if (GameState.player.character === CHARACTERS.PLUCKY && !GameState.player.onGround) {
        // 普拉基空中扑腾升空
        if (GameState.player.pluckyFlapsLeft > 0) {
            GameState.player.pluckyFlapsLeft--;
            GameState.player.vy = -6.8;
            GameState.player.pluckyFlapTimer = 14;
            sfx.playFlap();
            for (let i = 0; i < 8; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h - 4, (Math.random()-0.5)*4, 1.5, '#e0f2fe', 4);
            return;
        }
    }

    GameState.player.jumpBufferTimer = 8;
}

export function triggerPartnerShieldSave() {
    if (GameState.player.character === CHARACTERS.BUSTER) return false;

    const partnerNames = {
        [CHARACTERS.PLUCKY]: '🦆 普拉基鸭 (Plucky Duck)',
        [CHARACTERS.DIZZY]: '🌪️ 迪兹恶魔 (Dizzy Devil)',
        [CHARACTERS.FURRBALL]: '🐱 小猫福宝 (Furrball Cat)'
    };
    const pName = partnerNames[GameState.player.character] || '伙伴英雄';

    sfx.playMorph();
    sfx.playHurt();
    GameState.screenShake = 12;

    GameState.player.comicText = '🛡️ 替身脱险!!';
    GameState.player.comicTimer = 90;

    for (let i = 0; i < 35; i++) {
        spawnDust(
            GameState.player.x + 20 + (Math.random() - 0.5) * 32,
            GameState.player.y + 36 + (Math.random() - 0.5) * 32,
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 8,
            ['#fde047', '#38bdf8', '#34d399', '#a855f7', '#ffffff'][Math.floor(Math.random() * 5)],
            6
        );
    }

    // 切换回初始主角，保留原有生命与当前HP，赋予2.5秒黄金无敌护盾与击退
    switchChar(CHARACTERS.BUSTER);
    GameState.player.invincibleTimer = 150; // 2.5 秒黄金无敌护盾
    GameState.player.hurtTimer = 35;
    GameState.player.vy = -7.5;
    GameState.player.vx = -GameState.player.facing * 3.6;

    ui.showAlertBanner(`🛡️ 替身保命触发！${pName} 代替承受了重创，巴斯特兔安全脱险！`, 3200);
    ui.updateLivesHUD();
    return true;
}

// 死亡仪式感：受击弹射升空、旋转抛物线、漫画提示气泡、惨叫哀鸣
export function triggerPlayerDeath(type = 'hit') {
    if (GameState.player.isDying || GameState.player.isRespawning || GameState.player.inDeathCeremony) return;
    GameState.player.isDying = true;
    GameState.player.deathTimer = 110;
    GameState.player.deathType = type;
    GameState.player.deathRot = 0;
    GameState.player.isSliding = false;
    GameState.player.isCrouching = false;
    GameState.player.furrballClimbing = false;
    GameState.player.pluckyGliding = false;
    GameState.player.dizzySpinTimer = 0;
    GameState.player.dizzyStunTimer = 0;
    GameState.player.h = 72;

    GameState.player.vx = (type === 'pit') ? 0 : -GameState.player.facing * 2.4;
    GameState.player.vy = -13.5;
    GameState.player.comicText = (type === 'pit') ? '💫 WHOOPS!!' : '💥 OUCH!!';
    GameState.player.comicTimer = 85;

    sfx.playDeath();
    GameState.screenShake = 12;

    // 记录死亡位置并根据死亡类型精确定位原地就近安全复活点
    GameState.player.deathX = Math.floor(GameState.player.x);
    GameState.player.deathY = Math.floor(GameState.player.y);

    if (type === 'pit') {
        // 跌落深渊：退回坠崖前最后的可靠坚固平台内部，避免重复掉落
        let safeX = GameState.player.lastSafeX || 80;
        if (GameState.player.facing > 0) safeX = Math.max(60, safeX - 24);
        else safeX = Math.min(MAP_COLS * TILE_SIZE - 60, safeX + 24);
        GameState.player.respawnTargetX = safeX;
        GameState.player.respawnTargetY = GameState.player.lastSafeY || 368;
    } else {
        // 敌人碰撞或子弹伤害：直接在受创地点原地满血复活
        GameState.player.respawnTargetX = Math.max(60, Math.min(MAP_COLS * TILE_SIZE - 60, GameState.player.deathX));
        GameState.player.respawnTargetY = (GameState.player.deathY > GameState.canvasH - 100) ? (GameState.player.lastSafeY || 368) : Math.max(40, GameState.player.deathY);
    }

    // 扣除生命并更新 HUD
    GameState.player.lives = Math.max(0, GameState.player.lives - 1);
    ui.updateLivesHUD();
}

export function updateDeathPhysics() {
    GameState.player.vy += 0.44;
    GameState.player.x += GameState.player.vx;
    GameState.player.y += GameState.player.vy;
    GameState.player.deathRot += (GameState.player.vx >= 0 ? 0.16 : -0.16);
    GameState.player.deathTimer--;
    if (GameState.player.comicTimer > 0) GameState.player.comicTimer--;

    if (Math.random() < 0.35) {
        spawnDust(GameState.player.x + 20, GameState.player.y + 20, (Math.random() - 0.5) * 3, -1, '#fde047', 4);
    }

    if (GameState.player.deathTimer <= 0 || GameState.player.y > GameState.canvasH + 120) {
        GameState.player.isDying = false;
        if (GameState.player.lives <= 0) {
            // 所有生命耗尽：呼出游戏结束 Game Over 仪式弹窗，等待从头开始
            ui.showGameOverModal();
        } else {
            // 尚有剩余生命：触发原地复活仪式感弹窗与英雄重置
            showDeathCeremonyModal();
        }
    }
}

// 死亡仪式感弹窗控制：展示剩余生命、重置初始角色、原地复活倒计时
export function showDeathCeremonyModal() {
    // 仪式感第 1 步：死亡之后切回初始英雄 🐰 巴斯特兔 (Buster Bunny)
    switchChar(CHARACTERS.BUSTER);

    GameState.player.inDeathCeremony = true;
    GameState.player.isDying = false;
    GameState.player.isRespawning = false;
    GameState.player.x = GameState.player.respawnTargetX;
    GameState.player.y = GameState.player.respawnTargetY;
    GameState.player.vx = 0;
    GameState.player.vy = 0;
    GameState.player.onGround = true;
    GameState.player.invincibleTimer = 300; // 仪式期间维持黄金护佑

    // 镜头直接跟随到复活地点
    const targetCamX = GameState.player.x - GameState.canvasW / 2 + 60;
    GameState.cameraX = Math.max(0, Math.min(MAP_COLS * TILE_SIZE - GameState.canvasW, targetCamX));

    // 填充弹窗数据
    const modal = document.getElementById('death-modal');
    const titleEl = document.getElementById('death-title');
    const livesEl = document.getElementById('death-remaining-lives');
    const countdownEl = document.getElementById('respawn-countdown');
    const locEl = document.getElementById('death-location-info');

    if (titleEl) {
        titleEl.innerText = (GameState.player.deathType === 'pit') ? '💫 哎呀！跌落深崖！' : '💥 哎呀！巴斯特受创倒地！';
    }
    if (livesEl) {
        livesEl.innerText = GameState.player.lives;
    }
    if (locEl) {
        locEl.innerText = (GameState.player.deathType === 'pit')
            ? '📍 救护就绪：已回退到悬崖安全落脚点满血复活！'
            : '📍 救护就绪：将在死亡地点原地满血复活！';
    }

    if (GameState.deathCountdownTimer) {
        clearInterval(GameState.deathCountdownTimer);
        GameState.deathCountdownTimer = null;
    }
    GameState.deathCountdownSeconds = 3;
    if (countdownEl) countdownEl.innerText = GameState.deathCountdownSeconds;
    if (modal) modal.style.display = 'block';

    GameState.deathCountdownTimer = setInterval(() => {
        GameState.deathCountdownSeconds--;
        if (countdownEl) countdownEl.innerText = GameState.deathCountdownSeconds;
        if (GameState.deathCountdownSeconds <= 0) {
            clearInterval(GameState.deathCountdownTimer);
            GameState.deathCountdownTimer = null;
            executeInPlaceRevival();
        }
    }, 1000);
}

// 原地满血复活执行：初始角色、满血复活、3秒黄金护盾
export function executeInPlaceRevival() {
    if (GameState.deathCountdownTimer) {
        clearInterval(GameState.deathCountdownTimer);
        GameState.deathCountdownTimer = null;
    }
    const modal = document.getElementById('death-modal');
    if (modal) modal.style.display = 'none';

    GameState.player.inDeathCeremony = false;
    GameState.player.isDying = false;
    GameState.player.isRespawning = false;

    // 死亡之后从初始角色开始
    switchChar(CHARACTERS.BUSTER);

    GameState.player.hasHeart = true;
    GameState.player.hp = 3;
    GameState.player.maxHp = 3;
    ui.updateLivesHUD();
    GameState.player.x = GameState.player.respawnTargetX;
    GameState.player.y = GameState.player.respawnTargetY;
    GameState.player.vx = 0;
    GameState.player.vy = 0;
    GameState.player.onGround = true;
    GameState.player.invincibleTimer = 180; // 3 秒黄金无敌护盾
    GameState.player.comicText = '';
    GameState.player.deathRot = 0;
    GameState.player.landSquash = 1.0;

    const targetCamX = GameState.player.x - GameState.canvasW / 2 + 60;
    GameState.cameraX = Math.max(0, Math.min(MAP_COLS * TILE_SIZE - GameState.canvasW, targetCamX));

    sfx.playRespawn();
    for (let i = 0; i < 28; i++) {
        spawnDust(
            GameState.player.x + 19 + (Math.random() - 0.5) * 26,
            GameState.player.y + GameState.player.h - 10 + (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 7,
            -Math.random() * 5 - 1.2,
            ['#fde047', '#f59e0b', '#38bdf8', '#4ade80', '#ffffff'][Math.floor(Math.random() * 5)],
            6
        );
    }
}

// 降落伞重生仪式感：云端慢降、Acme 经典降落伞、3 秒黄金护盾
export function triggerRespawn() {
    GameState.player.isRespawning = true;
    GameState.player.respawnTimer = 120;
    GameState.player.x = Math.max(60, GameState.player.checkpointX);
    GameState.player.y = -60;
    GameState.player.vx = 0;
    GameState.player.vy = 2.0;
    GameState.player.hasHeart = true;
    GameState.player.invincibleTimer = 180;
    GameState.player.comicText = '';
    GameState.player.deathRot = 0;
    sfx.playRespawn();
}

export function updateRespawnPhysics() {
    GameState.player.y += GameState.player.vy;
    GameState.player.x += Math.sin(Date.now() * 0.007) * 0.8;
    if (GameState.player.invincibleTimer > 0) GameState.player.invincibleTimer--;

    if (GameState.player.y >= GameState.player.checkpointY) {
        GameState.player.y = GameState.player.checkpointY;
        GameState.player.vy = 0;
        GameState.player.onGround = true;
        GameState.player.isRespawning = false;
        GameState.player.landSquash = 1.0;
        for (let i = 0; i < 16; i++) {
            spawnDust(GameState.player.x + 20, GameState.player.y + GameState.player.h, (Math.random()-0.5)*5, -1.5, '#e2e8f0', 5);
        }
    }
}
