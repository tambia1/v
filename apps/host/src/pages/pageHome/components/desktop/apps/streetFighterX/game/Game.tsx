import { GameEngine } from "@src/utils/GameEngine";
import { UtilsImage } from "@src/utils/Image";
import { getRandomNumber } from "@src/utils/Random";

import type { AttackButton, Direction, Fighter, FighterData, GameInfo, GameStatus, Level, Spark } from "./Game.types";
import {
	ATTACKS,
	clamp,
	createFighter,
	getAttackName,
	getCpuDecision,
	getRoundWinner,
	isBlocking,
	isFree,
	isGuarding,
	isHitting,
	isOnGround,
} from "./Game.utils";
import { SPARK_TIME, Sprites } from "./Sprites";

type Props = {
	board: HTMLDivElement;
	fighters: [FighterData, FighterData];
	level: Level;
	onChange: (info: GameInfo) => void;
};

const HEIGHT = 360;
const MIN_WIDTH = 560;
const MAX_WIDTH = 960;
const GROUND = 318;
const WALL = 60;
const START_DISTANCE = 110;
const BODY_DISTANCE = 62;
const BODY_CLEARANCE = 90;

const JUMP_SPEED = 700;
const GRAVITY = 1900;
const FRICTION = 8;
const BUTTON_TIME = 150;
const HIT_STOP = 70;
const SAFE_TIME = 400;
const BLOCK_STUN = 200;

const ROUND_TIME = 60;
const WINS = 2;

const STATUS_TIME: Record<GameStatus, number> = { round: 1200, ready: 600, fight: 0, ko: 2400, timeUp: 2400, over: 0 };

const KEYS: Record<string, [Direction["x"], Direction["y"]]> = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	KeyA: [-1, 0],
	KeyD: [1, 0],
	KeyW: [0, -1],
	KeyS: [0, 1],
};

const KEYS_ATTACK: Record<string, AttackButton> = { KeyU: "leftPunch", KeyI: "rightPunch", KeyJ: "leftKick", KeyK: "rightKick" };

export class Game {
	private board: HTMLDivElement;
	private data: [FighterData, FighterData];
	private level: Level;
	private images: [HTMLImageElement, HTMLImageElement];
	private onChange: (info: GameInfo) => void;

	private engine: GameEngine;
	private canvas!: HTMLCanvasElement;
	private resizeObserver: ResizeObserver;
	private listeners = new AbortController();
	private keys = new Set<string>();
	private heldButton: AttackButton | null = null;

	private width = MIN_WIDTH;
	private status: GameStatus = "round";
	private statusTime = 0;
	private time = ROUND_TIME;
	private wins: [number, number] = [0, 0];
	private hitStop = 0;
	private cpuTime = 0;

	private player: Fighter;
	private opponent: Fighter;
	private sparks: Spark[] = [];

	constructor({ board, fighters, level, onChange }: Props) {
		this.board = board;
		this.data = fighters;
		this.level = level;
		this.images = [UtilsImage.getImage(fighters[0].image), UtilsImage.getImage(fighters[1].image)];
		this.onChange = onChange;
		this.player = createFighter(fighters[0], 0, 1);
		this.opponent = createFighter(fighters[1], 0, -1);

		this.engine = new GameEngine({
			div: this.board,
			width: this.board.clientWidth,
			height: this.board.clientHeight,
			onStart: ({ ctx }) => {
				this.canvas = ctx.canvas;
			},
			onUpdate: ({ ctx, timeDif }) => {
				this.update(Math.min(timeDif, 50));
				this.draw(ctx);
			},
		});

		this.resize();
		this.resizeObserver = new ResizeObserver(() => this.resize());
		this.resizeObserver.observe(this.board);
		this.initKeyboard();
	}

	public start() {
		this.wins = [0, 0];
		this.startRound();
		this.engine.start();
	}

	public restart() {
		this.wins = [0, 0];
		this.startRound();
	}

	public stop() {
		this.engine.stop();
		this.resizeObserver.disconnect();
		this.listeners.abort();
		this.canvas.remove();
	}

	public setDirection(direction: Direction) {
		this.player.direction = direction;
	}

	public press(button: AttackButton) {
		this.player.button = button;
		this.player.buttonTime = BUTTON_TIME;
		this.heldButton = button;
	}

	public release(button: AttackButton) {
		if (this.heldButton === button) {
			this.heldButton = null;
		}
	}

	private startRound() {
		const { direction } = this.player;

		this.player = createFighter(this.data[0], this.width / 2 - START_DISTANCE, 1);
		this.player.direction = direction;
		this.opponent = createFighter(this.data[1], this.width / 2 + START_DISTANCE, -1);
		this.sparks = [];
		this.time = ROUND_TIME;
		this.hitStop = 0;
		this.cpuTime = 0;
		this.setStatus("round");
	}

	private setStatus(status: GameStatus) {
		this.status = status;
		this.statusTime = 0;
		this.emitChange();
	}

	private emitChange() {
		this.onChange({
			status: this.status,
			round: this.wins[0] + this.wins[1] + 1,
			time: Math.ceil(this.time),
			health: [this.player.health, this.opponent.health],
			wins: [...this.wins],
		});
	}

	private resize() {
		const { clientWidth, clientHeight } = this.board;

		if (clientWidth === 0 || clientHeight === 0) {
			return;
		}

		const oldWidth = this.width;

		this.width = clamp((HEIGHT * clientWidth) / clientHeight, MIN_WIDTH, MAX_WIDTH);

		const scale = Math.min(clientWidth / this.width, clientHeight / HEIGHT);
		const dpr = window.devicePixelRatio || 1;

		this.canvas.width = Math.round(this.width * scale * dpr);
		this.canvas.height = Math.round(HEIGHT * scale * dpr);
		this.canvas.style.width = `${this.width * scale}px`;
		this.canvas.style.height = `${HEIGHT * scale}px`;

		for (const fighter of [this.player, this.opponent]) {
			fighter.x = clamp(fighter.x + (this.width - oldWidth) / 2, WALL, this.width - WALL);
		}
	}

	private initKeyboard() {
		const { signal } = this.listeners;

		const updateDirection = () => {
			const directions = [...this.keys].map((key) => KEYS[key]);
			const x = Math.sign(directions.reduce((sum, direction) => sum + direction[0], 0)) as Direction["x"];
			const y = Math.sign(directions.reduce((sum, direction) => sum + direction[1], 0)) as Direction["y"];

			this.setDirection({ x, y });
		};

		document.addEventListener(
			"keydown",
			(e) => {
				if (KEYS[e.code]) {
					e.preventDefault();
					this.keys.add(e.code);
					updateDirection();
				}

				if (KEYS_ATTACK[e.code] && !e.repeat) {
					this.press(KEYS_ATTACK[e.code]);
				}
			},
			{ signal },
		);

		document.addEventListener(
			"keyup",
			(e) => {
				if (this.keys.delete(e.code)) {
					updateDirection();
				}

				if (KEYS_ATTACK[e.code]) {
					this.release(KEYS_ATTACK[e.code]);
				}
			},
			{ signal },
		);

		window.addEventListener(
			"blur",
			() => {
				this.keys.clear();
				this.heldButton = null;
				updateDirection();
			},
			{ signal },
		);
	}

	private update(timeDif: number) {
		this.sparks = this.sparks.filter((spark) => {
			spark.time += timeDif;

			return spark.time < SPARK_TIME;
		});

		if (this.hitStop > 0) {
			this.hitStop -= timeDif;

			return;
		}

		this.updateStatus(timeDif);

		if (this.status === "fight") {
			this.updateCpu(timeDif);
		}

		this.player.isHolding = this.player.action === "attack" && this.heldButton !== null && this.heldButton === this.player.attackButton;
		this.updateFighter(this.player, this.opponent, timeDif);
		this.updateFighter(this.opponent, this.player, timeDif);
		this.separateFighters();

		if (this.status === "fight") {
			this.updateHits();
		}
	}

	private updateStatus(timeDif: number) {
		this.statusTime += timeDif;

		if (this.status === "fight") {
			const oldTime = Math.ceil(this.time);

			this.time = Math.max(this.time - timeDif / 1000, 0);

			if (this.time === 0) {
				this.endRound("timeUp");
			} else if (Math.ceil(this.time) !== oldTime) {
				this.emitChange();
			}

			return;
		}

		const isLoading = this.images.some((image) => !image.complete);

		if (this.status === "over" || isLoading || this.statusTime < STATUS_TIME[this.status]) {
			return;
		}

		if (this.status === "round") {
			this.setStatus("ready");
		} else if (this.status === "ready") {
			this.setStatus("fight");
		} else if (Math.max(...this.wins) === WINS) {
			this.setStatus("over");
		} else {
			this.startRound();
		}
	}

	private endRound(status: "ko" | "timeUp") {
		const winner = getRoundWinner(this.player.health, this.opponent.health);

		if (winner !== null) {
			this.wins[winner]++;
		}

		this.setStatus(status);
	}

	private updateCpu(timeDif: number) {
		this.cpuTime -= timeDif;

		if (this.cpuTime > 0) {
			return;
		}

		const { direction, button, time } = getCpuDecision(this.opponent, this.player, getRandomNumber(0, 99), this.level);

		this.opponent.direction = direction;
		this.opponent.button = button;
		this.opponent.buttonTime = BUTTON_TIME;
		this.cpuTime = time + getRandomNumber(0, 120);
	}

	private setAction(fighter: Fighter, action: Fighter["action"]) {
		if (fighter.action !== action) {
			fighter.action = action;
			fighter.actionTime = 0;
		}
	}

	private updateFighter(fighter: Fighter, rival: Fighter, timeDif: number) {
		const seconds = timeDif / 1000;

		fighter.actionTime += timeDif;
		fighter.safeTime = Math.max(fighter.safeTime - timeDif, 0);
		fighter.buttonTime -= timeDif;

		if (fighter.buttonTime <= 0) {
			fighter.button = null;
		}

		this.finishAction(fighter);

		if (this.status === "fight") {
			this.controlFighter(fighter, rival);
		} else if (isFree(fighter)) {
			const isWinner = this.statusTime > 700 && (this.status === "ko" || this.status === "timeUp" || this.status === "over") && fighter.health > rival.health;

			fighter.vx = 0;
			fighter.isCrouching = false;
			this.setAction(fighter, isWinner ? "win" : "stand");
		}

		if (isOnGround(fighter)) {
			if (this.isAdvancing(fighter)) {
				fighter.vx = fighter.facing * ATTACKS[fighter.attack ?? "rightPunch"].advance;
			} else if (fighter.action !== "walk") {
				fighter.vx *= Math.exp(-FRICTION * seconds);
			}
		} else {
			fighter.vy -= GRAVITY * seconds;
			fighter.y += fighter.vy * seconds;

			if (fighter.y <= 0) {
				this.land(fighter);
			}
		}

		fighter.x = clamp(fighter.x + fighter.vx * seconds, WALL, this.width - WALL);
	}

	private isAdvancing({ action, actionTime, attack, hasHit }: Fighter) {
		if (action !== "attack" || !attack || hasHit) {
			return false;
		}

		const { startup, active, advance } = ATTACKS[attack];

		return advance > 0 && actionTime < startup + active;
	}

	private finishAction(fighter: Fighter) {
		if (fighter.action === "attack" && fighter.attack && isOnGround(fighter)) {
			const { startup, active, recovery } = ATTACKS[fighter.attack];

			if (fighter.actionTime >= startup + active + recovery && !fighter.isHolding) {
				this.setAction(fighter, "stand");
			}
		}

		if ((fighter.action === "hit" || fighter.action === "block") && isOnGround(fighter) && fighter.actionTime >= fighter.stun) {
			this.setAction(fighter, "stand");
		}

		if (fighter.action === "down" && fighter.health > 0 && isOnGround(fighter) && fighter.actionTime >= fighter.stun) {
			fighter.safeTime = SAFE_TIME;
			this.setAction(fighter, "stand");
		}
	}

	private controlFighter(fighter: Fighter, rival: Fighter) {
		if (fighter.action === "jump" && fighter.button) {
			this.startAttack(fighter, fighter.button);

			return;
		}

		if (!isFree(fighter)) {
			return;
		}

		const { x, y } = fighter.direction;

		fighter.facing = rival.x >= fighter.x ? 1 : -1;
		fighter.isCrouching = y === 1;

		if (fighter.button) {
			this.startAttack(fighter, fighter.button);
		} else if (isGuarding(fighter, rival)) {
			fighter.vx = 0;
			fighter.stun = 0;
			this.setAction(fighter, "block");
		} else if (y === -1) {
			fighter.vx = x * fighter.data.speed * 1.2;
			fighter.vy = JUMP_SPEED;
			this.setAction(fighter, "jump");
		} else if (y === 1) {
			this.setAction(fighter, "crouch");
		} else if (x !== 0) {
			fighter.vx = x * fighter.data.speed * (x === fighter.facing ? 1 : 0.8);
			this.setAction(fighter, "walk");
		} else {
			this.setAction(fighter, "stand");
		}
	}

	private startAttack(fighter: Fighter, button: AttackButton) {
		fighter.attack = getAttackName(fighter, button);
		fighter.attackButton = button;
		fighter.hasHit = false;
		fighter.button = null;

		if (isOnGround(fighter)) {
			fighter.vx = 0;
		}

		this.setAction(fighter, "attack");
	}

	private land(fighter: Fighter) {
		fighter.y = 0;
		fighter.vy = 0;

		if (fighter.action === "jump" || fighter.action === "attack") {
			fighter.vx = 0;
			this.setAction(fighter, "stand");
		}
	}

	private separateFighters() {
		const { player, opponent } = this;
		const distance = opponent.x - player.x;
		const overlap = BODY_DISTANCE - Math.abs(distance);

		if (overlap <= 0 || Math.abs(player.y - opponent.y) > BODY_CLEARANCE || player.action === "down" || opponent.action === "down") {
			return;
		}

		const side = distance >= 0 ? 1 : -1;
		const min = WALL + (side === 1 ? 0 : BODY_DISTANCE);
		const max = this.width - WALL - (side === 1 ? BODY_DISTANCE : 0);

		player.x = clamp(player.x - (side * overlap) / 2, min, max);
		opponent.x = player.x + side * BODY_DISTANCE;
	}

	private updateHits() {
		const isPlayerHitting = isHitting(this.player, this.opponent);
		const isOpponentHitting = isHitting(this.opponent, this.player);

		if (!isPlayerHitting && !isOpponentHitting) {
			return;
		}

		const playerAttack = this.player.attack;
		const opponentAttack = this.opponent.attack;

		if (isPlayerHitting && playerAttack) {
			this.hit(this.player, this.opponent, playerAttack);
		}

		if (isOpponentHitting && opponentAttack) {
			this.hit(this.opponent, this.player, opponentAttack);
		}

		this.hitStop = HIT_STOP;

		if (this.player.health === 0 || this.opponent.health === 0) {
			this.endRound("ko");
		} else {
			this.emitChange();
		}
	}

	private hit(attacker: Fighter, defender: Fighter, attackName: NonNullable<Fighter["attack"]>) {
		const attack = ATTACKS[attackName];
		const isBlocked = isBlocking(defender, attack);

		attacker.hasHit = true;
		defender.actionTime = 0;
		defender.vx = attacker.facing * attack.push;
		defender.stun = isBlocked ? Math.min(attack.stun, BLOCK_STUN) : attack.stun;

		if (isBlocked) {
			defender.action = "block";
		} else {
			defender.health = Math.max(defender.health - Math.round(attack.damage * attacker.data.power), 0);
			defender.action = attack.isKnockdown || defender.health === 0 ? "down" : "hit";
			defender.isCrouching = false;
		}

		this.sparks.push({
			x: defender.x - attacker.facing * 16,
			y: GROUND - attacker.y - attack.height,
			time: 0,
			isBlocked,
		});
	}

	private draw(ctx: CanvasRenderingContext2D) {
		const scale = this.canvas.height / HEIGHT;
		const isPlayerOnTop = this.player.action === "attack" || this.opponent.action !== "attack";
		const fighters = isPlayerOnTop ? [this.opponent, this.player] : [this.player, this.opponent];

		ctx.setTransform(scale, 0, 0, scale, 0, 0);
		ctx.clearRect(0, 0, this.width, HEIGHT);

		fighters.forEach((fighter) => Sprites.drawShadow(ctx, fighter, GROUND));
		fighters.forEach((fighter) => Sprites.drawFighter(ctx, fighter, this.images[fighter === this.player ? 0 : 1], GROUND));
		this.sparks.forEach((spark) => Sprites.drawSpark(ctx, spark));
	}
}
