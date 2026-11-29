import { GameState, spawnDust } from '../core/GameState.js';
import { sfx } from '../core/AudioManager.js';
import { ui } from '../ui/UIManager.js';
import { checkOverlap } from './PhysicsSystem.js';
import { triggerPartnerShieldSave, triggerPlayerDeath } from './HeroController.js';

export function updateBossPhysics() {
    if (!GameState.boss.active) return;
    GameState.boss.timer++;
    GameState.boss.stateTimer++;
    if (GameState.boss.hurtTimer > 0) GameState.boss.hurtTimer--;

    // 达克·维德竞技场锁定：玩家进入大决战区域 (x > 7600) 后锁定镜头与左右边界
    if (GameState.player.x > 7600) {
        const arenaStart = 7600;
        if (GameState.cameraX < arenaStart) GameState.cameraX = arenaStart;
        if (GameState.player.x < arenaStart) {
            GameState.player.x = arenaStart;
            GameState.player.vx = 0;
        }
    }

    if (GameState.boss.state === 'hover') {
        GameState.boss.x += GameState.boss.vx;
        GameState.boss.y = 180 + Math.sin(GameState.boss.timer * 0.05) * 45;
        if (GameState.boss.x < 7800) GameState.boss.vx = 1.6;
        if (GameState.boss.x > 8650) GameState.boss.vx = -1.6;

        if (GameState.boss.timer % 120 === 0) {
            GameState.boss.bullets.push({
                x: GameState.boss.x - 20,
                y: GameState.boss.y + 35,
                vx: -5.5,
                vy: (GameState.player.y - (GameState.boss.y + 35)) * 0.012,
                life: 160
            });
            sfx.playLaser();
            for (let i = 0; i < 8; i++) spawnDust(GameState.boss.x - 20, GameState.boss.y + 35, -2, (Math.random()-0.5)*3, '#ef4444', 4);
        }

        if (GameState.boss.stateTimer > 320) {
            GameState.boss.state = 'swoop';
            GameState.boss.stateTimer = 0;
            GameState.boss.targetX = GameState.player.x;
            GameState.boss.targetY = GameState.player.y;
        }
    } else if (GameState.boss.state === 'swoop') {
        const dx = (GameState.boss.targetX - GameState.boss.x);
        const dy = (GameState.boss.targetY - GameState.boss.y);
        GameState.boss.x += dx * 0.04;
        GameState.boss.y += dy * 0.04;
        if (Math.hypot(dx, dy) < 40 || GameState.boss.stateTimer > 90) {
            GameState.boss.state = 'retreat';
            GameState.boss.stateTimer = 0;
        }
    } else if (GameState.boss.state === 'retreat') {
        GameState.boss.y += (180 - GameState.boss.y) * 0.05;
        GameState.boss.x += (8250 - GameState.boss.x) * 0.04;
        if (GameState.boss.stateTimer > 70) {
            GameState.boss.state = 'hover';
            GameState.boss.stateTimer = 0;
        }
    }

    for (let i = GameState.boss.bullets.length - 1; i >= 0; i--) {
        const b = GameState.boss.bullets[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life--;
        if (b.life <= 0 || b.x < 0) {
            GameState.boss.bullets.splice(i, 1);
            continue;
        }
        if (!GameState.player.isDying && !GameState.player.isRespawning && GameState.player.invincibleTimer === 0) {
            if (checkOverlap(GameState.player.x, GameState.player.y, GameState.player.w, GameState.player.h, b.x - 12, b.y - 6, 24, 12)) {
                GameState.boss.bullets.splice(i, 1);
                if (triggerPartnerShieldSave()) {
                    // 伙伴替身护盾保命成功
                } else {
                    if (GameState.player.hp > 1) {
                        GameState.player.hp--;
                        GameState.player.hurtTimer = 35;
                        GameState.player.invincibleTimer = 90;
                        GameState.player.vx = -GameState.player.facing * 3.6;
                        GameState.player.vy = -5.8;
                        sfx.playHurt();
                        GameState.screenShake = 6;
                        GameState.player.comicText = '💥 OUCH!!';
                        GameState.player.comicTimer = 40;
                        ui.updateLivesHUD();
                    } else {
                        GameState.player.hp = 0;
                        ui.updateLivesHUD();
                        triggerPlayerDeath('hit');
                    }
                }
            }
        }
    }

    if (!GameState.player.isDying && !GameState.player.isRespawning) {
        if (checkOverlap(GameState.player.x, GameState.player.y, GameState.player.w, GameState.player.h, GameState.boss.x - GameState.boss.w/2, GameState.boss.y - GameState.boss.h/2, GameState.boss.w, GameState.boss.h)) {
            const isStomp = (GameState.player.vy > 0 && (GameState.player.y + GameState.player.h - GameState.player.vy) <= (GameState.boss.y - 10));
            const isSkillAttack = (GameState.player.dizzySpinTimer > 0 || GameState.player.isSliding || GameState.player.furrballPounceTimer > 0);

            if ((isStomp || isSkillAttack) && GameState.boss.hurtTimer === 0) {
                GameState.boss.hp--;
                GameState.boss.hurtTimer = 45;
                sfx.playBossHit();
                GameState.screenShake = 12;
                GameState.player.score += 500;
                GameState.player.vy = -12.5;
                ui.updateBossHUD();

                for (let i = 0; i < 25; i++) {
                    spawnDust(GameState.boss.x, GameState.boss.y, (Math.random()-0.5)*10, (Math.random()-0.5)*8, ['#ef4444','#f59e0b','#fff'][Math.floor(Math.random()*3)], 6);
                }

                if (GameState.boss.hp <= 0) {
                    GameState.boss.active = false;
                    GameState.player.stageClear = true;
                    GameState.player.victoryTimer = 400;
                    GameState.player.vx = 0;
                    sfx.playVictory();

                    for (let i = 0; i < 80; i++) {
                        spawnDust(GameState.boss.x + (Math.random()-0.5)*80, GameState.boss.y + (Math.random()-0.5)*80, (Math.random()-0.5)*12, -Math.random()*10-2, ['#ffd214','#ef4444','#38bdf8','#4ade80','#a855f7'][Math.floor(Math.random()*5)], 7);
                    }

                    setTimeout(() => { ui.showStageClearModal(); }, 1200);
                }
            } else if (GameState.player.invincibleTimer === 0 && GameState.boss.hurtTimer === 0) {
                if (triggerPartnerShieldSave()) {
                    // 伙伴替身护盾保命成功
                } else {
                    if (GameState.player.hp > 1) {
                        GameState.player.hp--;
                        GameState.player.hurtTimer = 35;
                        GameState.player.invincibleTimer = 90;
                        GameState.player.vx = -GameState.player.facing * 4;
                        GameState.player.vy = -6;
                        sfx.playHurt();
                        GameState.screenShake = 7;
                        GameState.player.comicText = '💥 OUCH!!';
                        GameState.player.comicTimer = 40;
                        ui.updateLivesHUD();
                    } else {
                        GameState.player.hp = 0;
                        ui.updateLivesHUD();
                        triggerPlayerDeath('hit');
                    }
                }
            }
        }
    }
}
