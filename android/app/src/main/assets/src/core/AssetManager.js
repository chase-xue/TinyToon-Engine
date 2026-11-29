/**
 * 资源管理器 (AssetManager)
 * 集中加载并缓存高清透明精灵图与全景背景资源
 */
function loadImage(src) {
    const img = new Image();
    img.src = src;
    return img;
}

export const SPRITES = {
    buster: {
        idle: loadImage('assets/buster_idle.png'),
        run1: loadImage('assets/buster_run_f1.png'),
        run2: loadImage('assets/buster_run_f2.png'),
        run3: loadImage('assets/buster_run_f3.png'),
        run4: loadImage('assets/buster_run_f4.png'),
        jump: loadImage('assets/buster_jump.png'),
        slide: loadImage('assets/buster_slide.png'),
        crouch: loadImage('assets/buster_crouch.png'),
        skid: loadImage('assets/buster_skid.png'),
        hurt: loadImage('assets/buster_hurt.png'),
        victory: loadImage('assets/buster_victory.png'),
        dizzy: loadImage('assets/buster_dizzy.png')
    },
    plucky: {
        idle: loadImage('assets/plucky_idle.png'),
        run1: loadImage('assets/plucky_run1.png'),
        run2: loadImage('assets/plucky_run2.png'),
        run3: loadImage('assets/plucky_run3.png'),
        run4: loadImage('assets/plucky_run4.png'),
        flap: loadImage('assets/plucky_flap.png'),
        glide: loadImage('assets/plucky_glide.png')
    },
    dizzy: {
        idle: loadImage('assets/dizzy_idle.png'),
        run: loadImage('assets/dizzy_run.png'),
        tornado: loadImage('assets/dizzy_tornado.png'),
        stunned: loadImage('assets/dizzy_stunned.png')
    },
    furrball: {
        idle: loadImage('assets/furrball_idle.png'),
        walk1: loadImage('assets/furrball_walk1.png'),
        walk2: loadImage('assets/furrball_walk2.png'),
        walk3: loadImage('assets/furrball_walk3.png'),
        walk4: loadImage('assets/furrball_walk4.png'),
        climb: loadImage('assets/furrball_climb.png'),
        jump: loadImage('assets/furrball_jump.png')
    },
    enemies: {
        rat1: loadImage('assets/enemy_rat_walk1.png'),
        rat2: loadImage('assets/enemy_rat_walk2.png'),
        bull1: loadImage('assets/enemy_bull_walk1.png'),
        bull2: loadImage('assets/enemy_bull_walk2.png'),
        bee: loadImage('assets/enemy_bee.png')
    },
    bgScreen: loadImage('assets/game_screen.jpg')
};
