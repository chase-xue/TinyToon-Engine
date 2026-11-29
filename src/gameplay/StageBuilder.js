import { MAP_COLS, MAP_ROWS, TILE_SIZE } from '../config/constants.js';
import { GameState } from '../core/GameState.js';
import { ui } from '../ui/UIManager.js';

// 关卡地形构建通用辅助函数
function fillGround(startCol, endCol, groundRow = 11, bottomRow = 13, topTile = 1, subTile = 2) {
    for (let c = startCol; c <= endCol; c++) {
        if (c < 0 || c >= MAP_COLS) continue;
        for (let r = groundRow; r <= bottomRow; r++) {
            if (r < 0 || r >= MAP_ROWS) continue;
            GameState.tileMap[r * MAP_COLS + c] = (r === groundRow) ? topTile : subTile;
        }
    }
}

function fillPlatform(startCol, endCol, row, tileType = 3) {
    for (let c = startCol; c <= endCol; c++) {
        if (c < 0 || c >= MAP_COLS || row < 0 || row >= MAP_ROWS) continue;
        GameState.tileMap[row * MAP_COLS + c] = tileType;
    }
}

function fillPillar(col, startRow, endRow, tileType = 5) {
    if (col < 0 || col >= MAP_COLS) return;
    for (let r = startRow; r <= endRow; r++) {
        if (r < 0 || r >= MAP_ROWS) continue;
        GameState.tileMap[r * MAP_COLS + col] = tileType;
    }
}

function fillStairs(startCol, startRow, steps, dir = 1, tileType = 4) {
    for (let s = 0; s < steps; s++) {
        const col = startCol + s * dir;
        const row = startRow - s;
        if (col < 0 || col >= MAP_COLS) continue;
        for (let r = row; r < MAP_ROWS; r++) {
            GameState.tileMap[r * MAP_COLS + col] = tileType;
        }
    }
}

function addCarrotRow(startCol, endCol, row, spacing = 1) {
    for (let c = startCol; c <= endCol; c += spacing) {
        GameState.entities.push({ type: 'carrot', x: c * TILE_SIZE + 8, y: row * TILE_SIZE + 4, collected: false });
    }
}

function addCarrotArc(centerCol, topRow, radiusCols = 3) {
    for (let i = -radiusCols; i <= radiusCols; i++) {
        const c = centerCol + i;
        const rOffset = Math.round((i * i) / (radiusCols + 1));
        const r = topRow + rOffset;
        GameState.entities.push({ type: 'carrot', x: c * TILE_SIZE + 8, y: r * TILE_SIZE + 4, collected: false });
    }
}



// 1. STAGE 1: 🐰 阳光原野与绿茵丘陵 (Acme Acres) - 240 列马里奥超长大关
function buildStage1() {
    GameState.tileMap.fill(0);
    GameState.entities = [];

    // [区域 1: 阳光平原与跳跃初试 (cols 0-50)]
    fillGround(0, 32);
    // 木拱桥 (cols 12-18)
    GameState.tileMap[10 * MAP_COLS + 12] = 3;
    fillPlatform(13, 17, 9, 3);
    GameState.tileMap[10 * MAP_COLS + 18] = 3;
    // 问号宝箱与砖块
    GameState.tileMap[7 * MAP_COLS + 15] = 7; // ? block
    GameState.tileMap[7 * MAP_COLS + 14] = 4;
    GameState.tileMap[7 * MAP_COLS + 16] = 4;
    // 丘陵阶梯
    fillStairs(22, 10, 3, 1, 4);
    fillStairs(26, 8, 3, -1, 4);
    // 深渊 1 (cols 33-38) 与跨渊木桩
    fillPlatform(34, 35, 9, 3);
    fillPlatform(37, 37, 10, 3);

    // [区域 2: 连环深渊与第一中途站 (cols 39-95)]
    fillGround(39, 78);
    GameState.tileMap[7 * MAP_COLS + 45] = 7;
    GameState.tileMap[7 * MAP_COLS + 47] = 7;
    GameState.tileMap[7 * MAP_COLS + 49] = 7;
    // 福宝攀爬木柱
    fillPillar(58, 4, 10, 5);
    fillPlatform(56, 61, 4, 3);
    // 贴地滑铲低矮石梁 (cols 65-70)
    fillPlatform(65, 70, 9, 4);
    // 中途存档点 1 (col 75)
    GameState.entities.push({ type: 'checkpoint', id: 1, x: 75 * TILE_SIZE, y: 380, reached: false });
    // 巨型深渊 2 (cols 79-85) 与移动浮台
    GameState.entities.push({ type: 'platform', x: 79 * TILE_SIZE, y: 380, w: 80, h: 16, vx: 1.2, minX: 79 * TILE_SIZE, maxX: 84 * TILE_SIZE, originY: 380 });

    // [区域 3: 高空栈道与秘密滑铲地道 (cols 86-145)]
    fillGround(86, 118);
    // 高空双层栈道
    fillPlatform(90, 102, 7, 3);
    GameState.tileMap[4 * MAP_COLS + 96] = 7; // 高空问号
    // 地面阻挡大石 (迪兹旋风粉碎)
    GameState.tileMap[10 * MAP_COLS + 106] = 4;
    GameState.tileMap[9 * MAP_COLS + 106] = 4;
    GameState.tileMap[8 * MAP_COLS + 106] = 4;
    // 阶梯金字塔
    fillStairs(110, 10, 4, 1, 4);
    // 深渊 3 (cols 119-126)
    fillPlatform(121, 122, 9, 3);
    fillPlatform(124, 125, 8, 3);

    // [区域 4: 森林古木与第二中途站 (cols 127-190)]
    fillGround(127, 158);
    // 中途存档点 2 (col 155)
    GameState.entities.push({ type: 'checkpoint', id: 2, x: 155 * TILE_SIZE, y: 380, reached: false });
    // 树木立柱丛林 (福宝利爪攀爬)
    fillPillar(135, 4, 10, 5);
    fillPillar(142, 3, 10, 5);
    fillPlatform(134, 144, 3, 3);
    GameState.tileMap[2 * MAP_COLS + 139] = 7; // 树顶隐秘宝箱
    // 裂谷深渊 4 (cols 159-166) 与移动浮台
    GameState.entities.push({ type: 'platform', x: 159 * TILE_SIZE, y: 360, w: 80, h: 16, vx: -1.3, minX: 159 * TILE_SIZE, maxX: 165 * TILE_SIZE, originY: 360 });

    // [区域 5: 冲刺长廊与 Acme 胜利大钟 (cols 167-238)]
    fillGround(167, 185);
    fillPillar(175, 4, 10, 5);
    // 深渊 5 (cols 186-191)
    fillPlatform(188, 189, 9, 3);
    fillGround(192, 238);
    // 终点前巨型马里奥式胜利大台阶
    fillStairs(200, 10, 6, 1, 4);
    fillPlatform(206, 210, 5, 4);
    // 关底金色 Acme 胜利大钟 (col 212)
    GameState.entities.push({ type: 'goal', x: 212 * TILE_SIZE, y: 280, w: 48, h: 160, reached: false });

    // 道具气球
    GameState.entities.push(
        { type: 'balloon', x: 15 * TILE_SIZE, y: 200, vy: 0.35, originY: 200, content: 'star' },
        { type: 'balloon', x: 48 * TILE_SIZE, y: 180, vy: 0.35, originY: 180, content: 'heart' },
        { type: 'balloon', x: 96 * TILE_SIZE, y: 100, vy: 0.35, originY: 100, content: 'star' },
        { type: 'balloon', x: 139 * TILE_SIZE, y: 60, vy: 0.35, originY: 60, content: 'heart' },
        { type: 'balloon', x: 175 * TILE_SIZE, y: 120, vy: 0.35, originY: 120, content: 'star' },
        { type: 'balloon', x: 204 * TILE_SIZE, y: 140, vy: 0.35, originY: 140, content: 'heart' }
    );

    // 敌人巡逻队
    GameState.entities.push(
        { type: 'enemy', enemyType: 'rat', x: 10 * TILE_SIZE, y: 404, vx: -1.0, w: 38, h: 36, minX: 8 * TILE_SIZE, maxX: 12 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 28 * TILE_SIZE, y: 404, vx: 1.1, w: 38, h: 36, minX: 25 * TILE_SIZE, maxX: 31 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 44 * TILE_SIZE, y: 398, vx: -0.9, w: 44, h: 42, minX: 41 * TILE_SIZE, maxX: 49 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 55 * TILE_SIZE, y: 240, vx: 1.0, originY: 240, w: 34, h: 34, minX: 52 * TILE_SIZE, maxX: 62 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 70 * TILE_SIZE, y: 404, vx: -1.1, w: 38, h: 36, minX: 66 * TILE_SIZE, maxX: 74 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 94 * TILE_SIZE, y: 398, vx: 1.0, w: 44, h: 42, minX: 89 * TILE_SIZE, maxX: 100 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 115 * TILE_SIZE, y: 220, vx: -1.2, originY: 220, w: 34, h: 34, minX: 110 * TILE_SIZE, maxX: 122 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 133 * TILE_SIZE, y: 404, vx: 1.0, w: 38, h: 36, minX: 129 * TILE_SIZE, maxX: 138 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 150 * TILE_SIZE, y: 398, vx: -1.0, w: 44, h: 42, minX: 145 * TILE_SIZE, maxX: 154 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 172 * TILE_SIZE, y: 200, vx: 1.1, originY: 200, w: 34, h: 34, minX: 168 * TILE_SIZE, maxX: 180 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 196 * TILE_SIZE, y: 404, vx: -1.1, w: 38, h: 36, minX: 193 * TILE_SIZE, maxX: 200 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 218 * TILE_SIZE, y: 398, vx: 1.0, w: 44, h: 42, minX: 214 * TILE_SIZE, maxX: 228 * TILE_SIZE, alive: true, anim: 0 }
    );

    // 金灿胡萝卜
    addCarrotRow(5, 8, 10);
    addCarrotArc(15, 6, 2);
    addCarrotRow(23, 27, 7);
    addCarrotRow(41, 46, 10);
    addCarrotArc(58, 2, 3);
    addCarrotRow(66, 70, 8);
    addCarrotRow(74, 76, 9);
    addCarrotRow(91, 101, 6, 2);
    addCarrotArc(123, 6, 2);
    addCarrotRow(131, 136, 10);
    addCarrotArc(139, 1, 3);
    addCarrotRow(150, 154, 9);
    addCarrotRow(170, 174, 10);
    addCarrotArc(189, 7, 2);
    addCarrotRow(198, 203, 9);
    addCarrotRow(207, 210, 4);
}

// 2. STAGE 2: 💎 幽暗地穴与紫晶矿坑 (Crystal Caverns) - 240 列马里奥超长大关
function buildStage2() {
    GameState.tileMap.fill(0);
    GameState.entities = [];

    // [区域 1: 矿坑坑道与玄武岩屏障 (cols 0-50)]
    fillGround(0, 26);
    // 迪兹主场：大面积阻挡通道的裂纹玄武岩巨石 (cols 12-16)
    for (let c = 12; c <= 16; c++) {
        GameState.tileMap[8 * MAP_COLS + c] = 4;
        GameState.tileMap[9 * MAP_COLS + c] = 4;
        GameState.tileMap[10 * MAP_COLS + c] = 4;
    }
    GameState.tileMap[7 * MAP_COLS + 14] = 7; // ? block
    // 毒酸池 1 (cols 27-33) 与水晶桥
    fillPlatform(28, 32, 8, 3);

    // [区域 2: 矿车轨道与第一中途站 (cols 34-95)]
    fillGround(34, 76);
    fillPlatform(38, 48, 7, 3);
    GameState.tileMap[4 * MAP_COLS + 43] = 7;
    // 矿道低矮滑铲通道 (cols 54-60)
    fillPlatform(54, 60, 9, 4);
    // 中途存档点 1 (col 74)
    GameState.entities.push({ type: 'checkpoint', id: 1, x: 74 * TILE_SIZE, y: 380, reached: false });
    // 酸液深坑 2 (cols 77-85) 与移动浮台
    GameState.entities.push({ type: 'platform', x: 77 * TILE_SIZE, y: 380, w: 80, h: 16, vx: 1.1, minX: 77 * TILE_SIZE, maxX: 83 * TILE_SIZE, originY: 380 });

    // [区域 3: 紫晶垂直竖井与攀爬矿梁 (cols 86-145)]
    fillGround(86, 120);
    // 福宝攀爬竖井：多根垂直攀爬木梁 (cols 96, 102, 108, rows 3-10)
    fillPillar(96, 3, 10, 5);
    fillPillar(102, 3, 10, 5);
    fillPillar(108, 3, 10, 5);
    fillPlatform(95, 109, 3, 3);
    GameState.tileMap[2 * MAP_COLS + 102] = 7;
    // 巨石堆 (cols 114-118)
    for (let c = 114; c <= 118; c++) {
        GameState.tileMap[9 * MAP_COLS + c] = 4;
        GameState.tileMap[10 * MAP_COLS + c] = 4;
    }
    // 深渊 3 (cols 121-128) 与浮石
    fillPlatform(123, 124, 9, 3);
    fillPlatform(126, 127, 8, 3);

    // [区域 4: 晶石迷宫与第二中途站 (cols 129-190)]
    fillGround(129, 158);
    GameState.entities.push({ type: 'checkpoint', id: 2, x: 155 * TILE_SIZE, y: 380, reached: false });
    fillPlatform(134, 146, 7, 3);
    GameState.tileMap[5 * MAP_COLS + 140] = 7;
    fillPillar(148, 4, 10, 5);
    // 酸液深潭 4 (cols 159-168) 与移动浮台
    GameState.entities.push({ type: 'platform', x: 159 * TILE_SIZE, y: 360, w: 80, h: 16, vx: -1.2, minX: 159 * TILE_SIZE, maxX: 166 * TILE_SIZE, originY: 360 });

    // [区域 5: 钟乳石大殿与 Acme 胜利大钟 (cols 169-238)]
    fillGround(169, 238);
    // 巨大钟乳石倒挂与滑铲通道 (cols 176-184)
    fillPlatform(176, 184, 9, 4);
    fillStairs(195, 10, 5, 1, 4);
    fillPlatform(200, 208, 6, 3);
    GameState.tileMap[4 * MAP_COLS + 204] = 7;
    // 关底金色 Acme 胜利大钟 (col 212)
    GameState.entities.push({ type: 'goal', x: 212 * TILE_SIZE, y: 280, w: 48, h: 160, reached: false });

    // 道具气球
    GameState.entities.push(
        { type: 'balloon', x: 14 * TILE_SIZE, y: 180, vy: 0.35, originY: 180, content: 'star' },
        { type: 'balloon', x: 43 * TILE_SIZE, y: 100, vy: 0.35, originY: 100, content: 'heart' },
        { type: 'balloon', x: 102 * TILE_SIZE, y: 60, vy: 0.35, originY: 60, content: 'star' },
        { type: 'balloon', x: 140 * TILE_SIZE, y: 140, vy: 0.35, originY: 140, content: 'heart' },
        { type: 'balloon', x: 178 * TILE_SIZE, y: 120, vy: 0.35, originY: 120, content: 'star' },
        { type: 'balloon', x: 204 * TILE_SIZE, y: 160, vy: 0.35, originY: 160, content: 'heart' }
    );

    // 敌人巡逻队
    GameState.entities.push(
        { type: 'enemy', enemyType: 'rat', x: 8 * TILE_SIZE, y: 404, vx: 1.1, w: 38, h: 36, minX: 5 * TILE_SIZE, maxX: 11 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 22 * TILE_SIZE, y: 260, vx: -1.0, originY: 260, w: 34, h: 34, minX: 18 * TILE_SIZE, maxX: 25 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 40 * TILE_SIZE, y: 398, vx: -1.0, w: 44, h: 42, minX: 36 * TILE_SIZE, maxX: 46 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 62 * TILE_SIZE, y: 240, vx: 1.2, originY: 240, w: 34, h: 34, minX: 58 * TILE_SIZE, maxX: 68 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 70 * TILE_SIZE, y: 404, vx: -1.0, w: 38, h: 36, minX: 66 * TILE_SIZE, maxX: 73 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 90 * TILE_SIZE, y: 398, vx: 1.0, w: 44, h: 42, minX: 86 * TILE_SIZE, maxX: 94 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 112 * TILE_SIZE, y: 220, vx: -1.1, originY: 220, w: 34, h: 34, minX: 108 * TILE_SIZE, maxX: 118 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 135 * TILE_SIZE, y: 404, vx: 1.0, w: 38, h: 36, minX: 130 * TILE_SIZE, maxX: 142 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 152 * TILE_SIZE, y: 398, vx: -1.1, w: 44, h: 42, minX: 147 * TILE_SIZE, maxX: 156 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 174 * TILE_SIZE, y: 240, vx: 1.0, originY: 240, w: 34, h: 34, minX: 170 * TILE_SIZE, maxX: 182 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 190 * TILE_SIZE, y: 404, vx: -1.0, w: 38, h: 36, minX: 186 * TILE_SIZE, maxX: 195 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 218 * TILE_SIZE, y: 398, vx: 1.0, w: 44, h: 42, minX: 214 * TILE_SIZE, maxX: 226 * TILE_SIZE, alive: true, anim: 0 }
    );

    // 紫晶胡萝卜
    addCarrotRow(6, 10, 10);
    addCarrotRow(18, 24, 10);
    addCarrotArc(30, 6, 2);
    addCarrotRow(39, 47, 6);
    addCarrotRow(55, 59, 8);
    addCarrotRow(68, 72, 10);
    addCarrotArc(102, 1, 3);
    addCarrotRow(123, 127, 7);
    addCarrotRow(135, 145, 6);
    addCarrotRow(150, 154, 10);
    addCarrotArc(163, 6, 2);
    addCarrotRow(177, 183, 8);
    addCarrotRow(196, 202, 9);
    addCarrotArc(204, 3, 2);
    addCarrotRow(216, 222, 10);
}

// 3. STAGE 3: ☁️ 奇幻云海与彩虹天际 (Rainbow Peaks) - 240 列马里奥超长大关
function buildStage3() {
    GameState.tileMap.fill(0);
    GameState.entities = [];

    // [区域 1: 彩虹浮岛与弹簧初试 (cols 0-50)]
    fillGround(0, 18);
    GameState.tileMap[7 * MAP_COLS + 10] = 7;
    // 弹簧浮云 (col 22, 26, row 10, tile === 6)
    GameState.tileMap[10 * MAP_COLS + 22] = 6;
    GameState.tileMap[8 * MAP_COLS + 24] = 3;
    GameState.tileMap[10 * MAP_COLS + 26] = 6;
    fillGround(28, 46);
    fillPlatform(34, 42, 8, 3);
    GameState.tileMap[6 * MAP_COLS + 38] = 7;

    // [区域 2: 飞跃千丈彩虹与第一中途站 (cols 47-95)]
    // 巨大云端断崖 1 (cols 47-58) 与移动云梯
    GameState.entities.push({ type: 'platform', x: 48 * TILE_SIZE, y: 360, w: 80, h: 16, vx: 1.3, minX: 48 * TILE_SIZE, maxX: 56 * TILE_SIZE, originY: 360 });
    fillGround(59, 78);
    // 中途存档点 1 (col 76)
    GameState.entities.push({ type: 'checkpoint', id: 1, x: 76 * TILE_SIZE, y: 380, reached: false });
    // 彩虹阶梯 (cols 64-70, rows 6-10)
    for (let i = 0; i < 5; i++) GameState.tileMap[(10 - i) * MAP_COLS + (65 + i)] = 3;

    // [区域 3: 天空神殿与长空翱翔 (cols 79-145)]
    // 跨渊 2 (cols 79-92) - 普拉基鸭翱翔！
    GameState.tileMap[9 * MAP_COLS + 82] = 6;
    GameState.tileMap[7 * MAP_COLS + 86] = 3;
    GameState.tileMap[9 * MAP_COLS + 90] = 6;
    fillGround(93, 126);
    // 天空神殿主殿与天堂之柱
    fillPlatform(100, 116, 6, 3);
    fillPillar(104, 6, 10, 5);
    fillPillar(112, 6, 10, 5);
    GameState.tileMap[4 * MAP_COLS + 108] = 7;
    // 冲刺飞跃天桥 (cols 120-125, row 8)
    fillPlatform(120, 125, 8, 3);

    // [区域 4: 暴风云带与第二中途站 (cols 127-190)]
    // 深渊 3 (cols 127-138) 与移动浮台
    GameState.entities.push({ type: 'platform', x: 128 * TILE_SIZE, y: 340, w: 80, h: 16, vx: -1.2, minX: 128 * TILE_SIZE, maxX: 136 * TILE_SIZE, originY: 340 });
    fillGround(139, 160);
    // 中途存档点 2 (col 156)
    GameState.entities.push({ type: 'checkpoint', id: 2, x: 156 * TILE_SIZE, y: 380, reached: false });
    GameState.tileMap[9 * MAP_COLS + 148] = 6;
    fillPlatform(149, 154, 7, 3);
    GameState.tileMap[5 * MAP_COLS + 151] = 7;
    // 绝壁裂隙 (cols 161-172)
    fillPlatform(164, 165, 8, 3);
    GameState.tileMap[10 * MAP_COLS + 168] = 6;

    // [区域 5: 最终彩虹长廊与 Acme 胜利大钟 (cols 173-238)]
    fillGround(173, 238);
    fillStairs(185, 10, 5, 1, 4);
    fillPlatform(192, 204, 6, 3);
    GameState.tileMap[4 * MAP_COLS + 198] = 7;
    // 关底金色 Acme 胜利大钟 (col 212)
    GameState.entities.push({ type: 'goal', x: 212 * TILE_SIZE, y: 280, w: 48, h: 160, reached: false });

    // 道具气球
    GameState.entities.push(
        { type: 'balloon', x: 10 * TILE_SIZE, y: 160, vy: 0.35, originY: 160, content: 'star' },
        { type: 'balloon', x: 38 * TILE_SIZE, y: 120, vy: 0.35, originY: 120, content: 'heart' },
        { type: 'balloon', x: 108 * TILE_SIZE, y: 80, vy: 0.35, originY: 80, content: 'star' },
        { type: 'balloon', x: 151 * TILE_SIZE, y: 100, vy: 0.35, originY: 100, content: 'heart' },
        { type: 'balloon', x: 188 * TILE_SIZE, y: 140, vy: 0.35, originY: 140, content: 'star' },
        { type: 'balloon', x: 206 * TILE_SIZE, y: 120, vy: 0.35, originY: 120, content: 'heart' }
    );

    // 敌人巡逻队
    GameState.entities.push(
        { type: 'enemy', enemyType: 'bee', x: 14 * TILE_SIZE, y: 220, vx: 1.2, originY: 220, w: 34, h: 34, minX: 10 * TILE_SIZE, maxX: 17 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 36 * TILE_SIZE, y: 200, vx: -1.2, originY: 200, w: 34, h: 34, minX: 30 * TILE_SIZE, maxX: 42 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 62 * TILE_SIZE, y: 404, vx: 1.0, w: 38, h: 36, minX: 60 * TILE_SIZE, maxX: 72 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 86 * TILE_SIZE, y: 180, vx: 1.1, originY: 180, w: 34, h: 34, minX: 82 * TILE_SIZE, maxX: 91 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 98 * TILE_SIZE, y: 398, vx: -1.0, w: 44, h: 42, minX: 95 * TILE_SIZE, maxX: 106 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 114 * TILE_SIZE, y: 160, vx: -1.3, originY: 160, w: 34, h: 34, minX: 108 * TILE_SIZE, maxX: 120 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 145 * TILE_SIZE, y: 404, vx: 1.1, w: 38, h: 36, minX: 140 * TILE_SIZE, maxX: 152 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 164 * TILE_SIZE, y: 200, vx: 1.0, originY: 200, w: 34, h: 34, minX: 162 * TILE_SIZE, maxX: 170 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 180 * TILE_SIZE, y: 398, vx: -1.0, w: 44, h: 42, minX: 175 * TILE_SIZE, maxX: 188 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 200 * TILE_SIZE, y: 160, vx: -1.2, originY: 160, w: 34, h: 34, minX: 194 * TILE_SIZE, maxX: 208 * TILE_SIZE, alive: true, anim: 0 }
    );

    // 彩虹金胡萝卜
    addCarrotRow(4, 9, 10);
    addCarrotArc(24, 5, 2);
    addCarrotRow(35, 41, 7);
    addCarrotArc(52, 6, 2);
    addCarrotRow(66, 70, 5);
    addCarrotArc(86, 4, 3);
    addCarrotRow(101, 115, 5, 2);
    addCarrotArc(132, 5, 2);
    addCarrotRow(141, 146, 10);
    addCarrotRow(150, 154, 6);
    addCarrotArc(167, 5, 2);
    addCarrotRow(175, 180, 10);
    addCarrotRow(193, 203, 5, 2);
    addCarrotRow(216, 222, 10);
}

// 4. STAGE 4: 🛸 最终决战：达克·维德太空战舰 (Duck Vader Boss Stage) - 240 列马里奥超长大关
function buildStage4() {
    GameState.tileMap.fill(0);
    GameState.entities = [];

    // [区域 1: 战舰外层甲板 (cols 0-60)]
    fillGround(0, 48);
    GameState.tileMap[7 * MAP_COLS + 16] = 7;
    GameState.tileMap[10 * MAP_COLS + 24] = 4;
    GameState.tileMap[9 * MAP_COLS + 24] = 4;
    fillPlatform(28, 36, 8, 3);
    GameState.tileMap[6 * MAP_COLS + 32] = 7;
    // 反应堆裂隙 1 (cols 49-58) 与等离子浮台
    GameState.entities.push({ type: 'platform', x: 49 * TILE_SIZE, y: 380, w: 80, h: 16, vx: 1.2, minX: 49 * TILE_SIZE, maxX: 56 * TILE_SIZE, originY: 380 });

    // [区域 2: 能源核心走廊与第一中途站 (cols 59-115)]
    fillGround(59, 86);
    // 中途存档点 1 (col 82)
    GameState.entities.push({ type: 'checkpoint', id: 1, x: 82 * TILE_SIZE, y: 380, reached: false });
    fillPlatform(66, 74, 8, 3);
    GameState.tileMap[6 * MAP_COLS + 70] = 7;
    // 激光防御阵列 (cols 87-98)
    fillPlatform(87, 98, 9, 4);
    fillGround(99, 148);

    // [区域 3: 动力竖井与第二中途站 (cols 116-175)]
    fillPillar(112, 3, 10, 5);
    fillPillar(120, 3, 10, 5);
    fillPlatform(110, 122, 3, 3);
    GameState.tileMap[2 * MAP_COLS + 116] = 7;
    fillPlatform(130, 142, 7, 3);
    GameState.tileMap[5 * MAP_COLS + 136] = 7;
    // 中途存档点 2 (col 152)
    GameState.entities.push({ type: 'checkpoint', id: 2, x: 152 * TILE_SIZE, y: 380, reached: false });
    // 战舰尾焰深渊 (cols 153-165) 与移动浮台
    GameState.entities.push({ type: 'platform', x: 153 * TILE_SIZE, y: 360, w: 80, h: 16, vx: -1.3, minX: 153 * TILE_SIZE, maxX: 163 * TILE_SIZE, originY: 360 });

    // [区域 4: 王座前厅与补给站 (cols 166-195)]
    fillGround(166, 195);
    fillPlatform(174, 186, 8, 3);
    GameState.tileMap[6 * MAP_COLS + 180] = 7;

    // [区域 5: 决战达克·维德竞技场 (cols 196-238)]
    fillGround(196, 238);
    // 竞技场左侧悬浮台阶 (cols 202-207, row 8)
    fillPlatform(202, 207, 8, 3);
    // 竞技场右侧悬浮台阶 (cols 224-229, row 8)
    fillPlatform(224, 229, 8, 3);
    // 竞技场中央升降踏板 (cols 213-218, row 9)
    fillPlatform(213, 218, 9, 3);

    // 激活 BOSS DUCK VADER
    GameState.boss.active = true;
    GameState.boss.x = 8400;
    GameState.boss.y = 200;
    GameState.boss.arenaBaseX = 8200;
    GameState.boss.hp = 5;
    GameState.boss.maxHp = 5;
    GameState.boss.timer = 0;
    GameState.boss.state = 'hover';
    GameState.boss.stateTimer = 0;
    GameState.boss.hurtTimer = 0;
    GameState.boss.bullets = [];

    const bossHud = document.getElementById('GameState.boss-hud');
    if (bossHud) bossHud.style.display = 'flex';
    ui.updateBossHUD();

    // 道具气球
    GameState.entities.push(
        { type: 'balloon', x: 12 * TILE_SIZE, y: 180, vy: 0.35, originY: 180, content: 'heart' },
        { type: 'balloon', x: 32 * TILE_SIZE, y: 140, vy: 0.35, originY: 140, content: 'star' },
        { type: 'balloon', x: 70 * TILE_SIZE, y: 140, vy: 0.35, originY: 140, content: 'heart' },
        { type: 'balloon', x: 116 * TILE_SIZE, y: 60, vy: 0.35, originY: 60, content: 'star' },
        { type: 'balloon', x: 180 * TILE_SIZE, y: 160, vy: 0.35, originY: 160, content: 'heart' },
        { type: 'balloon', x: 198 * TILE_SIZE, y: 200, vy: 0.35, originY: 200, content: 'star' }
    );

    // 巡逻敌兵
    GameState.entities.push(
        { type: 'enemy', enemyType: 'rat', x: 10 * TILE_SIZE, y: 404, vx: 1.1, w: 38, h: 36, minX: 6 * TILE_SIZE, maxX: 14 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 26 * TILE_SIZE, y: 398, vx: -1.0, w: 44, h: 42, minX: 20 * TILE_SIZE, maxX: 30 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 42 * TILE_SIZE, y: 220, vx: 1.2, originY: 220, w: 34, h: 34, minX: 38 * TILE_SIZE, maxX: 46 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 64 * TILE_SIZE, y: 404, vx: -1.1, w: 38, h: 36, minX: 60 * TILE_SIZE, maxX: 70 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bull', x: 104 * TILE_SIZE, y: 398, vx: 1.0, w: 44, h: 42, minX: 100 * TILE_SIZE, maxX: 110 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'bee', x: 136 * TILE_SIZE, y: 180, vx: -1.2, originY: 180, w: 34, h: 34, minX: 130 * TILE_SIZE, maxX: 142 * TILE_SIZE, alive: true, anim: 0 },
        { type: 'enemy', enemyType: 'rat', x: 170 * TILE_SIZE, y: 404, vx: 1.1, w: 38, h: 36, minX: 166 * TILE_SIZE, maxX: 176 * TILE_SIZE, alive: true, anim: 0 }
    );

    // 战舰能量胡萝卜
    addCarrotRow(4, 8, 10);
    addCarrotRow(18, 22, 10);
    addCarrotRow(29, 35, 7);
    addCarrotArc(53, 6, 2);
    addCarrotRow(67, 73, 7);
    addCarrotRow(88, 96, 8);
    addCarrotArc(116, 1, 3);
    addCarrotRow(132, 140, 6);
    addCarrotArc(158, 6, 2);
    addCarrotRow(175, 185, 7);
    addCarrotRow(203, 206, 7);
    addCarrotRow(214, 217, 8);
    addCarrotRow(225, 228, 7);
}


export const STAGE_BUILDERS = [buildStage1, buildStage2, buildStage3, buildStage4];
