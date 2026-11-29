import { CHARACTERS, GAME_STATES } from '../config/constants.js';
import { GameState, syncKeys } from './GameState.js';
import { sfx } from './AudioManager.js';

/**
 * 统一输入管理器 (InputManager)
 * 整合王者荣耀式动态虚拟摇杆、扇形技能按键群、蓝牙/有线游戏手柄、桌面键盘输入
 */
export class InputManager {
    constructor(handlers) {
        this.handlers = handlers; // { onJump, onSkill, onSwitchHero, onTogglePause }
        this.gamepadIndex = null;
        this.prevGamepadJump = false;
        this.prevGamepadSkill = false;
        this.prevGamepadSlide = false;
        this.prevGamepadLB = false;
        this.prevGamepadRB = false;
        this.joystickTouchId = null;
        this.joystickMouseActive = false;
    }

    init() {
        this._bindKeyboard();
        this._bindGamepadEvents();
        this._bindTouchJoystick();
        this._bindTouchButtons();
    }

    _isPlaying() {
        return GameState.mode === GAME_STATES.PLAYING;
    }

    _bindKeyboard() {
        const { keyboardKeys, player } = GameState;

        window.addEventListener('keydown', (e) => {
            sfx.init();
            if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
                if (GameState.mode === GAME_STATES.PLAYING || GameState.mode === GAME_STATES.PAUSED) {
                    this.handlers.onTogglePause();
                }
                return;
            }
            if (!this._isPlaying() || e.repeat) return;

            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keyboardKeys.left = true;
            if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keyboardKeys.right = true;
            if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keyboardKeys.down = true;
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                keyboardKeys.up = true;
                keyboardKeys.jump = true;
                syncKeys();
                this.handlers.onJump();
            }
            if (e.code === 'Space' || e.key === 'z' || e.key === 'Z' || e.key === 'j' || e.key === 'J') {
                e.preventDefault();
                keyboardKeys.jump = true;
                syncKeys();
                this.handlers.onJump();
            }
            if (e.key === 'x' || e.key === 'X' || e.key === 'Shift' || e.key === 'k' || e.key === 'K' || e.key === 'e' || e.key === 'E') {
                e.preventDefault();
                keyboardKeys.action = true;
                syncKeys();
                this.handlers.onSkill();
            }
            if (e.key === '1') this.handlers.onSwitchHero(CHARACTERS.BUSTER);
            if (e.key === '2') this.handlers.onSwitchHero(CHARACTERS.PLUCKY);
            if (e.key === '3') this.handlers.onSwitchHero(CHARACTERS.DIZZY);
            if (e.key === '4') this.handlers.onSwitchHero(CHARACTERS.FURRBALL);
            syncKeys();
        });

        window.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keyboardKeys.left = false;
            if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keyboardKeys.right = false;
            if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keyboardKeys.down = false;
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
                keyboardKeys.up = false;
                keyboardKeys.jump = false;
            }
            if (e.code === 'Space' || e.key === 'z' || e.key === 'Z' || e.key === 'j' || e.key === 'J') {
                keyboardKeys.jump = false;
                if (player.vy < -5 && player.character !== CHARACTERS.PLUCKY) player.vy *= 0.5;
            }
            if (e.key === 'x' || e.key === 'X' || e.key === 'Shift' || e.key === 'k' || e.key === 'K' || e.key === 'e' || e.key === 'E') {
                keyboardKeys.action = false;
            }
            syncKeys();
        });
    }

    _bindGamepadEvents() {
        const badge = document.getElementById('gamepad-status-badge');
        window.addEventListener('gamepadconnected', (e) => {
            this.gamepadIndex = e.gamepad.index;
            if (badge) {
                badge.innerText = `🎮 已连手柄: ${e.gamepad.id.slice(0, 14)}`;
                badge.style.display = 'flex';
            }
        });
        window.addEventListener('gamepaddisconnected', () => {
            this.gamepadIndex = null;
            if (badge) badge.style.display = 'none';
            const g = GameState.gamepadKeys;
            g.left = g.right = g.up = g.down = g.jump = g.action = false;
            syncKeys();
        });
    }

    pollGamepad() {
        if (!this._isPlaying() || !navigator.getGamepads) return;
        const pads = navigator.getGamepads();
        let gp = null;
        if (this.gamepadIndex !== null && pads[this.gamepadIndex]) {
            gp = pads[this.gamepadIndex];
        } else {
            for (let i = 0; i < pads.length; i++) {
                if (pads[i]) { gp = pads[i]; this.gamepadIndex = i; break; }
            }
        }
        if (!gp) return;

        const gKeys = GameState.gamepadKeys;
        const { player } = GameState;
        const deadzone = 0.25;
        const axX = gp.axes[0] || 0;
        const axY = gp.axes[1] || 0;

        const dpadLeft = gp.buttons[14] && gp.buttons[14].pressed;
        const dpadRight = gp.buttons[15] && gp.buttons[15].pressed;
        const dpadUp = gp.buttons[12] && gp.buttons[12].pressed;
        const dpadDown = gp.buttons[13] && gp.buttons[13].pressed;

        gKeys.left = (axX < -deadzone) || dpadLeft;
        gKeys.right = (axX > deadzone) || dpadRight;
        gKeys.up = (axY < -deadzone) || dpadUp;
        gKeys.down = (axY > deadzone) || dpadDown;

        const btnJump = (gp.buttons[0] && gp.buttons[0].pressed) || (gp.buttons[1] && gp.buttons[1].pressed);
        if (btnJump && !this.prevGamepadJump) {
            sfx.init();
            gKeys.jump = true;
            syncKeys();
            this.handlers.onJump();
        } else if (!btnJump && this.prevGamepadJump) {
            gKeys.jump = false;
            if (player.vy < -5 && player.character !== CHARACTERS.PLUCKY) player.vy *= 0.5;
        }
        this.prevGamepadJump = btnJump;

        const btnSkill = (gp.buttons[2] && gp.buttons[2].pressed) || (gp.buttons[3] && gp.buttons[3].pressed);
        if (btnSkill && !this.prevGamepadSkill) {
            sfx.init();
            gKeys.action = true;
            syncKeys();
            this.handlers.onSkill();
        } else if (!btnSkill && this.prevGamepadSkill) {
            gKeys.action = false;
        }
        this.prevGamepadSkill = btnSkill;

        const btnSlide = (gp.buttons[7] && gp.buttons[7].pressed) || (gp.buttons[6] && gp.buttons[6].pressed);
        if (btnSlide && !this.prevGamepadSlide) {
            sfx.init();
            if (player.character === CHARACTERS.BUSTER) {
                this.handlers.onSkill();
            } else {
                gKeys.down = true;
                gKeys.action = true;
                syncKeys();
                this.handlers.onSkill();
            }
        }
        this.prevGamepadSlide = btnSlide;

        const btnLB = gp.buttons[4] && gp.buttons[4].pressed;
        const btnRB = gp.buttons[5] && gp.buttons[5].pressed;
        if (btnLB && !this.prevGamepadLB) {
            this.handlers.onSwitchHero((player.character + 3) % 4);
        }
        if (btnRB && !this.prevGamepadRB) {
            this.handlers.onSwitchHero((player.character + 1) % 4);
        }
        this.prevGamepadLB = btnLB;
        this.prevGamepadRB = btnRB;

        syncKeys();
    }

    _bindTouchJoystick() {
        const zone = document.getElementById('joystick-zone');
        const base = document.getElementById('joystick-base');
        const stick = document.getElementById('joystick-stick');
        if (!zone || !base || !stick) return;

        const updateVector = (clientX, clientY) => {
            if (!this._isPlaying()) return;
            const rect = base.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const maxR = rect.width * 0.42;

            let dx = clientX - centerX;
            let dy = clientY - centerY;
            const dist = Math.hypot(dx, dy);
            if (dist > maxR) {
                dx = (dx / dist) * maxR;
                dy = (dy / dist) * maxR;
            }
            stick.style.transform = `translate(${dx}px, ${dy}px)`;

            const tKeys = GameState.touchKeys;
            const normX = dx / maxR;
            const normY = dy / maxR;
            tKeys.left = normX < -0.22;
            tKeys.right = normX > 0.22;
            tKeys.down = normY > 0.45;
            tKeys.up = normY < -0.45;

            if (tKeys.up && GameState.player.character === CHARACTERS.FURRBALL && GameState.player.furrballClimbing) {
                GameState.player.vy = -3.8;
            }
            syncKeys();
        };

        const reset = () => {
            this.joystickTouchId = null;
            this.joystickMouseActive = false;
            stick.style.transform = 'translate(0px, 0px)';
            const tKeys = GameState.touchKeys;
            tKeys.left = tKeys.right = tKeys.up = tKeys.down = false;
            syncKeys();
        };

        zone.addEventListener('touchstart', (e) => {
            e.preventDefault();
            sfx.init();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (this.joystickTouchId === null) {
                    this.joystickTouchId = t.identifier;
                    updateVector(t.clientX, t.clientY);
                }
            }
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            if (this.joystickTouchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (t.identifier === this.joystickTouchId) {
                    e.preventDefault();
                    updateVector(t.clientX, t.clientY);
                }
            }
        }, { passive: false });

        const onTouchEnd = (e) => {
            if (this.joystickTouchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === this.joystickTouchId) reset();
            }
        };
        window.addEventListener('touchend', onTouchEnd);
        window.addEventListener('touchcancel', onTouchEnd);

        base.addEventListener('mousedown', (e) => {
            e.preventDefault();
            sfx.init();
            this.joystickMouseActive = true;
            updateVector(e.clientX, e.clientY);
        });
        window.addEventListener('mousemove', (e) => {
            if (this.joystickMouseActive) updateVector(e.clientX, e.clientY);
        });
        window.addEventListener('mouseup', () => {
            if (this.joystickMouseActive) reset();
        });
    }

    _bindTouchButtons() {
        const bindBtn = (el, onPress, onRelease) => {
            if (!el) return;
            const press = (e) => {
                e.preventDefault();
                if (!this._isPlaying()) return;
                sfx.init();
                if (navigator.vibrate) navigator.vibrate(15);
                el.classList.add('active');
                onPress();
            };
            const release = (e) => {
                e.preventDefault();
                el.classList.remove('active');
                onRelease();
            };
            el.addEventListener('touchstart', press, { passive: false });
            el.addEventListener('touchend', release, { passive: false });
            el.addEventListener('touchcancel', release, { passive: false });
            el.addEventListener('mousedown', press);
            el.addEventListener('mouseup', release);
            el.addEventListener('mouseleave', release);
        };

        const tKeys = GameState.touchKeys;
        bindBtn(document.getElementById('touch-btn-jump'), () => {
            tKeys.jump = true;
            syncKeys();
            this.handlers.onJump();
        }, () => {
            tKeys.jump = false;
            syncKeys();
        });

        bindBtn(document.getElementById('touch-btn-skill'), () => {
            tKeys.action = true;
            syncKeys();
            this.handlers.onSkill();
        }, () => {
            tKeys.action = false;
            syncKeys();
        });

        bindBtn(document.getElementById('touch-btn-slide'), () => {
            if (GameState.player.character === CHARACTERS.BUSTER) {
                this.handlers.onSkill();
            } else {
                tKeys.down = true;
                tKeys.action = true;
                syncKeys();
                this.handlers.onSkill();
            }
        }, () => {
            tKeys.down = false;
            tKeys.action = false;
            syncKeys();
        });
    }
}
