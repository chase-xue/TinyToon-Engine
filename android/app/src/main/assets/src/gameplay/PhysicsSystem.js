import { CHARACTERS, MAP_COLS, MAP_ROWS, STAGE_CONFIGS, TILE_SIZE } from '../config/constants.js';
import { GameState, getTile, setTile, spawnDust } from '../core/GameState.js';
import { sfx } from '../core/AudioManager.js';
import { ui } from '../ui/UIManager.js';
import { updateBossPhysics } from './BossAI.js';
import {
    switchChar,
    triggerPartnerShieldSave,
    triggerPlayerDeath,
    updateDeathPhysics,
    updateRespawnPhysics
} from './HeroController.js';

export function updatePhysics() {
    GameState.player.animTimer++;
    if (GameState.player.animTimer > 5) {
        GameState.player.animTimer = 0;
        GameState.player.animFrame = (GameState.player.animFrame + 1) % 4;
    }

    if (GameState.player.inDeathCeremony) {
        // 死亡仪式弹窗展示中，冻结常规物理与按键，更新粒子特效
        for (let i = GameState.particles.length - 1; i >= 0; i--) {
            const p = GameState.particles[i];
            p.x += p.vx; p.y += p.vy;
            p.life--;
            if (p.life <= 0) GameState.particles.splice(i, 1);
        }
        return;
    }

    if (GameState.player.isDying) {
        updateDeathPhysics();
        updateEntities();
        if (GameState.boss.active) updateBossPhysics();
        return;
    }
    if (GameState.player.isRespawning) {
        updateRespawnPhysics();
        updateEntities();
        if (GameState.boss.active) updateBossPhysics();
        return;
    }

    // 弹性与形变衰减
    if (GameState.player.landSquash > 0.01) GameState.player.landSquash *= 0.72;
    else GameState.player.landSquash = 0;

    if (GameState.player.jumpStretch > 0.01) GameState.player.jumpStretch *= 0.75;
    else GameState.player.jumpStretch = 0;

    if (GameState.player.victoryTimer > 0) GameState.player.victoryTimer--;
    if (GameState.player.hurtTimer > 0) GameState.player.hurtTimer--;

    // 预输入跳跃缓冲衰减 & 土狼时间更新（核心保障：跑动中起跳 100% 灵敏响应，绝无吞键）
    if (GameState.player.jumpBufferTimer > 0) GameState.player.jumpBufferTimer--;
    if (GameState.player.onGround) {
        GameState.player.coyoteTimer = 7;
    } else {
        if (GameState.player.coyoteTimer > 0) GameState.player.coyoteTimer--;
    }

    // 待机计时与生动呼吸/反应
    if (GameState.player.onGround && Math.abs(GameState.player.vx) < 0.1 && !GameState.player.isCrouching && !GameState.player.isSliding) {
        GameState.player.idleTimer++;
    } else {
        GameState.player.idleTimer = 0;
    }

    if (GameState.player.stageClear) {
        GameState.player.vx = 0;
        GameState.player.idleTimer = 0;
        GameState.player.victoryTimer = 60;
    } else if (GameState.player.dizzyStunTimer > 0) {
        GameState.player.dizzyStunTimer--;
        GameState.player.vx = 0;
    } else if (GameState.player.isSliding) {
        // 经典卧倒贴地滑铲状态
        GameState.player.slideTimer--;
        GameState.player.h = 32; // 缩小受击框，轻松钻过低矮单格木拱桥与石穴
        GameState.player.vx = GameState.player.facing * GameState.player.slideSpeed;
        if (Math.random() < 0.7) {
            spawnDust(GameState.player.x + (GameState.player.facing < 0 ? GameState.player.w : 0), GameState.player.y + GameState.player.h - 4, -GameState.player.facing * 3, -1, '#d8b48f', 7);
        }

        // 滑铲中可随时按跳跃键取消滑铲并立即高跳（滑铲跳）
        if (GameState.player.jumpBufferTimer > 0) {
            GameState.player.isSliding = false;
            GameState.player.y -= (72 - GameState.player.h); // 头部向上还原，双脚始终着地
            GameState.player.h = 72;
            GameState.player.jumpBufferTimer = 0;
            GameState.player.coyoteTimer = 0;
            GameState.player.onGround = false;
            GameState.player.vy = GameState.player.jumpForce;
            GameState.player.jumpStretch = 1.0;
            sfx.playJump();
            for (let i = 0; i < 6; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h, (Math.random()-0.5)*3, -1, '#fff', 5);
        } else if (GameState.player.slideTimer <= 0) {
            // 检查头顶是否有障碍物阻挡站起
            const headCol = Math.floor((GameState.player.x + GameState.player.w / 2) / TILE_SIZE);
            const headRow = Math.floor((GameState.player.y - 36) / TILE_SIZE);
            if (getTile(headCol, headRow) !== 0) {
                GameState.player.slideTimer = 6; // 仍在洞穴中，保持滑行！
            } else {
                GameState.player.isSliding = false;
                GameState.player.y -= (72 - GameState.player.h); // 头部向上还原，双脚始终着地
                GameState.player.h = 72;
            }
        }
    } else if (GameState.player.skidTimer > 0) {
        // 急停摩擦刹车状态
        GameState.player.skidTimer--;
        GameState.player.vx *= 0.86;
        if (Math.random() < 0.6) {
            spawnDust(GameState.player.x + 18, GameState.player.y + GameState.player.h, GameState.player.facing * 2.5, -1.2, '#d8b48f', 6);
        }
    } else if (GameState.player.dizzySpinTimer > 0) {
        // 🌪️ 迪兹恶魔暴风龙卷：高能自旋，方向键随心自由操控转向，粉碎石块并秒杀一切沿途敌人！
        GameState.player.dizzySpinTimer--;
        if (GameState.keys.left) {
            GameState.player.facing = -1;
            GameState.player.vx = -5.0;
        } else if (GameState.keys.right) {
            GameState.player.facing = 1;
            GameState.player.vx = 5.0;
        } else {
            GameState.player.vx = GameState.player.facing * 4.6;
        }
        GameState.screenShake = 3.5;
        if (Math.random() < 0.6) spawnDust(GameState.player.x + 20, GameState.player.y + 36, (Math.random()-0.5)*5, -1, '#c084fc', 6);
        if (GameState.player.dizzySpinTimer === 0) {
            GameState.player.dizzyStunTimer = 40;
            GameState.player.vx = 0;
        }
    } else if (GameState.player.furrballPounceTimer > 0) {
        // 🐱 福宝利爪飞扑突进
        GameState.player.furrballPounceTimer--;
        GameState.player.vx = GameState.player.facing * 5.8;
        if (Math.random() < 0.5) spawnDust(GameState.player.x + 18, GameState.player.y + GameState.player.h, -GameState.player.facing * 2.5, -0.8, '#cbd5e1', 5);
    } else {
        // 滑铲触发逻辑（仅巴斯特兔专属神技，且必须按特技键或高速奔跑中按 Down+特技，彻底杜绝下推平飞误触）
        const wantsSlide = (GameState.player.character === CHARACTERS.BUSTER) && (
            (GameState.keys.action && GameState.player.onGround) ||
            (GameState.keys.down && Math.abs(GameState.player.vx) > 3.0 && GameState.keys.action)
        );
        if (wantsSlide && GameState.player.onGround && !GameState.player.isSliding) {
            GameState.player.isSliding = true;
            GameState.player.slideTimer = 36;
            GameState.player.isCrouching = false;
            // 确保双脚贴地，仅头部下移，绝不平飞浮空
            GameState.player.y += (GameState.player.h - 32);
            GameState.player.h = 32;
            if (GameState.keys.left) GameState.player.facing = -1;
            else if (GameState.keys.right) GameState.player.facing = 1;
            GameState.player.vx = GameState.player.facing * GameState.player.slideSpeed;
            sfx.playSlide();
            for (let i = 0; i < 8; i++) spawnDust(GameState.player.x + 20, GameState.player.y + GameState.player.h, -GameState.player.facing * 3, -1.5, '#d8b48f', 6);
        } else if (GameState.keys.down && GameState.player.onGround && !GameState.player.isSliding) {
            // 原地下蹲（绝对禁止平飞！速度置0，头部下缩但双脚紧贴地面）
            if (!GameState.player.isCrouching) {
                GameState.player.y += (GameState.player.h - 38);
                GameState.player.h = 38;
                GameState.player.isCrouching = true;
            }
            GameState.player.vx = 0;
        } else if (!GameState.keys.down && GameState.player.isCrouching) {
            // 检查头顶是否有障碍物阻挡站起
            const headCol = Math.floor((GameState.player.x + GameState.player.w / 2) / TILE_SIZE);
            const headRow = Math.floor((GameState.player.y - (72 - GameState.player.h)) / TILE_SIZE);
            if (getTile(headCol, headRow) === 0) {
                GameState.player.isCrouching = false;
                GameState.player.y -= (72 - GameState.player.h); // 头部向上还原，双脚始终着地
                GameState.player.h = 72;
            }
        }

        // 奔跑与刹车控制（速度优化：舒适度与操控性大幅提升，杜绝过冲）
        if (!GameState.player.isCrouching && !GameState.player.isSliding) {
            if (GameState.keys.left) {
                if (GameState.player.onGround && GameState.player.vx > 1.8) {
                    GameState.player.skidTimer = 16;
                    GameState.player.facing = -1;
                    sfx.playSkid();
                    for (let i = 0; i < 6; i++) spawnDust(GameState.player.x + 20, GameState.player.y + GameState.player.h, 2.5, -1.5, '#d8b48f', 6);
                } else {
                    GameState.player.vx -= GameState.player.accel;
                    if (GameState.player.vx < -GameState.player.maxSpeed) GameState.player.vx = -GameState.player.maxSpeed;
                    GameState.player.facing = -1;
                }
            } else if (GameState.keys.right) {
                if (GameState.player.onGround && GameState.player.vx < -1.8) {
                    GameState.player.skidTimer = 16;
                    GameState.player.facing = 1;
                    sfx.playSkid();
                    for (let i = 0; i < 6; i++) spawnDust(GameState.player.x + 20, GameState.player.y + GameState.player.h, -2.5, -1.5, '#d8b48f', 6);
                } else {
                    GameState.player.vx += GameState.player.accel;
                    if (GameState.player.vx > GameState.player.maxSpeed) GameState.player.vx = GameState.player.maxSpeed;
                    GameState.player.facing = 1;
                }
            } else {
                GameState.player.vx *= GameState.player.friction;
                if (Math.abs(GameState.player.vx) < 0.1) GameState.player.vx = 0;
            }
        }
    }

    // 奔跑动作帧步进与脚步沙尘（4帧纯手绘跑动，彻底告别残影）
    if (GameState.player.onGround && Math.abs(GameState.player.vx) > 0.3 && !GameState.player.isSliding && !GameState.player.isCrouching && GameState.player.skidTimer === 0) {
        const prevF = Math.floor(GameState.player.runDist / 14) % 4;
        GameState.player.runDist += Math.abs(GameState.player.vx);
        GameState.player.runFrame = Math.floor(GameState.player.runDist / 14) % 4;
        if (GameState.player.runFrame !== prevF && (GameState.player.runFrame === 0 || GameState.player.runFrame === 2)) {
            spawnDust(GameState.player.x + (GameState.player.facing > 0 ? 4 : GameState.player.w - 4), GameState.player.y + GameState.player.h - 2, -GameState.player.facing * 1.5, -0.8, '#e2e8f0', 3.5);
        }
    }

    // 跳跃与技能物理执行
    if (GameState.player.furrballClimbing) {
        // 🐱 福宝攀爬状态维持
        const leftCol = Math.floor((GameState.player.x - 6) / TILE_SIZE);
        const rightCol = Math.floor((GameState.player.x + GameState.player.w + 6) / TILE_SIZE);
        const midCol = Math.floor((GameState.player.x + GameState.player.w / 2) / TILE_SIZE);
        const midRow = Math.floor((GameState.player.y + GameState.player.h / 2) / TILE_SIZE);
        const hasWall = (getTile(leftCol, midRow) > 0) || (getTile(rightCol, midRow) > 0) || (getTile(midCol, midRow) === 5);

        if (!hasWall) {
            GameState.player.furrballClimbing = false;
        } else {
            GameState.player.vx = 0;
            GameState.player.vy = 0;
            if (GameState.keys.up) {
                GameState.player.vy = -3.2;
                if (Math.random() < 0.2) sfx.playClaw();
            } else if (GameState.keys.down) {
                GameState.player.vy = 2.8;
            }
        }
    } else {
        if (GameState.player.character === CHARACTERS.PLUCKY) {
            if (GameState.player.pluckyFlapTimer > 0) GameState.player.pluckyFlapTimer--;
            if (!GameState.player.onGround && (GameState.keys.action || GameState.keys.jump) && GameState.player.vy > 0) {
                GameState.player.pluckyGliding = true;
                GameState.player.vy = 0.8; // 缓落翱翔
            } else {
                GameState.player.pluckyGliding = false;
                GameState.player.vy += GameState.player.gravity;
            }
        } else {
            GameState.player.vy += GameState.player.gravity;
        }

        const canJump = (GameState.player.onGround || GameState.player.coyoteTimer > 0);
        if (GameState.player.jumpBufferTimer > 0 && canJump && !GameState.player.isSliding) {
            GameState.player.jumpBufferTimer = 0;
            GameState.player.coyoteTimer = 0;
            GameState.player.onGround = false;
            const boost = (GameState.player.character === CHARACTERS.BUSTER) ? 1.08 : 1.0;
            GameState.player.vy = GameState.player.jumpForce * boost;
            GameState.player.jumpStretch = 1.0;
            sfx.playJump();
            for (let i = 0; i < 6; i++) spawnDust(GameState.player.x + 19, GameState.player.y + GameState.player.h, (Math.random()-0.5)*3, -1, '#fff', 5);
        }

        // 变高跳跃（松开按键切断上升速度）
        if (!GameState.keys.jump && !GameState.keys.up && GameState.player.vy < -3.0 && GameState.player.character !== CHARACTERS.PLUCKY) {
            GameState.player.vy *= 0.65;
        }
    }

    // 🌪️ 迪兹粉碎周遭所有裂纹岩石（tile === 4）
    if (GameState.player.character === CHARACTERS.DIZZY && GameState.player.dizzySpinTimer > 0) {
        const startC = Math.floor((GameState.player.x - 6) / TILE_SIZE);
        const endC = Math.floor((GameState.player.x + GameState.player.w + 6) / TILE_SIZE);
        const startR = Math.floor((GameState.player.y - 6) / TILE_SIZE);
        const endR = Math.floor((GameState.player.y + GameState.player.h + 6) / TILE_SIZE);
        for (let c = startC; c <= endC; c++) {
            for (let r = startR; r <= endR; r++) {
                if (getTile(c, r) === 4) {
                    setTile(c, r, 0);
                    sfx.playShatter();
                    GameState.screenShake = 7;
                    for (let i = 0; i < 16; i++) {
                        spawnDust(c * TILE_SIZE + 20, r * TILE_SIZE + 20, (Math.random()-0.5)*6, (Math.random()-0.5)*6, '#94a3b8', 6);
                    }
                }
            }
        }
    }

    // 水平碰撞
    GameState.player.x += GameState.player.vx;
    const leftCol = Math.floor(GameState.player.x / TILE_SIZE);
    const rightCol = Math.floor((GameState.player.x + GameState.player.w) / TILE_SIZE);
    const topRow = Math.floor(GameState.player.y / TILE_SIZE);
    const bottomRow = Math.floor((GameState.player.y + GameState.player.h - 1) / TILE_SIZE);

    for (let r = topRow; r <= bottomRow; r++) {
        if (GameState.player.vx > 0) {
            const tile = getTile(rightCol, r);
            if (tile > 0 && tile !== 5) {
                GameState.player.x = rightCol * TILE_SIZE - GameState.player.w - 0.01;
                GameState.player.vx = 0;
                if (GameState.player.character === CHARACTERS.FURRBALL && !GameState.player.onGround) {
                    GameState.player.furrballClimbing = true; GameState.player.facing = 1;
                }
            }
        } else if (GameState.player.vx < 0) {
            const tile = getTile(leftCol, r);
            if (tile > 0 && tile !== 5) {
                GameState.player.x = (leftCol + 1) * TILE_SIZE + 0.01;
                GameState.player.vx = 0;
                if (GameState.player.character === CHARACTERS.FURRBALL && !GameState.player.onGround) {
                    GameState.player.furrballClimbing = true; GameState.player.facing = -1;
                }
            }
        }
    }

    // 福宝攀爬木柱 (tile === 5) 检测
    if (GameState.player.character === CHARACTERS.FURRBALL && !GameState.player.onGround) {
        const midCol = Math.floor((GameState.player.x + GameState.player.w / 2) / TILE_SIZE);
        const midRow = Math.floor((GameState.player.y + GameState.player.h / 2) / TILE_SIZE);
        if (getTile(midCol, midRow) === 5 || getTile(leftCol, midRow) === 5 || getTile(rightCol, midRow) === 5) {
            if (GameState.keys.up || GameState.keys.down || GameState.keys.action) {
                GameState.player.furrballClimbing = true;
            }
        }
    }

    // 垂直碰撞
    GameState.player.y += GameState.player.vy;
    const newTopRow = Math.floor(GameState.player.y / TILE_SIZE);
    const newBottomRow = Math.floor((GameState.player.y + GameState.player.h) / TILE_SIZE);
    const midLeftCol = Math.floor((GameState.player.x + 4) / TILE_SIZE);
    const midRightCol = Math.floor((GameState.player.x + GameState.player.w - 4) / TILE_SIZE);

    GameState.player.onGround = false;
    if (GameState.player.vy < 0) {
        const leftTile = getTile(midLeftCol, newTopRow);
        const rightTile = getTile(midRightCol, newTopRow);
        let hitCeiling = false;
        if ((leftTile > 0 && leftTile !== 5) || (rightTile > 0 && rightTile !== 5)) {
            GameState.player.y = (newTopRow + 1) * TILE_SIZE;
            GameState.player.vy = 0;
            hitCeiling = true;
        }
        // 马里奥式向上撞击砖块与【?】问号宝箱
        if (hitCeiling) {
            handleBlockHeadbutt(midLeftCol, newTopRow);
            if (midRightCol !== midLeftCol) {
                handleBlockHeadbutt(midRightCol, newTopRow);
            }
        }
    } else if (GameState.player.vy >= 0) {
        // 落地检测：从腰部向下逐行扫描第一层碰触的地面表面，彻底杜绝穿模陷入地下泥层（row 12/13）
        const waistRow = Math.max(0, Math.floor((GameState.player.y + 16) / TILE_SIZE));
        for (let r = waistRow; r <= newBottomRow; r++) {
            const leftTile = getTile(midLeftCol, r);
            const rightTile = getTile(midRightCol, r);
            if ((leftTile > 0 && leftTile !== 5) || (rightTile > 0 && rightTile !== 5)) {
                // 踩踏超级弹簧云 (tile === 6)
                if (leftTile === 6 || rightTile === 6) {
                    GameState.player.y = r * TILE_SIZE - GameState.player.h;
                    GameState.player.vy = -16.5;
                    GameState.player.onGround = false;
                    GameState.player.jumpStretch = 1.2;
                    sfx.playJump();
                    GameState.screenShake = 5;
                    for (let i = 0; i < 16; i++) {
                        spawnDust(GameState.player.x + 20, r * TILE_SIZE, (Math.random()-0.5)*6, -2, '#bae6fd', 5);
                    }
                    break;
                }
                // 命中该列最高地面表面，牢固踩在表面上
                GameState.player.y = r * TILE_SIZE - GameState.player.h;
                GameState.player.vy = 0;
                GameState.player.onGround = true;
                GameState.player.furrballClimbing = false;
                GameState.player.pluckyFlapsLeft = 4;
                GameState.player.pluckyGliding = false;
                GameState.player.furrballPounceTimer = 0;
                break;
            }
        }
    }

    // 实时记录可靠安全地面坐标与关卡存档点（避开深渊边缘与特殊陷阱）
    if (GameState.player.onGround && !GameState.player.isSliding && !GameState.player.isCrouching && !GameState.player.isDying && !GameState.player.isRespawning && !GameState.player.inDeathCeremony) {
        const col = Math.floor((GameState.player.x + GameState.player.w / 2) / TILE_SIZE);
        const row = Math.floor((GameState.player.y + GameState.player.h + 2) / TILE_SIZE);
        const belowTile = getTile(col, row);
        if (belowTile >= 1 && belowTile <= 4) {
            GameState.player.lastSafeX = Math.floor(GameState.player.x);
            GameState.player.lastSafeY = Math.floor(GameState.player.y);
            if (GameState.player.x > GameState.player.checkpointX + 240) {
                GameState.player.checkpointX = Math.floor(GameState.player.x);
                GameState.player.checkpointY = Math.floor(GameState.player.y);
            }
        }
    }

    // 坠入深渊触发死亡仪式感
    if (GameState.player.y > GameState.canvasH + 40 && !GameState.player.isDying && !GameState.player.isRespawning && !GameState.player.inDeathCeremony) {
        triggerPlayerDeath('pit');
    }

    const targetCamX = GameState.player.x - GameState.canvasW / 2 + 60;
    GameState.cameraX += (targetCamX - GameState.cameraX) * 0.1;
    if (GameState.cameraX < 0) GameState.cameraX = 0;
    if (GameState.cameraX > MAP_COLS * TILE_SIZE - GameState.canvasW) GameState.cameraX = MAP_COLS * TILE_SIZE - GameState.canvasW;

    updateEntities();
    if (GameState.boss.active) updateBossPhysics();
    if (GameState.player.invincibleTimer > 0) GameState.player.invincibleTimer--;
    if (alertTimer > 0) alertTimer--;
    if (GameState.screenShake > 0) GameState.screenShake *= 0.85;

    for (let i = GameState.particles.length - 1; i >= 0; i--) {
        const p = GameState.particles[i];
        p.x += p.vx; p.y += p.vy;
        p.life--;
        if (p.life <= 0) GameState.particles.splice(i, 1);
    }
}

// 马里奥经典顶头击碎岩石与开启【?】神秘问号箱
function handleBlockHeadbutt(c, r) {
    const tile = getTile(c, r);
    if (tile === 4) {
        // Tile 4: 裂纹岩石砖块 -> 顶碎！
        setTile(c, r, 0);
        sfx.playShatter();
        GameState.screenShake = 6;
        GameState.player.score += 50;
        for (let i = 0; i < 12; i++) {
            spawnDust(
                c * TILE_SIZE + 20,
                r * TILE_SIZE + 20,
                (Math.random() - 0.5) * 6,
                -Math.random() * 5 - 1.5,
                '#94a3b8',
                5
            );
        }
        // 45% 几率顶出金胡萝卜
        if (Math.random() < 0.45) {
            GameState.entities.push({
                type: 'carrot',
                x: c * TILE_SIZE + 8,
                y: (r - 1) * TILE_SIZE + 4,
                collected: false
            });
            sfx.playCarrot();
        }
    } else if (tile === 7) {
        // Tile 7: 经典马里奥【?】问号神秘宝箱 -> 顶出奖励并变为 Tile 8 (金属实心块)
        setTile(c, r, 8);
        sfx.playCarrot();
        GameState.screenShake = 5;
        GameState.player.score += 200;
        for (let i = 0; i < 14; i++) {
            spawnDust(c * TILE_SIZE + 20, r * TILE_SIZE + 20, (Math.random() - 0.5) * 5, -3, '#fde047', 5);
        }
        const rand = Math.random();
        if (rand < 0.35) {
            GameState.entities.push({
                type: 'balloon',
                x: c * TILE_SIZE,
                y: (r - 1) * TILE_SIZE - 10,
                vy: -0.6,
                originY: (r - 2) * TILE_SIZE,
                content: (Math.random() < 0.5 ? 'star' : 'heart')
            });
            sfx.playMorph();
            ui.showAlertBanner('🎁 发现神秘道具气球！', 2000);
        } else {
            GameState.entities.push({
                type: 'carrot',
                x: c * TILE_SIZE + 8,
                y: (r - 1) * TILE_SIZE + 4,
                collected: false
            });
        }
    }
}

export function updateEntities() {
    GameState.entities.forEach(ent => {
        // 中途存档钟 (Checkpoint Bell)
        if (ent.type === 'checkpoint' && !ent.reached) {
            if (checkOverlap(GameState.player.x, GameState.player.y, GameState.player.w, GameState.player.h, ent.x, ent.y, 40, 80)) {
                ent.reached = true;
                GameState.player.checkpointX = ent.x;
                GameState.player.checkpointY = ent.y;
                GameState.player.lastSafeX = ent.x;
                GameState.player.lastSafeY = ent.y;
                sfx.playBell();
                GameState.screenShake = 6;
                ui.showAlertBanner(`🔔 达成中途存档点 ${ent.id || ''}！(CHECKPOINT)`, 2500);
                for (let i = 0; i < 30; i++) {
                    spawnDust(ent.x + 20, ent.y + 20, (Math.random()-0.5)*7, (Math.random()-0.5)*7, '#fde047', 5);
                }
            }
        }

        // 浮动移动平台 (Moving Platform)
        if (ent.type === 'platform') {
            ent.x += ent.vx;
            if (ent.x < ent.minX || ent.x > ent.maxX) ent.vx *= -1;
            // 站在移动平台上同步跟随
            const playerFeet = GameState.player.y + GameState.player.h;
            const prevFeet = playerFeet - GameState.player.vy;
            if (GameState.player.vy >= 0 && prevFeet <= ent.y + 10 && playerFeet >= ent.y - 4 &&
                GameState.player.x + GameState.player.w - 6 > ent.x && GameState.player.x + 6 < ent.x + ent.w) {
                GameState.player.y = ent.y - GameState.player.h;
                GameState.player.vy = 0;
                GameState.player.onGround = true;
                GameState.player.x += ent.vx;
            }
        }

        if (ent.type === 'balloon') {
            ent.y += ent.vy;
            if (Math.abs(ent.y - ent.originY) > 12) ent.vy *= -1;
            if (checkOverlap(GameState.player.x, GameState.player.y, GameState.player.w, GameState.player.h, ent.x, ent.y, 40, 40)) {
                ent.y = -999;
                sfx.playMorph();
                GameState.screenShake = 4;
                for (let i = 0; i < 16; i++) spawnDust(ent.x + 20, ent.y + 20, (Math.random()-0.5)*4, (Math.random()-0.5)*4, '#fde047', 5);
                if (ent.content === 'star') {
                    // 升级到下一个伙伴英雄
                    GameState.player.character = (GameState.player.character + 1) % 4;
                    if (GameState.player.character === 0) GameState.player.character = 1;
                    switchChar(GameState.player.character);
                    GameState.player.comicText = '🛡️ 伙伴合体!!';
                    GameState.player.comicTimer = 60;
                } else if (ent.content === 'heart') {
                    if (GameState.player.hp < GameState.player.maxHp) {
                        GameState.player.hp = Math.min(GameState.player.maxHp, GameState.player.hp + 1);
                    } else {
                        GameState.player.lives = Math.min(5, GameState.player.lives + 1);
                    }
                    ui.updateLivesHUD();
                }
            }
        }

        if (ent.type === 'carrot' && !ent.collected) {
            if (checkOverlap(GameState.player.x, GameState.player.y, GameState.player.w, GameState.player.h, ent.x, ent.y, 25, 35)) {
                ent.collected = true;
                GameState.player.carrots++;
                GameState.player.score += 100;
                sfx.playCarrot();
                for (let i = 0; i < 8; i++) spawnDust(ent.x + 12, ent.y + 16, (Math.random()-0.5)*2, -1.5, '#f97316', 4);
                document.getElementById('hud-carrots').innerText = GameState.player.carrots;
                document.getElementById('hud-score').innerText = (GameState.player.score < 100000 ? '0' : '') + GameState.player.score;

                if (GameState.player.carrots % 11 === 0 && (GameState.player.carrots / 11) % 2 === 1) {
                    const b = document.getElementById('banner-alert');
                    b.style.display = 'block';
                    b.innerText = `🛸 奇数倍 11 (${GameState.player.carrots}) 达成! DUCK VADER 太空船已锁定!`;
                    setTimeout(() => b.style.display = 'none', 4500);
                }
            }
        }

        if (ent.type === 'enemy' && ent.alive) {
            ent.anim += 0.12;
            if (ent.enemyType === 'bee') {
                // 小蜜蜂正弦波上下翻飞巡逻
                ent.x += ent.vx;
                ent.y = ent.originY + Math.sin(ent.anim * 2.5) * 22;
                if (ent.x < ent.minX || ent.x > ent.maxX) ent.vx *= -1;
            } else {
                // 老鼠与斗牛犬地面巡逻与转向检测
                ent.x += ent.vx;
                if (ent.x < ent.minX || ent.x > ent.maxX) ent.vx *= -1;
                const frontCol = Math.floor((ent.vx > 0 ? ent.x + ent.w + 2 : ent.x - 2) / TILE_SIZE);
                const midRow = Math.floor((ent.y + ent.h / 2) / TILE_SIZE);
                if (getTile(frontCol, midRow) > 0) ent.vx *= -1;
            }

            if (checkOverlap(GameState.player.x, GameState.player.y, GameState.player.w, GameState.player.h, ent.x, ent.y, ent.w, ent.h)) {
                if (GameState.player.dizzySpinTimer > 0 || GameState.player.isSliding || GameState.player.furrballPounceTimer > 0) {
                    // 滑铲冲撞、旋风龙卷或利爪飞扑击飞敌人！
                    ent.alive = false;
                    sfx.playStomp();
                    GameState.screenShake = 5;
                    GameState.player.score += 200;
                    for (let i = 0; i < 16; i++) spawnDust(ent.x + ent.w/2, ent.y + ent.h/2, (Math.random()-0.5)*5, -2, '#ef4444', 5);
                } else if (GameState.player.vy > 0 && (GameState.player.y + GameState.player.h - GameState.player.vy) <= ent.y + 16) {
                    // 空中踩头击倒敌人并反冲高跳！
                    ent.alive = false;
                    sfx.playStomp();
                    GameState.screenShake = 4;
                    GameState.player.score += 200;
                    GameState.player.vy = (GameState.keys.jump || GameState.keys.up) ? -12.5 : -8.5;
                    for (let i = 0; i < 16; i++) spawnDust(ent.x + ent.w/2, ent.y + ent.h/2, (Math.random()-0.5)*4, -2, '#ffffff', 5);
                } else if (GameState.player.invincibleTimer === 0 && !GameState.player.isDying && !GameState.player.isRespawning) {
                    if (triggerPartnerShieldSave()) {
                        // 伙伴替身保命机制触发！
                    } else {
                        // 初始巴斯特兔受创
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

        if (ent.type === 'goal' && !ent.reached) {
            if (checkOverlap(GameState.player.x, GameState.player.y, GameState.player.w, GameState.player.h, ent.x, ent.y, ent.w, ent.h)) {
                ent.reached = true;
                GameState.player.stageClear = true;
                GameState.player.victoryTimer = 300;
                GameState.player.vx = 0;
                sfx.playVictory();
                for (let i = 0; i < 50; i++) {
                    spawnDust(ent.x + 24, ent.y + 10, (Math.random()-0.5)*10, -Math.random()*8-2, ['#ffd214','#ef4444','#38bdf8','#4ade80','#f43f5e'][Math.floor(Math.random()*5)], 6);
                }
                setTimeout(() => { ui.showStageClearModal(); }, 600);
            }
        }
    });
}

export function checkOverlap(x1, y1, w1, h1, x2, y2, w2, h2) {
    return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}
