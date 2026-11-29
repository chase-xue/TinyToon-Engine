import { BASE_CANVAS_H, MAP_COLS, TILE_SIZE } from '../config/constants.js';
import { GameState } from './GameState.js';

/**
 * 全向重力感应视口适配管理器 (ViewportManager)
 * - 手机横屏 / 网页全屏：垂直锁定 540px，水平按真实屏幕长宽比 1:1 铺满全屏，零黑边零形变
 * - 手机竖屏：掌机沉浸模式，宽度铺满 100vw (680x540 等比)，下方为专属触控手柄区
 * - 桌面窗口：自适应高帧率剧场视口
 */
export class ViewportManager {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.handleResize = this.resize.bind(this);
        this.handleOrientation = () => {
            setTimeout(this.handleResize, 100);
            setTimeout(this.handleResize, 300);
        };
    }

    init() {
        window.addEventListener('resize', this.handleResize);
        window.addEventListener('orientationchange', this.handleOrientation);
        if (screen.orientation && screen.orientation.addEventListener) {
            screen.orientation.addEventListener('change', this.handleOrientation);
        }
        document.addEventListener('fullscreenchange', this.handleResize);
        document.addEventListener('webkitfullscreenchange', this.handleResize);
        this.resize();
    }

    resize() {
        const screenW = window.innerWidth;
        const screenH = Math.max(1, window.innerHeight);
        const isLandscape = screenW > screenH;
        const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
            window.matchMedia('(max-width: 1024px)').matches;
        const isFullscreen = !!document.fullscreenElement || !!document.webkitFullscreenElement;

        if ((isLandscape && isMobile) || isFullscreen || (isLandscape && screenW >= 768)) {
            const aspect = Math.max(1.333, Math.min(2.4, screenW / screenH));
            GameState.canvasH = BASE_CANVAS_H;
            GameState.canvasW = Math.round(BASE_CANVAS_H * aspect);
        } else if (!isLandscape && isMobile) {
            GameState.canvasH = BASE_CANVAS_H;
            GameState.canvasW = 680;
        } else {
            GameState.canvasH = BASE_CANVAS_H;
            GameState.canvasW = 960;
        }

        this.canvas.width = GameState.canvasW;
        this.canvas.height = GameState.canvasH;
        this.ctx.imageSmoothingEnabled = true;
        this.ctx.imageSmoothingQuality = 'high';

        const targetCamX = GameState.player.x - GameState.canvasW / 2 + 60;
        GameState.cameraX = Math.max(0, Math.min(MAP_COLS * TILE_SIZE - GameState.canvasW, targetCamX));
    }
}
