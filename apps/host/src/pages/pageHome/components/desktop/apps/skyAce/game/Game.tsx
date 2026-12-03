import { Animation } from "@src/utils/Animation";
import { GameEngine } from "@src/utils/GameEngine";
import { getRandomNumber } from "@src/utils/Random";
import { UtilsTouch } from "@src/utils/Touch";

import type { Bullet, Enemy, EnemyKind, Explosion, GameInfo, GameStatus, Player, PowerUp, Scenery } from "./Game.types";
import { Sprites } from "./Sprites";

type Props = {
	board: HTMLDivElement;
	onChange: (info: GameInfo) => void;
};

const HEIGHT = 640;
const MIN_WIDTH = 300;
const MAX_WIDTH = 480;

const PLAYER_SPEED = 300;
const PLAYER_RADIUS = 11;
export const MAX_POWER = 5;
const ROLL_TIME = 900;
const SAFE_TIME = 2;
const EXPLOSION_TIME = 450;
const WAVE_TIME = 3.5;
const WAVES_PER_BOSS = 8;

const ENEMIES: Record<EnemyKind, { hp: number; radius: number; score: number }> = {
	dart: { hp: 1, radius: 14, score: 100 },
	hunter: { hp: 2, radius: 17, score: 200 },
	courier: { hp: 4, radius: 18, score: 500 },
	gunship: { hp: 16, radius: 30, score: 1000 },
	airship: { hp: 90, radius: 58, score: 5000 },
};

const WAVES = ["line", "vee", "sides", "courier", "line", "gunship", "sides"] as const;

const KEYS: Record<string, [number, number]> = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	KeyD: [1, 0],
	KeyW: [0, -1],
	KeyS: [0, 1],
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const isHit = (a: { x: number; y: number }, b: { x: number; y: number }, distance: number) => Math.hypot(a.x - b.x, a.y - b.y) < distance;

export class Game {
	private board: HTMLDivElement;
	private onChange: (info: GameInfo) => void;

	private engine: GameEngine;
	private canvas!: HTMLCanvasElement;
	private resizeObserver: ResizeObserver;
	private listeners = new AbortController();
	private stopTouches = () => {};

	private width = MIN_WIDTH;
	private scale = 1;
	private time = 0;

	private status: GameStatus = "ready";
	private score = 0;
	private lives = 3;
	private rolls = 3;
	private wave = 0;
	private waveTime = 0;

	private player: Player = this.createPlayer();
	private enemies: Enemy[] = [];
	private playerBullets: Bullet[] = [];
	private enemyBullets: Bullet[] = [];
	private powerUps: PowerUp[] = [];
	private explosions: Explosion[] = [];
	private scenery: Scenery[] = [];

	private keys = new Set<string>();
	private touch: { x: number; y: number } | null = null;

	constructor({ board, onChange }: Props) {
		this.board = board;
		this.onChange = onChange;

		this.engine = new GameEngine({
			div: this.board,
			width: this.board.clientWidth,
			height: this.board.clientHeight,
			onStart: ({ ctx }) => {
				this.canvas = ctx.canvas;
			},
			onUpdate: ({ ctx, timeDif }) => {
				this.update(Math.min(timeDif / 1000, 0.05));
				this.draw(ctx);
			},
		});

		this.resize();
		this.resizeObserver = new ResizeObserver(() => this.resize());
		this.resizeObserver.observe(this.board);

		this.scenery = Array.from({ length: 9 }, (_, i) => ({
			kind: i < 4 ? "island" : "cloud",
			x: getRandomNumber(0, this.width),
			y: getRandomNumber(0, HEIGHT),
			size: getRandomNumber(30, 70),
		}));

		this.initControls();
		this.engine.start();
	}

	public start() {
		this.status = "playing";
		this.score = 0;
		this.lives = 3;
		this.rolls = 3;
		this.wave = 0;
		this.waveTime = 1;
		this.player = this.createPlayer();
		this.enemies = [];
		this.playerBullets = [];
		this.enemyBullets = [];
		this.powerUps = [];
		this.explosions = [];
		this.emitChange();
	}

	public roll() {
		if (this.status !== "playing" || this.rolls === 0 || this.player.roll) {
			return;
		}

		this.rolls--;
		this.player.roll = new Animation({
			time: ROLL_TIME,
			routes: [
				[0, Math.PI * 4],
				[1, 1.8, 1],
			],
		});
		this.player.roll.resume();
		this.emitChange();
	}

	public destroy() {
		this.engine.stop();
		this.stopTouches();
		this.resizeObserver.disconnect();
		this.listeners.abort();
		this.canvas.remove();
	}

	private createPlayer(): Player {
		return { x: this.width / 2, y: HEIGHT - 110, power: 1, fireTime: 0, roll: null, safeTime: SAFE_TIME };
	}

	private emitChange() {
		this.onChange({ status: this.status, score: this.score, lives: this.lives, rolls: this.rolls, wave: this.wave, power: this.player.power });
	}

	private resize() {
		const { clientWidth, clientHeight } = this.board;

		if (clientWidth === 0 || clientHeight === 0) {
			return;
		}

		this.width = clamp((HEIGHT * clientWidth) / clientHeight, MIN_WIDTH, MAX_WIDTH);
		this.scale = Math.min(clientWidth / this.width, clientHeight / HEIGHT);

		const dpr = window.devicePixelRatio || 1;
		this.canvas.width = Math.round(this.width * this.scale * dpr);
		this.canvas.height = Math.round(HEIGHT * this.scale * dpr);
		this.canvas.style.width = `${this.width * this.scale}px`;
		this.canvas.style.height = `${HEIGHT * this.scale}px`;

		this.movePlayer(0, 0);
	}

	private initControls() {
		const { signal } = this.listeners;

		const isOtherFinger = (e: TouchEvent | MouseEvent) => "changedTouches" in e && e.target !== this.canvas;

		const stopTouch = (e: TouchEvent | MouseEvent) => {
			if (!isOtherFinger(e)) {
				this.touch = null;
			}
		};

		this.stopTouches = UtilsTouch.listenToTouches({
			div: this.canvas,
			onTouchStart: (_e, _sx, _sy, x, y) => {
				this.touch = { x, y };
			},
			onTouchMove: (e, _sx, _sy, x, y) => {
				if (!this.touch || isOtherFinger(e)) {
					return;
				}

				if (this.status === "playing") {
					this.movePlayer((x - this.touch.x) / this.scale, (y - this.touch.y) / this.scale);
				}

				this.touch = { x, y };
			},
			onTouchEnd: stopTouch,
			onTouchCancel: stopTouch,
		});

		window.addEventListener(
			"keydown",
			(e) => {
				if (this.status !== "playing") {
					return;
				}

				if (e.code === "Space") {
					e.preventDefault();
					this.roll();
				} else if (KEYS[e.code]) {
					e.preventDefault();
					this.keys.add(e.code);
				}
			},
			{ signal },
		);

		window.addEventListener("keyup", (e) => this.keys.delete(e.code), { signal });
		window.addEventListener("blur", () => this.keys.clear(), { signal });
	}

	private movePlayer(dx: number, dy: number) {
		this.player.x = clamp(this.player.x + dx, 24, this.width - 24);
		this.player.y = clamp(this.player.y + dy, 60, HEIGHT - 40);
	}

	private update(dt: number) {
		this.time += dt;

		this.updateScenery(dt);
		this.updateExplosions();

		if (this.status !== "playing") {
			return;
		}

		this.updateWave(dt);
		this.updatePlayer(dt);
		this.updateEnemies(dt);
		this.updateBullets(dt);
		this.updatePowerUps(dt);
		this.updateCollisions();
	}

	private updateScenery(dt: number) {
		this.scenery.forEach((item) => {
			item.y += (item.kind === "island" ? 40 : 75) * dt;

			if (item.y - item.size > HEIGHT) {
				item.size = getRandomNumber(30, 70);
				item.x = getRandomNumber(0, this.width);
				item.y = -item.size - getRandomNumber(0, 150);
			}
		});
	}

	private updateExplosions() {
		this.explosions.forEach((explosion) => explosion.animation.calculate());
		this.explosions = this.explosions.filter((explosion) => explosion.animation.getPositionInPercent() < 1);
	}

	private updateWave(dt: number) {
		if (this.enemies.some((enemy) => enemy.kind === "airship")) {
			return;
		}

		this.waveTime -= dt;

		if (this.waveTime > 0) {
			return;
		}

		this.wave++;
		this.waveTime = Math.max(WAVE_TIME - this.wave * 0.05, 2);
		this.spawnWave();
		this.emitChange();
	}

	private spawnWave() {
		const center = this.width / 2;

		if (this.wave % WAVES_PER_BOSS === 0) {
			this.spawnEnemy("airship", center, -80, 0, 50);
			return;
		}

		const speed = 110 + Math.min(this.wave * 4, 120);
		const x = getRandomNumber(70, this.width - 70);

		switch (WAVES[(this.wave - 1) % WAVES_PER_BOSS]) {
			case "line":
				for (let i = 0; i < 5; i++) {
					this.spawnEnemy("dart", x, -20 - i * 45, 0, speed);
				}
				break;
			case "vee":
				for (let i = -2; i <= 2; i++) {
					this.spawnEnemy("dart", center + i * 45, -20 - Math.abs(i) * 35, 0, speed);
				}
				break;
			case "sides":
				for (let i = 0; i < 2; i++) {
					this.spawnEnemy("hunter", -20 - i * 60, 70 + i * 50, speed * 0.7, speed * 0.4);
					this.spawnEnemy("hunter", this.width + 20 + i * 60, 70 + i * 50, -speed * 0.7, speed * 0.4);
				}
				break;
			case "courier":
				this.spawnEnemy("courier", x, -30, 0, 80);
				break;
			case "gunship":
				this.spawnEnemy("gunship", x, -40, 0, 45);
				break;
		}
	}

	private spawnEnemy(kind: EnemyKind, x: number, y: number, vx: number, vy: number) {
		const hp = ENEMIES[kind].hp + (kind === "airship" ? this.wave * 4 : 0);

		this.enemies.push({ kind, x, y, baseX: x, vx, vy, hp, age: 0, fireTime: getRandomNumber(8, 20) / 10, hitTime: 0 });
	}

	private updatePlayer(dt: number) {
		const { player } = this;
		let dx = 0;
		let dy = 0;

		this.keys.forEach((key) => {
			dx += KEYS[key][0];
			dy += KEYS[key][1];
		});

		const length = Math.hypot(dx, dy) || 1;
		this.movePlayer((dx / length) * PLAYER_SPEED * dt, (dy / length) * PLAYER_SPEED * dt);

		player.roll?.calculate();

		if (player.roll?.getPositionInPercent() === 1) {
			player.roll = null;
		}

		player.safeTime = Math.max(player.safeTime - dt, 0);
		player.fireTime -= dt;

		if (player.fireTime > 0 || player.roll) {
			return;
		}

		player.fireTime = 0.15;

		const addBullet = (x: number, vx: number) => this.playerBullets.push({ x: player.x + x, y: player.y - 24, vx, vy: -560, isDead: false });

		if (player.power === 1) {
			addBullet(0, 0);
		} else {
			addBullet(-8, 0);
			addBullet(8, 0);
		}

		const spread = player.power === MAX_POWER ? 0 : 110;

		for (let i = 1; i <= player.power - 2; i++) {
			addBullet(-8 - i * 8, -i * spread);
			addBullet(8 + i * 8, i * spread);
		}
	}

	private updateEnemies(dt: number) {
		this.enemies.forEach((enemy) => {
			enemy.age += dt;
			enemy.hitTime = Math.max(enemy.hitTime - dt, 0);
			enemy.y += enemy.vy * dt;

			if (enemy.kind === "dart") {
				enemy.x = enemy.baseX + Math.sin(enemy.age * 2.5) * 35;
			} else if (enemy.kind === "airship") {
				enemy.y = Math.min(enemy.y, 130);
				enemy.x = enemy.baseX + Math.sin(enemy.age * 0.8) * (this.width / 2 - 90);
			} else {
				enemy.x += enemy.vx * dt;
			}

			enemy.fireTime -= dt;

			if (enemy.fireTime <= 0 && enemy.y > 0 && enemy.y < HEIGHT * 0.6) {
				this.fireEnemy(enemy);
			}
		});

		this.enemies = this.enemies.filter((enemy) => enemy.y < HEIGHT + 50 && enemy.x > -150 && enemy.x < this.width + 150);
	}

	private fireEnemy(enemy: Enemy) {
		const speed = 150 + Math.min(this.wave * 3, 90);
		const angle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x);

		const fire = (count: number, spread: number) => {
			for (let i = 0; i < count; i++) {
				const a = angle + (i - (count - 1) / 2) * spread;
				this.enemyBullets.push({ x: enemy.x, y: enemy.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, isDead: false });
			}
		};

		switch (enemy.kind) {
			case "dart":
				enemy.fireTime = 4;
				if (this.wave > 4) {
					fire(1, 0);
				}
				break;
			case "hunter":
				enemy.fireTime = 2;
				fire(1, 0);
				break;
			case "gunship":
				enemy.fireTime = 1.6;
				fire(3, 0.3);
				break;
			case "airship":
				enemy.fireTime = 1.1;
				fire(7, 0.28);
				break;
			case "courier":
				break;
		}
	}

	private updateBullets(dt: number) {
		const move = (bullet: Bullet) => {
			bullet.x += bullet.vx * dt;
			bullet.y += bullet.vy * dt;
		};

		this.playerBullets.forEach(move);
		this.enemyBullets.forEach(move);
	}

	private updatePowerUps(dt: number) {
		this.powerUps.forEach((powerUp) => (powerUp.y += 85 * dt));
	}

	private updateCollisions() {
		const { player } = this;
		const scoreOld = this.score;

		this.playerBullets.forEach((bullet) => {
			const enemy = this.enemies.find(({ kind, hp, x, y }) => hp > 0 && isHit(bullet, { x, y }, ENEMIES[kind].radius + 4));

			if (enemy) {
				bullet.isDead = true;
				enemy.hp--;
				enemy.hitTime = 0.06;

				if (enemy.hp === 0) {
					this.destroyEnemy(enemy);
				}
			}
		});

		this.powerUps.forEach((powerUp) => {
			if (isHit(player, powerUp, 32)) {
				powerUp.isDead = true;
				player.power = Math.min(player.power + 1, MAX_POWER);
				this.score += 250;
			}
		});

		if (!player.roll && player.safeTime === 0) {
			const bullet = this.enemyBullets.find((item) => isHit(player, item, PLAYER_RADIUS + 4));
			const enemy = this.enemies.find((item) => item.hp > 0 && isHit(player, item, PLAYER_RADIUS + ENEMIES[item.kind].radius));

			if (bullet || enemy) {
				this.losePlayer();
			}
		}

		const isVisible = ({ x, y, isDead }: Bullet | PowerUp) => !isDead && x > -20 && x < this.width + 20 && y > -20 && y < HEIGHT + 20;

		this.playerBullets = this.playerBullets.filter(isVisible);
		this.enemyBullets = this.enemyBullets.filter(isVisible);
		this.powerUps = this.powerUps.filter(isVisible);
		this.enemies = this.enemies.filter((enemy) => enemy.hp > 0);

		if (this.score !== scoreOld) {
			this.emitChange();
		}
	}

	private destroyEnemy(enemy: Enemy) {
		const { radius, score } = ENEMIES[enemy.kind];

		this.score += score;
		this.addExplosion(enemy.x, enemy.y, radius * 1.5);

		if (enemy.kind === "courier" || enemy.kind === "airship") {
			this.powerUps.push({ x: enemy.x, y: enemy.y, isDead: false });
		}

		if (enemy.kind === "airship") {
			this.rolls++;
			this.enemyBullets = [];
		}
	}

	private addExplosion(x: number, y: number, radius: number) {
		const animation = new Animation({
			time: EXPLOSION_TIME,
			routes: [
				[radius * 0.4, radius * 1.4],
				[1, 0],
			],
		});

		animation.resume();
		this.explosions.push({ x, y, animation });
	}

	private losePlayer() {
		this.addExplosion(this.player.x, this.player.y, 40);
		this.enemyBullets = [];
		this.lives--;

		if (this.lives === 0) {
			this.status = "gameOver";
			this.keys.clear();
		} else {
			this.player = this.createPlayer();
		}

		this.emitChange();
	}

	private draw(ctx: CanvasRenderingContext2D) {
		const scale = this.canvas.height / HEIGHT;

		ctx.setTransform(scale, 0, 0, scale, 0, 0);
		ctx.fillStyle = "#1f7a94";
		ctx.fillRect(0, 0, this.width, HEIGHT);

		this.scenery.forEach((item) => Sprites.drawScenery(ctx, item));
		this.powerUps.forEach((powerUp) => Sprites.drawPowerUp(ctx, powerUp, this.time));
		this.playerBullets.forEach(({ x, y }) => Sprites.drawPlayerBullet(ctx, x, y));
		this.enemies.forEach((enemy) => Sprites.drawEnemy(ctx, enemy));

		if (this.status === "playing") {
			Sprites.drawPlayer(ctx, this.player, this.time);
		}

		this.enemyBullets.forEach(({ x, y }) => Sprites.drawEnemyBullet(ctx, x, y));
		this.explosions.forEach((explosion) => Sprites.drawExplosion(ctx, explosion));
	}
}
