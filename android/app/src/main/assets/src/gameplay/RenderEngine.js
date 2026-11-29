import { CHARACTERS, MAP_COLS, MAP_ROWS, TILE_SIZE } from '../config/constants.js';
import { GameState } from '../core/GameState.js';
import { SPRITES } from '../core/AssetManager.js';

export function renderGame(ctx) {
    ctx.save();
    ctx.clearRect(0, 0, GameState.canvasW, GameState.canvasH);

    if (GameState.screenShake > 0.5) {
        ctx.translate((Math.random() - 0.5) * GameState.screenShake * 2, (Math.random() - 0.5) * GameState.screenShake * 2);
    }

    // 1. 绘制手绘背景全景 (Parallax Background) 与关卡专属光影
    if (GameState.currentStageIndex === 0) {
        // Stage 1: 原野阳光天空
        if (SPRITES.bgScreen.complete) {
            const bgW = Math.max(GameState.canvasW, GameState.canvasH * 1.778);
            const bgH = GameState.canvasH;
            const bgOffset = -(GameState.cameraX * 0.25) % bgW;
            let curX = bgOffset;
            while (curX < GameState.canvasW) {
                ctx.drawImage(SPRITES.bgScreen, curX, 0, bgW, bgH);
                curX += bgW;
            }
            if (bgOffset > 0) {
                ctx.drawImage(SPRITES.bgScreen, bgOffset - bgW, 0, bgW, bgH);
            }
        } else {
            ctx.fillStyle = '#60a5fa';
            ctx.fillRect(0, 0, GameState.canvasW, GameState.canvasH);
        }
    } else if (GameState.currentStageIndex === 1) {
        // Stage 2: 幽暗地穴紫晶渐变与悬浮晶簇
        const g = ctx.createLinearGradient(0, 0, 0, GameState.canvasH);
        g.addColorStop(0, '#0f0728');
        g.addColorStop(0.6, '#240f42');
        g.addColorStop(1, '#3b0764');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, GameState.canvasW, GameState.canvasH);

        // 远景晶簇剪影全景平铺
        ctx.fillStyle = 'rgba(192, 132, 252, 0.12)';
        const crystalCount = Math.ceil(GameState.canvasW / 80) + 4;
        for (let i = 0; i < crystalCount; i++) {
            const bx = (i * 90 - (GameState.cameraX * 0.15) % 90 + GameState.canvasW) % GameState.canvasW;
            ctx.beginPath();
            ctx.moveTo(bx, 0);
            ctx.lineTo(bx + 20, 80 + (i % 3) * 35);
            ctx.lineTo(bx + 40, 0);
            ctx.fill();
        }
    } else if (GameState.currentStageIndex === 2) {
        // Stage 3: 奇幻云海与彩虹朝霞三色渐变
        const g = ctx.createLinearGradient(0, 0, 0, GameState.canvasH);
        g.addColorStop(0, '#f472b6');
        g.addColorStop(0.4, '#bae6fd');
        g.addColorStop(1, '#fed7aa');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, GameState.canvasW, GameState.canvasH);

        // 远景粉白巨型云朵全景平铺
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        const cloudCount = Math.ceil(GameState.canvasW / 120) + 4;
        for (let i = 0; i < cloudCount; i++) {
            const cx = (i * 150 - (GameState.cameraX * 0.1) % 150 + GameState.canvasW) % GameState.canvasW;
            const cy = 120 + Math.sin(i * 1.5) * 40;
            ctx.beginPath();
            ctx.arc(cx, cy, 45, 0, Math.PI * 2);
            ctx.arc(cx + 35, cy - 15, 55, 0, Math.PI * 2);
            ctx.arc(cx + 70, cy, 45, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (GameState.currentStageIndex === 3) {
        // Stage 4: 达克·维德太空战舰宇宙深空背景
        const g = ctx.createLinearGradient(0, 0, 0, GameState.canvasH);
        g.addColorStop(0, '#020617');
        g.addColorStop(0.7, '#0f172a');
        g.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, GameState.canvasW, GameState.canvasH);

        // 闪烁宇宙群星全景平铺
        const t = Date.now() * 0.002;
        ctx.fillStyle = '#ffffff';
        const starCount = Math.ceil(GameState.canvasW / 18) + 10;
        for (let i = 0; i < starCount; i++) {
            const sx = (i * 67 + 31) % GameState.canvasW;
            const sy = (i * 43 + 17) % GameState.canvasH;
            const alpha = 0.3 + Math.sin(t + i) * 0.3;
            ctx.globalAlpha = Math.max(0.1, alpha);
            ctx.fillRect(sx, sy, 2, 2);
        }
        ctx.globalAlpha = 1.0;
    }

    // 2. 世界平移
    ctx.translate(-Math.floor(GameState.cameraX), 0);

    // 3. 绘制手绘瓦片与木质架构
    const startCol = Math.floor(GameState.cameraX / TILE_SIZE);
    const endCol = Math.min(MAP_COLS, startCol + Math.ceil(GameState.canvasW / TILE_SIZE) + 2);

    for (let c = startCol; c < endCol; c++) {
        for (let r = 0; r < MAP_ROWS; r++) {
            const tile = GameState.tileMap[r * MAP_COLS + c];
            if (tile === 0) continue;
            const px = c * TILE_SIZE;
            const py = r * TILE_SIZE;

            if (tile === 1) {
                // 关卡专属第一层地表
                if (GameState.currentStageIndex === 0) {
                    // 原野茂密草坪
                    const g = ctx.createLinearGradient(px, py, px, py + TILE_SIZE);
                    g.addColorStop(0, '#4ade80');
                    g.addColorStop(0.25, '#22c55e');
                    g.addColorStop(0.3, '#78350f');
                    g.addColorStop(1, '#451a03');
                    ctx.fillStyle = g;
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                    ctx.fillStyle = '#86efac';
                    for (let b = 0; b < 4; b++) {
                        ctx.beginPath();
                        ctx.moveTo(px + b * 10, py);
                        ctx.lineTo(px + b * 10 + 5, py - 5);
                        ctx.lineTo(px + b * 10 + 10, py);
                        ctx.fill();
                    }
                } else if (GameState.currentStageIndex === 1) {
                    // 地穴玄武岩石板与紫晶矿脉
                    const g = ctx.createLinearGradient(px, py, px, py + TILE_SIZE);
                    g.addColorStop(0, '#64748b');
                    g.addColorStop(0.3, '#334155');
                    g.addColorStop(1, '#1e1b4b');
                    ctx.fillStyle = g;
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                    ctx.fillStyle = '#c084fc';
                    ctx.fillRect(px, py, TILE_SIZE, 3);
                    ctx.fillStyle = '#e879f9';
                    ctx.fillRect(px + 12, py + 8, 4, 4);
                    ctx.fillRect(px + 28, py + 16, 5, 5);
                } else if (GameState.currentStageIndex === 2) {
                    // 彩虹天际浮云甲板
                    const g = ctx.createLinearGradient(px, py, px, py + TILE_SIZE);
                    g.addColorStop(0, '#fed7aa');
                    g.addColorStop(0.4, '#f472b6');
                    g.addColorStop(1, '#38bdf8');
                    ctx.fillStyle = g;
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                    ctx.fillStyle = '#ffffff';
                    for (let b = 0; b < 4; b++) {
                        ctx.beginPath();
                        ctx.arc(px + b * 10 + 5, py, 5, Math.PI, Math.PI * 2);
                        ctx.fill();
                    }
                } else {
                    // 战舰合金装甲甲板
                    const g = ctx.createLinearGradient(px, py, px, py + TILE_SIZE);
                    g.addColorStop(0, '#475569');
                    g.addColorStop(0.3, '#1e293b');
                    g.addColorStop(1, '#090d16');
                    ctx.fillStyle = g;
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

                    ctx.fillStyle = '#38bdf8';
                    ctx.fillRect(px, py, TILE_SIZE, 2); // 科技蓝光灯带
                }
            } else if (tile === 2) {
                // 关卡专属地底泥层/深层结构
                if (GameState.currentStageIndex === 0) {
                    ctx.fillStyle = '#451a03';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#78350f';
                    ctx.beginPath();
                    ctx.arc(px + 15, py + 15, 4, 0, Math.PI * 2);
                    ctx.arc(px + 28, py + 26, 5, 0, Math.PI * 2);
                    ctx.fill();
                } else if (GameState.currentStageIndex === 1) {
                    ctx.fillStyle = '#1e1b4b';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#581c87';
                    ctx.fillRect(px + 8, py + 12, 6, 6);
                } else if (GameState.currentStageIndex === 2) {
                    ctx.fillStyle = '#bae6fd';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.fillStyle = '#e0f2fe';
                    ctx.beginPath();
                    ctx.arc(px + 20, py + 20, 8, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                    ctx.strokeStyle = '#334155';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                }
            } else if (tile === 3) {
                // 3D 风格精雕木梁桥 / 天空栈道
                ctx.fillStyle = '#92400e';
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = '#b45309';
                ctx.fillRect(px, py, TILE_SIZE, 6);
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(px + 16, py + 16, 8, 8);
            } else if (tile === 4) {
                // 裂纹花岗岩石块 (迪兹旋风粉碎)
                ctx.fillStyle = '#64748b';
                ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(px + 6, py + 6); ctx.lineTo(px + 22, py + 20); ctx.lineTo(px + 16, py + 34);
                ctx.moveTo(px + 22, py + 20); ctx.lineTo(px + 34, py + 16);
                ctx.stroke();
            } else if (tile === 5) {
                // 攀爬高耸立木柱 (福宝飞檐走壁)
                ctx.fillStyle = '#92400e';
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                ctx.fillStyle = '#b45309';
                ctx.fillRect(px + 4, py, 6, TILE_SIZE);
            } else if (tile === 6) {
                // ☁️ 超级弹簧云朵跳板 (踩踏反冲超级跳)
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(px + 12, py + 22, 14, 0, Math.PI * 2);
                ctx.arc(px + 28, py + 22, 14, 0, Math.PI * 2);
                ctx.arc(px + 20, py + 14, 16, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fde047';
                ctx.beginPath();
                ctx.arc(px + 20, py + 8, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 1.5;
                ctx.stroke();
            } else if (tile === 7) {
                // 经典马里奥风格【?】神秘问号金块
                const g = ctx.createLinearGradient(px, py, px, py + TILE_SIZE);
                g.addColorStop(0, '#fef08a');
                g.addColorStop(0.5, '#f59e0b');
                g.addColorStop(1, '#d97706');
                ctx.fillStyle = g;
                ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);

                // 四角铆钉
                ctx.fillStyle = '#78350f';
                ctx.fillRect(px + 3, py + 3, 3, 3);
                ctx.fillRect(px + TILE_SIZE - 6, py + 3, 3, 3);
                ctx.fillRect(px + 3, py + TILE_SIZE - 6, 3, 3);
                ctx.fillRect(px + TILE_SIZE - 6, py + TILE_SIZE - 6, 3, 3);

                // 中央发光问号
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 22px -apple-system, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = 'rgba(0,0,0,0.5)';
                ctx.shadowBlur = 4;
                ctx.fillText('?', px + TILE_SIZE / 2, py + TILE_SIZE / 2 + 1);
                ctx.shadowBlur = 0;
            } else if (tile === 8) {
                // 顶过后的金属实心固态块 (Spent Block)
                ctx.fillStyle = '#64748b';
                ctx.fillRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.fillStyle = '#475569';
                ctx.fillRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6);
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(px + 4, py + 4, 3, 3);
                ctx.fillRect(px + TILE_SIZE - 7, py + 4, 3, 3);
                ctx.fillRect(px + 4, py + TILE_SIZE - 7, 3, 3);
                ctx.fillRect(px + TILE_SIZE - 7, py + TILE_SIZE - 7, 3, 3);
            }
        }
    }

    // 4. 绘制粒子
    GameState.particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.life / p.maxLife), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    });

    // 5. 绘制收集品与气球 (与参考图造型完全一致)
    GameState.entities.forEach(ent => {
        if (ent.type === 'carrot' && !ent.collected) {
            const cx = ent.x + 12;
            const cy = ent.y + 16;
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.ellipse(cx - 5, cy - 14, 4, 10, -0.4, 0, Math.PI * 2);
            ctx.ellipse(cx + 5, cy - 14, 4, 10, 0.4, 0, Math.PI * 2);
            ctx.ellipse(cx, cy - 16, 4, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.moveTo(cx - 9, cy - 6);
            ctx.quadraticCurveTo(cx - 7, cy + 14, cx, cy + 20);
            ctx.quadraticCurveTo(cx + 7, cy + 14, cx + 9, cy - 6);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fdba74';
            ctx.fillRect(cx - 6, cy - 2, 3, 10);
        }

        if (ent.type === 'balloon' && ent.y > 0) {
            const bx = ent.x + 20;
            const by = ent.y + 18;
            ctx.fillStyle = ent.content === 'star' ? '#eab308' : '#ef4444';
            ctx.beginPath();
            ctx.arc(bx, by, 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.arc(bx - 6, by - 6, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 14px -apple-system';
            ctx.textAlign = 'center';
            ctx.fillText(ent.content === 'star' ? '★' : '♥', bx, by + 5);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(bx, by + 18);
            ctx.lineTo(bx - 2, by + 32);
            ctx.stroke();
        }

        // 绘制中途存档里程钟 (Checkpoint Bell)
        if (ent.type === 'checkpoint') {
            const cx = ent.x;
            const cy = ent.y;
            // 柱身
            ctx.fillStyle = '#b45309';
            ctx.fillRect(cx + 16, cy + 18, 8, 62);
            // 顶端横梁
            ctx.fillStyle = '#92400e';
            ctx.fillRect(cx + 8, cy + 14, 24, 6);
            // 铜钟
            ctx.save();
            ctx.translate(cx + 20, cy + 24);
            if (ent.reached) {
                ctx.rotate(Math.sin(Date.now() * 0.01) * 0.2);
            }
            const bg = ctx.createLinearGradient(-10, -6, 10, 14);
            if (ent.reached) {
                bg.addColorStop(0, '#fef08a');
                bg.addColorStop(0.5, '#f59e0b');
                bg.addColorStop(1, '#ca8a04');
            } else {
                bg.addColorStop(0, '#94a3b8');
                bg.addColorStop(1, '#475569');
            }
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(0, 0, 8, Math.PI, 0);
            ctx.lineTo(10, 14);
            ctx.lineTo(-10, 14);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.restore();
            // 存档指示灯/锦旗
            ctx.fillStyle = ent.reached ? '#22c55e' : '#64748b';
            ctx.beginPath();
            ctx.arc(cx + 20, cy + 8, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // 绘制浮动移动平台 (Moving Platform)
        if (ent.type === 'platform') {
            const px = ent.x;
            const py = ent.y;
            const pw = ent.w;
            const ph = ent.h;
            const pg = ctx.createLinearGradient(px, py, px, py + ph);
            pg.addColorStop(0, '#38bdf8');
            pg.addColorStop(0.5, '#0284c7');
            pg.addColorStop(1, '#0369a1');
            ctx.fillStyle = pg;
            ctx.fillRect(px, py, pw, ph);
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px, py, pw, ph);

            // 科技条纹与警示箭头
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(px + 4, py + 2, pw - 8, 3);
            ctx.fillStyle = '#0c4a6e';
            for (let bx = px + 12; bx < px + pw - 12; bx += 18) {
                ctx.fillRect(bx, py + 7, 8, 4);
            }
        }

        // 绘制关底金色 Acme Acres 胜利大钟与旗帜
        if (ent.type === 'goal') {
            const gx = ent.x;
            const gy = ent.y;
            // 旗杆
            ctx.fillStyle = '#b45309';
            ctx.fillRect(gx + 20, gy, 8, 160);
            // 旗帜 (微风飘扬)
            const wave = Math.sin(Date.now() * 0.006) * 5;
            ctx.fillStyle = ent.reached ? '#ffd214' : '#ef4444';
            ctx.beginPath();
            ctx.moveTo(gx + 28, gy + 10);
            ctx.lineTo(gx + 66, gy + 26 + wave);
            ctx.lineTo(gx + 28, gy + 42);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // 关底金色 Acme 胜利大钟
            ctx.save();
            ctx.translate(gx + 24, gy - 2);
            if (ent.reached) {
                const swing = Math.sin(Date.now() * 0.015) * 0.25;
                ctx.rotate(swing);
            }
            // 挂钩
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, -14, 5, 0, Math.PI * 2);
            ctx.stroke();
            // 钟体 (金属光泽渐变)
            const bellG = ctx.createLinearGradient(-16, -10, 16, 16);
            bellG.addColorStop(0, '#fef08a');
            bellG.addColorStop(0.5, '#eab308');
            bellG.addColorStop(1, '#ca8a04');
            ctx.fillStyle = bellG;
            ctx.beginPath();
            ctx.arc(0, -6, 12, Math.PI, Math.PI * 2);
            ctx.quadraticCurveTo(15, 6, 18, 14);
            ctx.quadraticCurveTo(0, 16, -18, 14);
            ctx.quadraticCurveTo(-15, 6, -12, -6);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#854d0e';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            // 钟舌
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(0, 16, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // 绘制正统华纳动画手绘小怪 (老鼠、斗牛犬、小蜜蜂)
        if (ent.type === 'enemy' && ent.alive) {
            ctx.save();
            ctx.translate(ent.x + ent.w / 2, ent.y + ent.h);
            if (ent.vx > 0) ctx.scale(-1, 1); // 转向镜像

            if (ent.enemyType === 'rat') {
                const frame = Math.floor(ent.anim) % 2 === 0 ? SPRITES.enemies.rat1 : SPRITES.enemies.rat2;
                if (frame && frame.complete) {
                    const eh = 42;
                    const ew = Math.round(eh * (frame.width / frame.height));
                    ctx.drawImage(frame, -ew / 2, -eh, ew, eh);
                }
            } else if (ent.enemyType === 'bull') {
                const frame = Math.floor(ent.anim) % 2 === 0 ? SPRITES.enemies.bull1 : SPRITES.enemies.bull2;
                if (frame && frame.complete) {
                    const eh = 46;
                    const ew = Math.round(eh * (frame.width / frame.height));
                    ctx.drawImage(frame, -ew / 2, -eh, ew, eh);
                }
            } else if (ent.enemyType === 'bee') {
                const frame = SPRITES.enemies.bee;
                if (frame && frame.complete) {
                    const eh = 36;
                    const ew = Math.round(eh * (frame.width / frame.height));
                    const wingFlutter = 1 + Math.sin(ent.anim * 8) * 0.15;
                    ctx.scale(1, wingFlutter);
                    ctx.drawImage(frame, -ew / 2, -eh, ew, eh);
                }
            }
            ctx.restore();
        }
    });

    // 绘制 BOSS (DUCK VADER 达克·维德) & 激光弹
    if (GameState.boss.active) {
        ctx.save();
        ctx.translate(GameState.boss.x, GameState.boss.y);
        if (GameState.boss.vx > 0) ctx.scale(-1, 1);

        // 1. 动力悬浮喷射火焰
        const thrusterY = 32 + Math.random() * 8;
        const thrusterG = ctx.createRadialGradient(0, thrusterY, 2, 0, thrusterY, 18);
        thrusterG.addColorStop(0, '#fef08a');
        thrusterG.addColorStop(0.4, '#ef4444');
        thrusterG.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = thrusterG;
        ctx.beginPath();
        ctx.ellipse(0, thrusterY, 14, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // 2. 达克·维德漆黑霸气斗篷 (飘扬动效)
        const capeWave = Math.sin(Date.now() * 0.008) * 8;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(-16, -10);
        ctx.lineTo(-32 + capeWave, 28);
        ctx.lineTo(32 + capeWave, 28);
        ctx.lineTo(16, -10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 3. 达克·维德钛合金重甲鸭身 (受伤受击闪白)
        const isBlink = GameState.boss.hurtTimer > 0 && (Math.floor(GameState.boss.hurtTimer / 3) % 2 === 1);
        ctx.fillStyle = isBlink ? '#ffffff' : '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isBlink ? '#ef4444' : '#475569';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // 4. 维德头盔与达克面罩
        ctx.fillStyle = isBlink ? '#ffffff' : '#020617';
        ctx.beginPath();
        ctx.arc(0, -8, 20, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.ellipse(0, 4, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 5. 凶悍猩红发光目镜
        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 10;
        ctx.fillRect(-12, -10, 8, 4);
        ctx.fillRect(4, -10, 8, 4);
        ctx.shadowBlur = 0;

        // 6. BOSS 名字标识
        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 11px -apple-system';
        ctx.textAlign = 'center';
        ctx.fillText('DUCK VADER', 0, -32);

        ctx.restore();

        // 绘制红色高能激光弹
        GameState.boss.bullets.forEach(b => {
            ctx.save();
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 8;
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.ellipse(b.x, b.y, 14, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(b.x, b.y, 10, 2.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    // 6. 核心角色渲染：支持死亡旋转、降落伞重生、黄金护盾与漫画提示泡泡
    if (GameState.player.inDeathCeremony || GameState.player.invincibleTimer % 4 < 2 || GameState.player.isRespawning) {
        ctx.save();
        const px = Math.floor(GameState.player.x + GameState.player.w / 2);
        const py = Math.floor(GameState.player.y + GameState.player.h);
        ctx.translate(px, py);

        // 重生仪式感：绘制 Acme 经典红白相间降落伞
        if (GameState.player.isRespawning) {
            const chuteX = 0;
            const chuteY = -105;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-36, chuteY); ctx.lineTo(-10, -55);
            ctx.moveTo(36, chuteY); ctx.lineTo(10, -55);
            ctx.moveTo(-18, chuteY); ctx.lineTo(-5, -55);
            ctx.moveTo(18, chuteY); ctx.lineTo(5, -55);
            ctx.stroke();

            ctx.save();
            ctx.beginPath();
            ctx.arc(chuteX, chuteY, 40, Math.PI, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            for (let s = -40; s < 40; s += 16) {
                ctx.fillStyle = (Math.floor(s / 16) % 2 === 0) ? '#ef4444' : '#ffffff';
                ctx.fillRect(chuteX + s, chuteY - 40, 16, 40);
            }
            ctx.restore();
            ctx.strokeStyle = '#991b1b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(chuteX, chuteY, 40, Math.PI, Math.PI * 2);
            ctx.stroke();
        }

        // 黄金护盾：4 颗环绕主角旋转的护佑金星
        if (GameState.player.invincibleTimer > 0) {
            const starAngle = Date.now() * 0.007;
            for (let i = 0; i < 4; i++) {
                const a = starAngle + (i * Math.PI / 2);
                const sx = Math.cos(a) * 32;
                const sy = -36 + Math.sin(a) * 16;
                ctx.fillStyle = '#fde047';
                ctx.shadowColor = '#f59e0b';
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }

        // 死亡仪式感旋转或朝向翻转
        if (GameState.player.isDying) {
            ctx.rotate(GameState.player.deathRot);
        } else {
            ctx.scale(GameState.player.facing, 1);
        }

        if (GameState.player.character === CHARACTERS.BUSTER) {
            // 形变矩阵：落地缓冲弹性 Squash & 起跳拉伸 Stretch
            let sx = 1.0;
            let sy = 1.0;
            if (GameState.player.landSquash > 0.02) {
                sx = 1.0 + GameState.player.landSquash * 0.24;
                sy = 1.0 - GameState.player.landSquash * 0.22;
            } else if (GameState.player.jumpStretch > 0.02) {
                sx = 1.0 - GameState.player.jumpStretch * 0.12;
                sy = 1.0 + GameState.player.jumpStretch * 0.18;
            }
            ctx.scale(sx, sy);

            if ((GameState.player.isDying || GameState.player.hurtTimer > 0) && SPRITES.buster.hurt.complete) {
                // 1. 受击/死亡弹射击退动画：惊讶撞击、漫画星星眼、舌头微吐
                const img = SPRITES.buster.hurt;
                const sh = 82;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh - 6, sw, sh);
            } else if (GameState.player.victoryTimer > 0 && SPRITES.buster.victory.complete) {
                // 2. 胜利大拇指动画：高扬大拇指、招牌微笑、周围闪烁小星星
                const img = SPRITES.buster.victory;
                const sh = 84;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
                if (Math.random() < 0.3) {
                    spawnDust(GameState.player.x + (Math.random()-0.5)*50, GameState.player.y - Math.random()*50, 0, -1, '#fde047', 4);
                }
            } else if (GameState.player.isSliding && SPRITES.buster.slide.complete) {
                // 3. 原版经典腹部贴地滑铲：贴地破风，身后滚滚沙尘
                const img = SPRITES.buster.slide;
                const sh = 36;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.72, -sh - 2, sw, sh);
            } else if (GameState.player.skidTimer > 0 && SPRITES.buster.skid.complete) {
                // 4. 原版急停刹车（Skid）：后仰下蹲、脚后跟铲土、扬尘制动
                const img = SPRITES.buster.skid;
                const sh = 78;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.6, -sh, sw, sh);
            } else if (GameState.player.isCrouching && SPRITES.buster.crouch.complete) {
                // 5. 原版下蹲（Duck）：屈膝伏地、耳朵微垂、警惕大眼睛
                const img = SPRITES.buster.crouch;
                const sh = 52;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
            } else if (!GameState.player.onGround && SPRITES.buster.jump.complete) {
                // 6. 空中欢快飞跃：张开双手、长耳朵飘向脑后
                const img = SPRITES.buster.jump;
                const sh = 84;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh - 6, sw, sh);
            } else if (Math.abs(GameState.player.vx) > 0.3) {
                // 7. 纯正美式卡通 4 帧奔跑动画循环 (f1, f2, f3, f4)，彻底消除残影与速度线闪烁！
                const runImgs = [SPRITES.buster.run_f1, SPRITES.buster.run_f2, SPRITES.buster.run_f3, SPRITES.buster.run_f4];
                const img = runImgs[GameState.player.runFrame % 4];
                if (img && img.complete) {
                    const sh = 78;
                    const sw = Math.round(sh * (img.width / img.height));
                    const bob = (GameState.player.runFrame % 2 === 1) ? 2 : 0;
                    ctx.drawImage(img, -sw * 0.5, -sh + bob, sw, sh);
                }
            } else if (SPRITES.buster.idle.complete) {
                // 8. 鲜活有机待机呼吸：胸口与耳朵自然起伏
                const breath = Math.sin(GameState.player.idleTimer * 0.08) * 0.025;
                ctx.scale(1 - breath * 0.5, 1 + breath);

                if (GameState.player.idleTimer > 180 && (Math.floor(GameState.player.idleTimer / 100) % 2 === 1) && SPRITES.buster.victory.complete) {
                    const img = SPRITES.buster.victory;
                    const sh = 84;
                    const sw = Math.round(sh * (img.width / img.height));
                    ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
                } else {
                    const img = SPRITES.buster.idle;
                    const sh = 84;
                    const sw = Math.round(sh * (img.width / img.height));
                    ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
                }
            }
        } else if (GameState.player.character === CHARACTERS.PLUCKY) {
            if ((GameState.player.isDying || GameState.player.pluckyFlapTimer > 0) && SPRITES.plucky.flap.complete) {
                // 🦆 空中扇翅扑腾升空/受击弹射
                const img = SPRITES.plucky.flap;
                const sh = 76;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh - 4, sw, sh);
            } else if (GameState.player.pluckyGliding && SPRITES.plucky.glide.complete) {
                // 🦆 空中长空无重力展翅滑翔
                const img = SPRITES.plucky.glide;
                const sh = 66;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh - 6, sw, sh);
            } else if (!GameState.player.onGround && SPRITES.plucky.flap.complete) {
                // 🦆 空中下落展翅
                const img = SPRITES.plucky.flap;
                const sh = 76;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh - 4, sw, sh);
            } else if (Math.abs(GameState.player.vx) > 0.3) {
                // 🦆 4 帧纯手绘跑动循环，告别残影，脚步丝滑贴地
                const runImgs = [SPRITES.plucky.run1, SPRITES.plucky.run2, SPRITES.plucky.run3, SPRITES.plucky.run4];
                const img = runImgs[GameState.player.runFrame % 4];
                if (img && img.complete) {
                    const sh = 78;
                    const sw = Math.round(sh * (img.width / img.height));
                    const bob = (GameState.player.runFrame % 2 === 1) ? 2 : 0;
                    ctx.drawImage(img, -sw * 0.5, -sh + bob, sw, sh);
                }
            } else if (SPRITES.plucky.idle.complete) {
                // 🦆 待机呼吸微动
                const breath = Math.sin(GameState.player.idleTimer * 0.08) * 0.025;
                ctx.scale(1 - breath * 0.5, 1 + breath);
                const img = SPRITES.plucky.idle;
                const sh = 80;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
            }
        } else if (GameState.player.character === CHARACTERS.DIZZY) {
            if (GameState.player.dizzySpinTimer > 0 && SPRITES.dizzy.tornado.complete) {
                // 🌪️ 狂暴紫色暴风龙卷
                const img = SPRITES.dizzy.tornado;
                const sh = 110;
                const sw = Math.round(sh * (img.width / img.height));
                const wobble = (GameState.player.animTimer % 2 === 0 ? -3 : 3);
                ctx.drawImage(img, -sw * 0.5 + wobble, -sh + 4, sw, sh);
            } else if ((GameState.player.isDying || GameState.player.dizzyStunTimer > 0) && SPRITES.dizzy.stunned.complete) {
                // 🌪️ 眩晕眼花星星特效/受击
                const img = SPRITES.dizzy.stunned;
                const sh = 76;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);

                const starTime = Date.now() * 0.01;
                for (let i = 0; i < 3; i++) {
                    const angle = starTime + (i * Math.PI * 2 / 3);
                    const sx = Math.cos(angle) * 24;
                    const sy = -sh - 12 + Math.sin(angle) * 8;
                    ctx.fillStyle = '#fde047';
                    ctx.beginPath();
                    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (Math.abs(GameState.player.vx) > 0.3 && SPRITES.dizzy.run.complete) {
                // 🌪️ 迪兹张牙舞爪狂奔
                const img = SPRITES.dizzy.run;
                const sh = 80;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
            } else if (SPRITES.dizzy.idle.complete) {
                const img = SPRITES.dizzy.idle;
                const sh = 82;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
            }
        } else if (GameState.player.character === CHARACTERS.FURRBALL) {
            if (GameState.player.furrballClimbing && SPRITES.furrball.climb.complete) {
                // 🐱 利爪紧扣墙壁/高立木攀爬
                const img = SPRITES.furrball.climb;
                const sh = 88;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
            } else if ((GameState.player.isDying || GameState.player.furrballPounceTimer > 0 || !GameState.player.onGround) && SPRITES.furrball.jump.complete) {
                // 🐱 空中飞跃或地面利爪飞扑
                const img = SPRITES.furrball.jump;
                const sh = 78;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh - 2, sw, sh);
            } else if (Math.abs(GameState.player.vx) > 0.3) {
                // 🐱 4 帧猫咪轻盈漫步循环
                const walkImgs = [SPRITES.furrball.walk1, SPRITES.furrball.walk2, SPRITES.furrball.walk3, SPRITES.furrball.walk4];
                const img = walkImgs[GameState.player.runFrame % 4];
                if (img && img.complete) {
                    const sh = 78;
                    const sw = Math.round(sh * (img.width / img.height));
                    ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
                }
            } else if (SPRITES.furrball.idle.complete) {
                const img = SPRITES.furrball.idle;
                const sh = 84;
                const sw = Math.round(sh * (img.width / img.height));
                ctx.drawImage(img, -sw * 0.5, -sh, sw, sh);
            }
        }

        // 漫画气泡与眼花眩晕星
        if (GameState.player.comicText && GameState.player.comicTimer > 0) {
            ctx.save();
            if (!GameState.player.isDying) ctx.scale(GameState.player.facing, 1);
            const bX = 0;
            const bY = -105;
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(bX, bY, 48, 20, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(bX - 6, bY + 18);
            ctx.lineTo(bX - 10, bY + 30);
            ctx.lineTo(bX + 4, bY + 18);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ef4444';
            ctx.font = '900 13px -apple-system, Impact';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(GameState.player.comicText, bX, bY);
            ctx.restore();
        }

        if (GameState.player.isDying) {
            const dizzyT = Date.now() * 0.012;
            for (let i = 0; i < 3; i++) {
                const a = dizzyT + (i * Math.PI * 2 / 3);
                const dx = Math.cos(a) * 22;
                const dy = -60 + Math.sin(a) * 8;
                ctx.fillStyle = '#fde047';
                ctx.beginPath();
                ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.restore();
    }

    // 死亡仪式感红色边缘暗角晕影
    if (GameState.player.isDying) {
        ctx.save();
        const vig = ctx.createRadialGradient(GameState.canvasW/2, GameState.canvasH/2, 100, GameState.canvasW/2, GameState.canvasH/2, GameState.canvasW * 0.7);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(185, 28, 28, 0.45)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, GameState.canvasW, GameState.canvasH);
        ctx.restore();
    }

    ctx.restore();
}
