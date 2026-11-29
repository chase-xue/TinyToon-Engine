/**
 * 游戏全局常量与数据配置表 (Data-Driven Config)
 */
export const GAME_STATES = {
    LOBBY: 'LOBBY',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    STAGE_CLEAR: 'STAGE_CLEAR',
    GAME_OVER: 'GAME_OVER'
};

export const BASE_CANVAS_H = 540;
export const TILE_SIZE = 40;
export const MAP_COLS = 240; // 9600px 超长动作关卡
export const MAP_ROWS = 14;

export const CHARACTERS = {
    BUSTER: 0,
    PLUCKY: 1,
    DIZZY: 2,
    FURRBALL: 3
};

export const HERO_CONFIGS = {
    [CHARACTERS.BUSTER]: {
        id: CHARACTERS.BUSTER,
        name: '巴斯特兔',
        enName: 'BUSTER BUNNY',
        avatar: '🐰',
        role: '敏捷突进',
        skillIcon: '🛹',
        skillName: '贴地滑铲',
        color: '#38bdf8',
        desc: '高跳连跃 • 贴地滑铲'
    },
    [CHARACTERS.PLUCKY]: {
        id: CHARACTERS.PLUCKY,
        name: '普拉基鸭',
        enName: 'PLUCKY DUCK',
        avatar: '🦆',
        role: '空中制霸',
        skillIcon: '🪶',
        skillName: '扑腾滑翔',
        color: '#4ade80',
        desc: '四连扑腾 • 长空滑翔'
    },
    [CHARACTERS.DIZZY]: {
        id: CHARACTERS.DIZZY,
        name: '迪兹恶魔',
        enName: 'DIZZY DEVIL',
        avatar: '🌪️',
        role: '暴力破阵',
        skillIcon: '🌪️',
        skillName: '暴风龙卷',
        color: '#c084fc',
        desc: '紫龙卷风 • 粉碎巨石'
    },
    [CHARACTERS.FURRBALL]: {
        id: CHARACTERS.FURRBALL,
        name: '小猫福宝',
        enName: 'FURRBALL CAT',
        avatar: '🐱',
        role: '飞檐走壁',
        skillIcon: '🐾',
        skillName: '利爪攀爬',
        color: '#60a5fa',
        desc: '抓壁攀爬 • 利爪突袭'
    }
};

export const STAGE_CONFIGS = [
    {
        id: 1,
        title: 'STAGE 1',
        name: '阳光原野',
        fullName: '阳光原野与绿茵丘陵',
        subtitle: 'ACME ACRES',
        icon: '🌿',
        themeColor: '#22c55e',
        desc: '巴斯特兔主场 • 贴地滑铲与木拱桥越障，敲响原野胜利大钟！',
        targetCarrots: 45,
        isBoss: false
    },
    {
        id: 2,
        title: 'STAGE 2',
        name: '紫晶矿坑',
        fullName: '幽暗地穴与紫晶矿坑',
        subtitle: 'CRYSTAL CAVERNS',
        icon: '💎',
        themeColor: '#a855f7',
        desc: '迪兹 & 福宝主场 • 暴风龙卷粉碎玄武岩壁，利爪攀爬幽深矿道！',
        targetCarrots: 45,
        isBoss: false
    },
    {
        id: 3,
        title: 'STAGE 3',
        name: '彩虹天际',
        fullName: '奇幻云海与彩虹天际',
        subtitle: 'RAINBOW PEAKS',
        icon: '🌈',
        themeColor: '#f472b6',
        desc: '普拉基鸭主场 • 连续扑腾高飞与无重力长空滑翔，飞跃万丈深渊！',
        targetCarrots: 45,
        isBoss: false
    },
    {
        id: 4,
        title: 'STAGE 4 (FINAL)',
        name: '太空战舰',
        fullName: '决战：维德鸭太空战舰',
        subtitle: 'DUCK VADER BOSS',
        icon: '🛸',
        themeColor: '#ef4444',
        desc: '最终 BOSS 战 • 突破激光防线，踩头/旋风击破宇宙霸主 DUCK VADER！',
        targetCarrots: 25,
        isBoss: true
    }
];
