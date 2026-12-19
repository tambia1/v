import { GameEngine } from "@src/utils/GameEngine";

import { Ai } from "./Ai";
import { ARMY_FRAME, BUILDING_FRAME, BUILDING_FRAMES, FLAG_FRAME, type Images, loadImages } from "./Assets";
import {
	BUILD_RADIUS,
	BUILDING_STATS,
	BUILDINGS,
	CELL,
	ERA_MODS,
	MAX_QUEUE,
	NATIONS,
	REGIONS,
	ROLE_STATS,
	ROLES,
	START_MONEY,
	TERRAIN_STYLES,
	UNIT_NAMES,
} from "./Game.data";
import { generateMap } from "./Game.map";
import { renderMinimap, renderTerrain } from "./Game.terrain";
import type { BuildingType, EraType, GameMap, HudSelection, HudState, NationType, Order, RegionType, RoleStats, RoleType, WeaponStats } from "./Game.types";
import { cellCenter, distance, findPath, type Point, toCell } from "./Game.utils";

export type Unit = {
	id: number;
	player: number;
	role: RoleType;
	stats: RoleStats;
	x: number;
	y: number;
	hp: number;
	order: Order;
	path: Point[];
	pathTo: number;
	repath: number;
	facing: number;
	heading: number;
	cooldown: number;
	targetId: number;
	walk: number;
	moving: number;
	fireTime: number;
};

export type Building = {
	id: number;
	player: number;
	type: BuildingType;
	col: number;
	row: number;
	hp: number;
	maxHp: number;
	progress: number;
	cooldown: number;
	targetId: number;
	queue: RoleType[];
	queueTime: number;
	hitTime: number;
};

type Player = {
	nation: NationType;
	money: number;
	visible: Uint8Array;
	explored: Uint8Array;
};

type Projectile = {
	player: number;
	sx: number;
	sy: number;
	tx: number;
	ty: number;
	t: number;
	duration: number;
	weapon: WeaponStats;
	targetId: number;
};

type Effect = { x: number; y: number; t: number; kind: "big" | "small"; size: number };

type Entity = Unit | Building;

type Mover = "infantry" | "vehicle" | "ship";

type Props = {
	board: HTMLDivElement;
	era: EraType;
	nations: [NationType, NationType];
	region: RegionType;
	onChange: (state: HudState) => void;
};

const COLORS = ["#3da5ff", "#ff4d4d"];
const HUMAN = 0;
const ENEMY = 1;
const TAP_DISTANCE = 8;
const MINIMAP_SIZE = 168;
const TERRAIN_SPEED: Record<string, number> = { "=": 1.3, b: 1.3, T: 0.6, f: 0.85 };
const SHOT_SPEED = { bullet: 900, shell: 520, missile: 420, bomb: 0, torpedo: 220 };
const DIRECTION_ROLES = 8;
const ANIMATION_ROLES = 2;
const DIRECTION_FRAMES = {
	0: [2, 1],
	1: [3, 1],
	2: [4, 1],
	3: [3, -1],
	4: [2, -1],
	5: [1, -1],
	6: [0, 1],
	7: [1, 1],
} as const;

export class Game {
	private board: HTMLDivElement;
	private era: EraType;
	private onChange: (state: HudState) => void;
	private engine: GameEngine;
	private canvas: HTMLCanvasElement;
	private resizeObserver: ResizeObserver;
	private listeners = new AbortController();
	private images: Images;
	private fogCanvas = document.createElement("canvas");
	private ai: Ai;

	private map: GameMap;
	private cols: number;
	private rows: number;
	private worldWidth: number;
	private worldHeight: number;
	private minimapWidth: number;
	private minimapHeight: number;
	private terrain: HTMLCanvasElement | null = null;
	private minimap: HTMLCanvasElement | null = null;
	private occupied: Int32Array;
	private players: Player[];
	private units: Unit[] = [];
	private buildings: Building[] = [];
	private projectiles: Projectile[] = [];
	private effects: Effect[] = [];
	private nextId = 1;
	private time = 0;
	private fogTimer = 0;
	private hudTimer = 0;
	private result: "win" | "lose" | null = null;

	private viewWidth = 1;
	private viewHeight = 1;
	private cam = { x: 0, y: 0, zoom: 1 };
	private pointers = new Map<number, { x: number; y: number; sx: number; sy: number; button: number; type: string }>();
	private drag: "none" | "pan" | "box" | "pinch" = "none";
	private pinch = { distance: 1, zoom: 1, wx: 0, wy: 0 };
	private hover: Point | null = null;
	private marker: { x: number; y: number; t: number; color: string } | null = null;

	private selectedUnits = new Set<number>();
	private selectedId = 0;
	private placing: BuildingType | null = null;
	private lastTap = { time: 0, id: 0 };

	constructor({ board, era, nations, region, onChange }: Props) {
		this.board = board;
		this.era = era;
		this.onChange = onChange;
		this.map = generateMap(region);
		this.cols = this.map.cols;
		this.rows = this.map.rows;
		this.worldWidth = this.cols * CELL;
		this.worldHeight = this.rows * CELL;
		this.minimapWidth = (MINIMAP_SIZE * this.cols) / Math.max(this.cols, this.rows);
		this.minimapHeight = (MINIMAP_SIZE * this.rows) / Math.max(this.cols, this.rows);
		this.occupied = new Int32Array(this.cols * this.rows);
		this.images = loadImages(era, nations, TERRAIN_STYLES[REGIONS[region].terrain].biome);
		this.fogCanvas.width = this.cols;
		this.fogCanvas.height = this.rows;

		this.players = nations.map((nation) => ({
			nation,
			money: START_MONEY,
			visible: new Uint8Array(this.cols * this.rows),
			explored: new Uint8Array(this.cols * this.rows),
		}));

		this.ai = new Ai(this, ENEMY);

		let canvas: HTMLCanvasElement | null = null;

		this.engine = new GameEngine({
			div: board,
			width: board.clientWidth,
			height: board.clientHeight,
			onStart: ({ ctx }) => {
				canvas = ctx.canvas;
			},
			onUpdate: ({ ctx, timeDif }) => {
				this.update(Math.min(timeDif, 50) / 1000);
				this.draw(ctx);
			},
		});

		this.canvas = canvas as unknown as HTMLCanvasElement;
		this.canvas.style.touchAction = "none";
		this.canvas.style.display = "block";

		this.initBases();
		this.resize();
		this.setZoom(Math.min(1.2, Math.max(0.7, Math.min(this.viewWidth, this.viewHeight) / 420)));
		const toward = this.towardEnemy(HUMAN);
		this.centerOn(cellCenter(this.map.bases[HUMAN].col + 1 + toward.x * 3), cellCenter(this.map.bases[HUMAN].row + 1 + toward.y * 3));
		this.initInput();

		this.resizeObserver = new ResizeObserver(() => this.resize());
		this.resizeObserver.observe(this.board);
		this.updateFog();
		this.emit();
	}

	public start() {
		this.engine.start();
	}

	public stop() {
		this.engine.stop();
		this.listeners.abort();
		this.resizeObserver.disconnect();
	}

	private initBases() {
		this.map.bases.forEach((base, player) => {
			this.addBuilding(player, "headquarters", base.col, base.row, 1);

			const toward = this.towardEnemy(player);
			const x = cellCenter(base.col + 1 + toward.x * 3);
			const y = cellCenter(base.row + 1 + toward.y * 3);

			this.addUnit(player, "rifleman", x - toward.y * CELL, y - toward.x * CELL);
			this.addUnit(player, "rifleman", x, y);
			this.addUnit(player, "rifleman", x + toward.y * CELL, y + toward.x * CELL);
			this.addUnit(player, "scout", x + toward.x * CELL, y + toward.y * CELL);
		});
	}

	private towardEnemy(player: number) {
		const base = this.map.bases[player];
		const enemy = this.map.bases[1 - player];
		const isWide = Math.abs(enemy.col - base.col) >= Math.abs(enemy.row - base.row);
		return isWide ? { x: Math.sign(enemy.col - base.col), y: 0 } : { x: 0, y: Math.sign(enemy.row - base.row) };
	}

	private nameOf(player: number, role: RoleType) {
		return UNIT_NAMES[this.era][this.players[player].nation][ROLES.indexOf(role)];
	}

	private scaledStats(role: RoleType): RoleStats {
		const base = ROLE_STATS[role];
		const mod = ERA_MODS[this.era];

		return {
			...base,
			hp: Math.round(base.hp * mod.hp),
			speed: base.speed * mod.speed,
			cost: Math.round((base.cost * mod.cost) / 10) * 10,
			weapon: { ...base.weapon, range: base.weapon.range * mod.range, damage: base.weapon.damage * mod.damage },
		};
	}

	private addUnit(player: number, role: RoleType, x: number, y: number) {
		const stats = this.scaledStats(role);
		const unit: Unit = {
			id: this.nextId++,
			player,
			role,
			stats,
			x,
			y,
			hp: stats.hp,
			order: { type: "idle" },
			path: [],
			pathTo: -1,
			repath: 0,
			facing: player === HUMAN ? 1 : -1,
			heading: player === HUMAN ? 0 : Math.PI,
			cooldown: 0,
			targetId: 0,
			walk: 0,
			moving: 1,
			fireTime: 1,
		};

		this.units.push(unit);
		return unit;
	}

	private addBuilding(player: number, type: BuildingType, col: number, row: number, progress: number) {
		const stats = BUILDING_STATS[type];
		const building: Building = {
			id: this.nextId++,
			player,
			type,
			col,
			row,
			hp: progress >= 1 ? stats.hp : stats.hp * 0.1,
			maxHp: stats.hp,
			progress,
			cooldown: 0,
			targetId: 0,
			queue: [],
			queueTime: 0,
			hitTime: -100,
		};

		this.buildings.push(building);
		this.forFootprint(col, row, (c, r) => {
			this.occupied[r * this.cols + c] = building.id;
		});

		return building;
	}

	private forFootprint(col: number, row: number, fn: (c: number, r: number) => void) {
		for (let r = row; r < row + 2; r++) {
			for (let c = col; c < col + 2; c++) {
				fn(c, r);
			}
		}
	}

	private cellAt(c: number, r: number) {
		return this.map.cells[r]?.[c] ?? "^";
	}

	private isWater(c: number, r: number) {
		return this.cellAt(c, r) === "~";
	}

	private moverOf(stats: RoleStats): Mover {
		return stats.domain === "water" ? "ship" : stats.armor === "infantry" ? "infantry" : "vehicle";
	}

	private canEnter(mover: Mover, c: number, r: number) {
		const cell = this.cellAt(c, r);

		if (mover === "ship") {
			return cell === "~" || cell === "b";
		}

		return cell !== "~" && cell !== "^" && (cell !== "T" || mover === "infantry");
	}

	private isInside(c: number, r: number) {
		return c >= 0 && r >= 0 && c < this.cols && r < this.rows;
	}

	private isOpenFor(mover: Mover) {
		return (c: number, r: number) => this.isInside(c, r) && this.occupied[r * this.cols + c] === 0 && this.canEnter(mover, c, r);
	}

	private buildingCenter(b: Building) {
		return { x: (b.col + 1) * CELL, y: (b.row + 1) * CELL };
	}

	private entityPos(e: Entity) {
		return "role" in e ? { x: e.x, y: e.y } : this.buildingCenter(e);
	}

	private entityRadius(e: Entity) {
		return "role" in e ? e.stats.size * 0.3 : CELL * 0.9;
	}

	private entityArmor(e: Entity) {
		return "role" in e ? e.stats.armor : "building";
	}

	private findEntity(id: number): Entity | undefined {
		return this.units.find((u) => u.id === id) ?? this.buildings.find((b) => b.id === id);
	}

	public getUnits(player: number) {
		return this.units.filter((u) => u.player === player);
	}

	public getBuildings(player: number) {
		return this.buildings.filter((b) => b.player === player);
	}

	public getTime() {
		return this.time;
	}

	public getMoney(player: number) {
		return this.players[player].money;
	}

	public getEnemyBase(player: number) {
		const enemy = this.buildings.find((b) => b.player !== player && b.type === "headquarters") ?? this.buildings.find((b) => b.player !== player);
		return enemy ? this.buildingCenter(enemy) : null;
	}

	public getOilSpots() {
		return this.map.oilSpots;
	}

	public getSize() {
		return { cols: this.cols, rows: this.rows };
	}

	public getNearestWater(x: number, y: number) {
		let best: Point | null = null;
		let bestD = Infinity;

		for (let r = 0; r < this.rows; r++) {
			for (let c = 0; c < this.cols; c++) {
				if (this.isWater(c, r)) {
					const d = distance(x, y, cellCenter(c), cellCenter(r));

					if (d < bestD) {
						bestD = d;
						best = { x: cellCenter(c), y: cellCenter(r) };
					}
				}
			}
		}

		return best;
	}

	private hasBuilding(player: number, type: BuildingType) {
		return this.buildings.some((b) => b.player === player && b.type === type && b.progress >= 1);
	}

	public isBuildingUnlocked(player: number, type: BuildingType) {
		return type !== "headquarters" && BUILDING_STATS[type].requires.every((req) => this.hasBuilding(player, req));
	}

	public isRoleUnlocked(player: number, role: RoleType) {
		const stats = ROLE_STATS[role];
		return this.hasBuilding(player, stats.producer) && stats.requires.every((req) => this.hasBuilding(player, req));
	}

	public getRoleCost(role: RoleType) {
		return this.scaledStats(role).cost;
	}

	public isConstructing(player: number) {
		return this.buildings.some((b) => b.player === player && b.progress < 1);
	}

	public canPlace(player: number, type: BuildingType, col: number, row: number) {
		if (col < 0 || row < 0 || col + 1 >= this.cols || row + 1 >= this.rows) {
			return false;
		}

		let water = 0;
		let blocked = false;

		this.forFootprint(col, row, (c, r) => {
			if (this.occupied[r * this.cols + c] !== 0 || "T^b".includes(this.cellAt(c, r))) blocked = true;
			if (this.isWater(c, r)) water++;
		});

		if (blocked) {
			return false;
		}

		if (type === "shipyard" ? water === 0 || water === 4 : water > 0) {
			return false;
		}

		const isOilSpot = this.map.oilSpots.some((s) => s.col === col && s.row === row);
		const touchesOil = this.map.oilSpots.some((s) => Math.abs(s.col - col) < 2 && Math.abs(s.row - row) < 2);

		if (type === "oilDerrick" ? !isOilSpot : touchesOil) {
			return false;
		}

		return this.buildings.some((b) => b.player === player && Math.max(Math.abs(b.col - col), Math.abs(b.row - row)) <= BUILD_RADIUS);
	}

	public placeBuilding(player: number, type: BuildingType, col: number, row: number) {
		const cost = BUILDING_STATS[type].cost;

		if (!this.isBuildingUnlocked(player, type) || this.isConstructing(player) || this.players[player].money < cost || !this.canPlace(player, type, col, row)) {
			return false;
		}

		this.players[player].money -= cost;
		this.addBuilding(player, type, col, row, 0);
		this.pushUnitsOutOf(col, row);
		return true;
	}

	private pushUnitsOutOf(col: number, row: number) {
		this.units.forEach((u) => {
			if (u.stats.domain === "land" && toCell(u.x) >= col && toCell(u.x) <= col + 1 && toCell(u.y) >= row && toCell(u.y) <= row + 1) {
				const spot = this.findFreeCell(u.x, u.y, this.moverOf(u.stats));

				if (spot) {
					u.x = spot.x;
					u.y = spot.y;
				}
			}
		});
	}

	public train(player: number, role: RoleType) {
		const stats = this.scaledStats(role);

		if (!this.isRoleUnlocked(player, role) || this.players[player].money < stats.cost) {
			return false;
		}

		const producers = this.buildings.filter((b) => b.player === player && b.type === stats.producer && b.progress >= 1);
		const producer = producers.sort((a, b) => a.queue.length - b.queue.length)[0];

		if (!producer || producer.queue.length >= MAX_QUEUE) {
			return false;
		}

		this.players[player].money -= stats.cost;
		producer.queue.push(role);
		return true;
	}

	public command(units: Unit[], order: Order) {
		units.forEach((u, i) => {
			if (order.type === "move" || order.type === "attackMove") {
				const ring = Math.ceil(Math.sqrt(i));
				const angle = i * 2.4;
				const spread = i === 0 ? 0 : ring * CELL * 0.6;
				u.order = { type: order.type, x: order.x + Math.cos(angle) * spread, y: order.y + Math.sin(angle) * spread };
			} else {
				u.order = order;
			}

			u.targetId = order.type === "attack" ? order.targetId : 0;
			u.pathTo = -1;
		});
	}

	public findFreeCell(x: number, y: number, mover: Mover) {
		const isOpen = this.isOpenFor(mover);
		const cc = toCell(x);
		const cr = toCell(y);

		for (let ring = 0; ring < 12; ring++) {
			for (let r = cr - ring; r <= cr + ring; r++) {
				for (let c = cc - ring; c <= cc + ring; c++) {
					if (Math.max(Math.abs(c - cc), Math.abs(r - cr)) === ring && isOpen(c, r)) {
						return { x: cellCenter(c), y: cellCenter(r) };
					}
				}
			}
		}

		return null;
	}

	public startPlacement(type: BuildingType) {
		if (!this.isBuildingUnlocked(HUMAN, type) || this.isConstructing(HUMAN) || this.players[HUMAN].money < BUILDING_STATS[type].cost) {
			return;
		}

		this.placing = type;
		this.emit();
	}

	public cancelPlacement() {
		this.placing = null;
		this.emit();
	}

	public trainUnit(role: RoleType) {
		this.train(HUMAN, role);
		this.emit();
	}

	public sellSelected() {
		const b = this.buildings.find((x) => x.id === this.selectedId && x.player === HUMAN);

		if (!b || b.type === "headquarters") {
			return;
		}

		this.players[HUMAN].money += Math.round(BUILDING_STATS[b.type].cost * 0.5 * b.progress);
		this.effects.push({ ...this.buildingCenter(b), t: 0, kind: "small", size: 120 });
		this.removeBuilding(b);
		this.selectedId = 0;
		this.emit();
	}

	public deselect() {
		this.selectedUnits.clear();
		this.selectedId = 0;
		this.placing = null;
		this.emit();
	}

	private removeBuilding(b: Building) {
		this.buildings = this.buildings.filter((x) => x !== b);
		this.forFootprint(b.col, b.row, (c, r) => {
			this.occupied[r * this.cols + c] = 0;
		});
	}

	private resize() {
		const width = Math.max(1, this.board.clientWidth);
		const height = Math.max(1, this.board.clientHeight);
		const dpr = window.devicePixelRatio || 1;
		const centerX = this.cam.x + this.viewWidth / this.cam.zoom / 2;
		const centerY = this.cam.y + this.viewHeight / this.cam.zoom / 2;

		this.viewWidth = width;
		this.viewHeight = height;
		this.canvas.width = Math.round(width * dpr);
		this.canvas.height = Math.round(height * dpr);
		this.canvas.style.width = `${width}px`;
		this.canvas.style.height = `${height}px`;
		this.setZoom(this.cam.zoom);
		this.centerOn(centerX, centerY);
	}

	private minZoom() {
		return Math.max(this.viewWidth / this.worldWidth, this.viewHeight / this.worldHeight);
	}

	private setZoom(zoom: number) {
		this.cam.zoom = Math.max(this.minZoom(), Math.min(2, zoom));
		this.clampCamera();
	}

	private clampCamera() {
		this.cam.x = Math.max(0, Math.min(this.worldWidth - this.viewWidth / this.cam.zoom, this.cam.x));
		this.cam.y = Math.max(0, Math.min(this.worldHeight - this.viewHeight / this.cam.zoom, this.cam.y));
	}

	private centerOn(x: number, y: number) {
		this.cam.x = x - this.viewWidth / this.cam.zoom / 2;
		this.cam.y = y - this.viewHeight / this.cam.zoom / 2;
		this.clampCamera();
	}

	private toWorld(sx: number, sy: number) {
		return { x: this.cam.x + sx / this.cam.zoom, y: this.cam.y + sy / this.cam.zoom };
	}

	private localPoint(e: PointerEvent | WheelEvent) {
		const rect = this.canvas.getBoundingClientRect();
		return { x: e.clientX - rect.left, y: e.clientY - rect.top };
	}

	private isInMinimap(x: number, y: number) {
		return x >= 8 && x <= 8 + this.minimapWidth && y >= 8 && y <= 8 + this.minimapHeight;
	}

	private initInput() {
		const { signal } = this.listeners;

		this.canvas.addEventListener(
			"pointerdown",
			(e) => {
				this.canvas.setPointerCapture(e.pointerId);
				const p = this.localPoint(e);
				this.hover = this.toWorld(p.x, p.y);
				this.pointers.set(e.pointerId, { x: p.x, y: p.y, sx: p.x, sy: p.y, button: e.button, type: e.pointerType });

				if (this.pointers.size === 2) {
					const [a, b] = [...this.pointers.values()];
					const mid = this.toWorld((a.x + b.x) / 2, (a.y + b.y) / 2);
					this.drag = "pinch";
					this.pinch = { distance: Math.max(1, distance(a.x, a.y, b.x, b.y)), zoom: this.cam.zoom, wx: mid.x, wy: mid.y };
				}
			},
			{ signal },
		);

		this.canvas.addEventListener(
			"pointermove",
			(e) => {
				const p = this.localPoint(e);
				this.hover = this.toWorld(p.x, p.y);
				const pointer = this.pointers.get(e.pointerId);

				if (!pointer) {
					return;
				}

				const dx = p.x - pointer.x;
				const dy = p.y - pointer.y;
				pointer.x = p.x;
				pointer.y = p.y;

				if (this.drag === "pinch" && this.pointers.size >= 2) {
					const [a, b] = [...this.pointers.values()];
					const zoom = (this.pinch.zoom * distance(a.x, a.y, b.x, b.y)) / this.pinch.distance;
					this.setZoom(zoom);
					this.cam.x = this.pinch.wx - (a.x + b.x) / 2 / this.cam.zoom;
					this.cam.y = this.pinch.wy - (a.y + b.y) / 2 / this.cam.zoom;
					this.clampCamera();
					return;
				}

				if (this.drag === "none" && distance(pointer.sx, pointer.sy, p.x, p.y) > TAP_DISTANCE) {
					const isSelect = pointer.type !== "mouse" || pointer.button === 0;
					this.drag = isSelect && !this.placing && !this.isInMinimap(pointer.sx, pointer.sy) ? "box" : "pan";
				}

				if (this.drag === "pan") {
					if (this.isInMinimap(pointer.sx, pointer.sy)) {
						this.minimapJump(p.x, p.y);
					} else {
						this.cam.x -= dx / this.cam.zoom;
						this.cam.y -= dy / this.cam.zoom;
						this.clampCamera();
					}
				}
			},
			{ signal },
		);

		const end = (e: PointerEvent) => {
			const pointer = this.pointers.get(e.pointerId);
			this.pointers.delete(e.pointerId);

			if (!pointer) {
				return;
			}

			if (this.drag === "box") {
				this.boxSelect(pointer.sx, pointer.sy, pointer.x, pointer.y);
			} else if (this.drag === "none") {
				if (pointer.button === 2) {
					this.deselect();
				} else if (this.isInMinimap(pointer.x, pointer.y)) {
					this.minimapJump(pointer.x, pointer.y);
				} else {
					this.tap(this.toWorld(pointer.x, pointer.y));
				}
			}

			if (this.pointers.size === 0) {
				this.drag = "none";
			}
		};

		this.canvas.addEventListener("pointerup", end, { signal });
		this.canvas.addEventListener("pointercancel", end, { signal });
		this.canvas.addEventListener(
			"pointerleave",
			() => {
				if (this.pointers.size === 0) this.hover = null;
			},
			{ signal },
		);
		this.canvas.addEventListener("contextmenu", (e) => e.preventDefault(), { signal });
		this.canvas.addEventListener(
			"wheel",
			(e) => {
				e.preventDefault();
				const p = this.localPoint(e);
				const before = this.toWorld(p.x, p.y);
				this.setZoom(this.cam.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
				this.cam.x = before.x - p.x / this.cam.zoom;
				this.cam.y = before.y - p.y / this.cam.zoom;
				this.clampCamera();
			},
			{ signal, passive: false },
		);
	}

	private minimapJump(x: number, y: number) {
		this.centerOn(((x - 8) / this.minimapWidth) * this.worldWidth, ((y - 8) / this.minimapHeight) * this.worldHeight);
	}

	private boxSelect(sx: number, sy: number, ex: number, ey: number) {
		const a = this.toWorld(Math.min(sx, ex), Math.min(sy, ey));
		const b = this.toWorld(Math.max(sx, ex), Math.max(sy, ey));
		const units = this.units.filter((u) => u.player === HUMAN && u.x >= a.x && u.x <= b.x && u.y >= a.y && u.y <= b.y);

		if (units.length > 0) {
			this.selectedUnits = new Set(units.map((u) => u.id));
			this.selectedId = 0;
			this.emit();
		}
	}

	private isVisibleToHuman(x: number, y: number) {
		return this.players[HUMAN].visible[toCell(y) * this.cols + toCell(x)] === 1;
	}

	private isExploredByHuman(col: number, row: number) {
		return this.players[HUMAN].explored[row * this.cols + col] === 1;
	}

	private entityAt(x: number, y: number) {
		const units = [...this.units]
			.filter((u) => u.player === HUMAN || this.isVisibleToHuman(u.x, u.y))
			.sort((a, b) => distance(x, y, a.x, a.y) - distance(x, y, b.x, b.y));
		const unit = units.find((u) => distance(x, y, u.x, u.stats.domain === "air" ? u.y - 20 : u.y) < Math.max(22, u.stats.size * 0.4));

		if (unit) {
			return unit;
		}

		return this.buildings.find(
			(b) =>
				toCell(x) >= b.col &&
				toCell(x) <= b.col + 1 &&
				toCell(y) >= b.row &&
				toCell(y) <= b.row + 1 &&
				(b.player === HUMAN || this.isExploredByHuman(b.col, b.row)),
		);
	}

	private tap(world: Point) {
		if (this.result) {
			return;
		}

		if (this.placing) {
			const col = toCell(world.x) - (world.x % CELL < CELL / 2 ? 1 : 0);
			const row = toCell(world.y) - (world.y % CELL < CELL / 2 ? 1 : 0);

			if (this.placeBuilding(HUMAN, this.placing, col, row)) {
				this.placing = null;
			}

			this.emit();
			return;
		}

		const entity = this.entityAt(world.x, world.y);
		const selected = this.units.filter((u) => this.selectedUnits.has(u.id));

		if (entity && "role" in entity && entity.player === HUMAN) {
			const now = performance.now();

			if (now - this.lastTap.time < 350 && this.lastTap.id === entity.id) {
				const view = this.toWorld(this.viewWidth, this.viewHeight);
				this.selectedUnits = new Set(
					this.units
						.filter((u) => u.player === HUMAN && u.role === entity.role && u.x >= this.cam.x && u.x <= view.x && u.y >= this.cam.y && u.y <= view.y)
						.map((u) => u.id),
				);
			} else {
				this.selectedUnits = new Set([entity.id]);
			}

			this.lastTap = { time: now, id: entity.id };
			this.selectedId = 0;
		} else if (entity && entity.player !== HUMAN && selected.some((u) => (u.stats.weapon.vs[this.entityArmor(entity)] ?? 0) > 0)) {
			this.command(selected, { type: "attack", targetId: entity.id });
			this.marker = { ...this.entityPos(entity), t: 0, color: "#ff4d4d" };
		} else if (selected.length > 0 && (!entity || entity.player === HUMAN) && !(entity && !("role" in entity))) {
			this.command(selected, { type: "move", x: world.x, y: world.y });
			this.marker = { x: world.x, y: world.y, t: 0, color: "#7dff7d" };
		} else if (entity) {
			this.selectedUnits.clear();
			this.selectedId = entity.id;
		} else {
			this.selectedUnits.clear();
			this.selectedId = 0;
		}

		this.emit();
	}

	private update(dt: number) {
		if (this.result) {
			return;
		}

		this.time += dt;

		this.players.forEach((player, index) => {
			const income = this.buildings.filter((b) => b.player === index && b.progress >= 1).reduce((sum, b) => sum + BUILDING_STATS[b.type].income, 0);
			player.money += income * dt;
		});

		this.updateBuildings(dt);
		this.units.forEach((u) => this.updateUnit(u, dt));
		this.separateUnits();
		this.updateProjectiles(dt);
		this.cleanupDead();
		this.ai.update(dt);

		this.effects.forEach((e) => {
			e.t += dt;
		});
		this.effects = this.effects.filter((e) => e.t < (e.kind === "big" ? 1.25 : 0.5));

		if (this.marker) {
			this.marker.t += dt;
			if (this.marker.t > 0.8) this.marker = null;
		}

		this.fogTimer += dt;
		if (this.fogTimer > 0.25) {
			this.fogTimer = 0;
			this.updateFog();
		}

		this.hudTimer += dt;
		if (this.hudTimer > 0.25) {
			this.hudTimer = 0;
			this.emit();
		}

		if (!this.buildings.some((b) => b.player === HUMAN)) {
			this.result = "lose";
			this.emit();
		} else if (!this.buildings.some((b) => b.player === ENEMY)) {
			this.result = "win";
			this.emit();
		}
	}

	private updateBuildings(dt: number) {
		this.buildings.forEach((b) => {
			const stats = BUILDING_STATS[b.type];

			if (b.progress < 1) {
				const step = dt / stats.time;
				b.progress = Math.min(1, b.progress + step);
				b.hp = Math.min(b.maxHp, b.hp + b.maxHp * step * 0.9);
				return;
			}

			if (b.queue.length > 0) {
				b.queueTime += dt;
				const role = b.queue[0];

				if (b.queueTime >= ROLE_STATS[role].time) {
					b.queue.shift();
					b.queueTime = 0;
					this.spawnUnit(b, role);
				}
			}

			if (stats.weapon) {
				b.cooldown -= dt;
				const center = this.buildingCenter(b);
				let target = this.findEntity(b.targetId);

				if (!target || !this.canHit(stats.weapon, target, center.x, center.y)) {
					target = this.findTarget(b.player, center.x, center.y, stats.weapon.range, stats.weapon);
					b.targetId = target?.id ?? 0;
				}

				if (target && b.cooldown <= 0) {
					b.cooldown = stats.weapon.cooldown;
					this.fire(b.player, center.x, center.y - 20, target, stats.weapon);
				}
			}
		});
	}

	private spawnUnit(b: Building, role: RoleType) {
		const center = this.buildingCenter(b);
		const stats = ROLE_STATS[role];
		const spot =
			stats.domain === "air" ? center : this.findFreeCell(center.x + (b.player === HUMAN ? CELL * 1.5 : -CELL * 1.5), center.y + CELL, this.moverOf(stats));

		if (spot) {
			this.addUnit(b.player, role, spot.x, spot.y);
		}
	}

	private canHit(weapon: WeaponStats, target: Entity, x: number, y: number) {
		const pos = this.entityPos(target);
		const d = distance(x, y, pos.x, pos.y) - this.entityRadius(target);
		return (weapon.vs[this.entityArmor(target)] ?? 0) > 0 && d <= weapon.range && d >= weapon.minRange;
	}

	private findTarget(player: number, x: number, y: number, radius: number, weapon: WeaponStats) {
		let best: Entity | undefined;
		let bestD = Infinity;

		const check = (e: Entity) => {
			if (e.player === player || (weapon.vs[this.entityArmor(e)] ?? 0) <= 0) {
				return;
			}

			const pos = this.entityPos(e);
			const d = distance(x, y, pos.x, pos.y) - this.entityRadius(e);

			if (d <= radius && d >= weapon.minRange && d < bestD) {
				bestD = d;
				best = e;
			}
		};

		this.units.forEach(check);
		this.buildings.forEach(check);
		return best;
	}

	private fire(player: number, x: number, y: number, target: Entity, weapon: WeaponStats) {
		const pos = this.entityPos(target);
		const speed = SHOT_SPEED[weapon.shot];
		const d = distance(x, y, pos.x, pos.y);

		this.projectiles.push({
			player,
			sx: x,
			sy: y,
			tx: pos.x + (Math.random() - 0.5) * 12,
			ty: pos.y + (Math.random() - 0.5) * 12,
			t: 0,
			duration: speed > 0 ? Math.max(0.08, d / speed) : 0.7,
			weapon,
			targetId: target.id,
		});
	}

	private updateUnit(u: Unit, dt: number) {
		u.cooldown -= dt;
		u.moving += dt;
		u.fireTime += dt;
		const weapon = u.stats.weapon;
		let target = u.targetId ? this.findEntity(u.targetId) : undefined;

		if (u.targetId && (!target || target.player === u.player || (weapon.vs[this.entityArmor(target)] ?? 0) <= 0)) {
			u.targetId = 0;
			target = undefined;

			if (u.order.type === "attack") {
				u.order = { type: "idle" };
			}
		}

		if (!target && u.order.type !== "move") {
			const found = this.findTarget(u.player, u.x, u.y, u.stats.sight * CELL, weapon);

			if (found) {
				u.targetId = found.id;
				target = found;
			}
		}

		if (target) {
			const pos = this.entityPos(target);

			if (pos.x !== u.x) {
				u.facing = pos.x > u.x ? 1 : -1;
			}

			if (u.stats.domain !== "air") {
				u.heading = Math.atan2(pos.y - u.y, pos.x - u.x);
			}

			if (this.canHit(weapon, target, u.x, u.y)) {
				if (u.cooldown <= 0) {
					u.cooldown = weapon.cooldown;
					this.fire(u.player, u.x, u.stats.domain === "air" ? u.y - 20 : u.y, target, weapon);
					u.fireTime = 0;

					if (this.isAnimatedVehicle(u)) {
						this.effects.push({
							x: u.x + Math.cos(u.heading) * u.stats.size * 0.5,
							y: u.y + Math.sin(u.heading) * u.stats.size * 0.3,
							t: 0,
							kind: "small",
							size: 26,
						});
					}
				}

				if (u.stats.domain === "air") {
					this.flyToward(u, pos.x, pos.y, dt, true);
				}

				return;
			}

			if (!this.moveToward(u, pos.x, pos.y, dt)) {
				u.targetId = 0;

				if (u.order.type === "attack") {
					u.order = { type: "idle" };
				}
			}

			return;
		}

		if (u.order.type === "move" || u.order.type === "attackMove") {
			if (distance(u.x, u.y, u.order.x, u.order.y) < (u.stats.domain === "air" ? 30 : 6)) {
				u.order = { type: "idle" };
				u.path = [];
			} else {
				this.moveToward(u, u.order.x, u.order.y, dt);
			}

			return;
		}

		if (u.stats.domain === "air") {
			this.flyToward(u, u.x, u.y, dt, true);
		}
	}

	private moveToward(u: Unit, x: number, y: number, dt: number) {
		if (u.stats.domain === "air") {
			this.flyToward(u, x, y, dt, false);
			return true;
		}

		const mover = this.moverOf(u.stats);
		const goal = toCell(y) * this.cols + toCell(x);
		u.repath -= dt;

		if ((u.pathTo !== goal && u.repath < 2.2) || u.pathTo === -1 || u.repath <= 0) {
			const isOpen = this.isOpenFor(mover);
			u.path = findPath(
				this.cols,
				this.rows,
				(c, r) => isOpen(c, r) || (c === toCell(u.x) && r === toCell(u.y)),
				{ x: toCell(u.x), y: toCell(u.y) },
				{ x: toCell(x), y: toCell(y) },
			);
			u.pathTo = goal;
			u.repath = 2 + Math.random();
		}

		let tx = x;
		let ty = y;

		if (u.path.length > 0) {
			const next = u.path[0];
			tx = u.path.length === 1 && this.isOpenFor(mover)(toCell(x), toCell(y)) ? x : cellCenter(next.x);
			ty = u.path.length === 1 && this.isOpenFor(mover)(toCell(x), toCell(y)) ? y : cellCenter(next.y);

			if (distance(u.x, u.y, tx, ty) < 4) {
				u.path.shift();
			}
		} else if (!this.isOpenFor(mover)(toCell(x), toCell(y))) {
			if (u.order.type === "move" || u.order.type === "attackMove") {
				u.order = { type: "idle" };
			}

			return false;
		}

		const d = distance(u.x, u.y, tx, ty);

		if (d > 0.5) {
			u.heading = Math.atan2(ty - u.y, tx - u.x);
			const step = Math.min(d, u.stats.speed * (TERRAIN_SPEED[this.cellAt(toCell(u.x), toCell(u.y))] ?? 1) * dt);
			u.x += ((tx - u.x) / d) * step;
			u.y += ((ty - u.y) / d) * step;
			u.moving = 0;

			u.walk += step;

			if (Math.abs(tx - u.x) > 1) {
				u.facing = tx > u.x ? 1 : -1;
			}
		}

		return true;
	}

	private flyToward(u: Unit, x: number, y: number, dt: number, isCircling: boolean) {
		const desired = Math.atan2(y - u.y, x - u.x);
		const d = distance(u.x, u.y, x, y);
		let diff = desired - u.heading;

		while (diff > Math.PI) diff -= Math.PI * 2;
		while (diff < -Math.PI) diff += Math.PI * 2;

		const turn = isCircling && d < 90 ? 1.6 : 2.6;
		u.heading += Math.max(-turn * dt, Math.min(turn * dt, isCircling && d < 60 ? turn * dt : diff));
		u.x += Math.cos(u.heading) * u.stats.speed * dt;
		u.y += Math.sin(u.heading) * u.stats.speed * dt;
		u.x = Math.max(20, Math.min(this.worldWidth - 20, u.x));
		u.y = Math.max(40, Math.min(this.worldHeight - 20, u.y));
		u.facing = Math.cos(u.heading) >= 0 ? 1 : -1;
	}

	private separateUnits() {
		for (let i = 0; i < this.units.length; i++) {
			const a = this.units[i];

			if (a.stats.domain === "air") {
				continue;
			}

			for (let j = i + 1; j < this.units.length; j++) {
				const b = this.units[j];

				if (b.stats.domain !== a.stats.domain) {
					continue;
				}

				const min = (a.stats.size + b.stats.size) * 0.28;
				const d = distance(a.x, a.y, b.x, b.y);

				if (d < min && d > 0.01) {
					const push = (min - d) * 0.25;
					const nx = (a.x - b.x) / d;
					const ny = (a.y - b.y) / d;
					this.nudge(a, nx * push, ny * push);
					this.nudge(b, -nx * push, -ny * push);
				} else if (d <= 0.01) {
					this.nudge(a, 1, 0);
				}
			}
		}
	}

	private nudge(u: Unit, dx: number, dy: number) {
		const isOpen = this.isOpenFor(this.moverOf(u.stats));

		if (isOpen(toCell(u.x + dx), toCell(u.y + dy))) {
			u.x += dx;
			u.y += dy;
		}
	}

	private updateProjectiles(dt: number) {
		this.projectiles.forEach((p) => {
			p.t += dt;

			if (p.t < p.duration) {
				return;
			}

			const w = p.weapon;

			if (w.splash > 0) {
				const victims: Entity[] = [...this.units.filter((u) => u.stats.domain !== "air"), ...this.buildings];
				victims.forEach((e) => {
					const pos = this.entityPos(e);
					const d = distance(p.tx, p.ty, pos.x, pos.y) - this.entityRadius(e);

					if (e.player !== p.player && d < w.splash) {
						this.damage(e, w.damage * (w.vs[this.entityArmor(e)] ?? 0) * (1 - Math.max(0, d) / w.splash / 2), p.player);
					}
				});
			} else {
				const target = this.findEntity(p.targetId);

				if (target) {
					this.damage(target, w.damage * (w.vs[this.entityArmor(target)] ?? 0), p.player);
				}
			}

			if (w.shot !== "bullet") {
				this.effects.push({ x: p.tx, y: p.ty, t: 0, kind: w.splash > 0 || w.shot === "torpedo" ? "big" : "small", size: w.splash > 0 ? w.splash * 2 : 40 });
			}
		});

		this.projectiles = this.projectiles.filter((p) => p.t < p.duration);
	}

	private damage(e: Entity, amount: number, attacker: number) {
		e.hp -= amount;

		if (!("role" in e)) {
			e.hitTime = this.time;
		}

		if ("role" in e && e.order.type === "idle" && !e.targetId) {
			const enemy = this.units.filter((u) => u.player === attacker).sort((a, b) => distance(a.x, a.y, e.x, e.y) - distance(b.x, b.y, e.x, e.y))[0];

			if (enemy && (e.stats.weapon.vs[enemy.stats.armor] ?? 0) > 0) {
				e.targetId = enemy.id;
			}
		}
	}

	private cleanupDead() {
		this.units = this.units.filter((u) => {
			if (u.hp > 0) {
				return true;
			}

			this.effects.push({ x: u.x, y: u.stats.domain === "air" ? u.y - 20 : u.y, t: 0, kind: "big", size: u.stats.size * 1.6 });
			this.selectedUnits.delete(u.id);
			return false;
		});

		[...this.buildings].forEach((b) => {
			if (b.hp <= 0) {
				this.effects.push({ ...this.buildingCenter(b), t: 0, kind: "big", size: 200 });

				if (b.id === this.selectedId) {
					this.selectedId = 0;
				}

				this.removeBuilding(b);
			}
		});
	}

	private updateFog() {
		this.players.forEach((player, index) => {
			player.visible.fill(0);

			const reveal = (x: number, y: number, sight: number) => {
				const cc = toCell(x);
				const cr = toCell(y);

				for (let r = cr - sight; r <= cr + sight; r++) {
					for (let c = cc - sight; c <= cc + sight; c++) {
						if (this.isInside(c, r) && (c - cc) ** 2 + (r - cr) ** 2 <= sight * sight) {
							player.visible[r * this.cols + c] = 1;
							player.explored[r * this.cols + c] = 1;
						}
					}
				}
			};

			this.units.forEach((u) => {
				if (u.player === index) reveal(u.x, u.y, u.stats.sight);
			});

			this.buildings.forEach((b) => {
				if (b.player === index) reveal((b.col + 1) * CELL, (b.row + 1) * CELL, BUILDING_STATS[b.type].sight);
			});
		});

		const ctx = this.fogCanvas.getContext("2d");

		if (!ctx) {
			return;
		}

		const data = ctx.createImageData(this.cols, this.rows);
		const human = this.players[HUMAN];

		for (let i = 0; i < this.cols * this.rows; i++) {
			data.data[i * 4 + 3] = human.visible[i] ? 0 : human.explored[i] ? 130 : 245;
		}

		ctx.putImageData(data, 0, 0);
	}

	private emit() {
		const human = this.players[HUMAN];
		const construction = this.buildings.find((b) => b.player === HUMAN && b.progress < 1);
		const isConstructing = !!construction;

		const builds = BUILDINGS.filter((type) => type !== "headquarters").map((type) => ({
			type,
			cost: BUILDING_STATS[type].cost,
			isLocked: !this.isBuildingUnlocked(HUMAN, type) || isConstructing,
			isAffordable: human.money >= BUILDING_STATS[type].cost,
		}));

		const trains = ROLES.map((role) => {
			const producers = this.buildings.filter((b) => b.player === HUMAN && b.type === ROLE_STATS[role].producer);
			const queued = producers.reduce((sum, b) => sum + b.queue.filter((r) => r === role).length, 0);
			const active = producers.find((b) => b.queue[0] === role);
			const cost = this.scaledStats(role).cost;

			return {
				role,
				name: this.nameOf(HUMAN, role),
				cost,
				isLocked: !this.isRoleUnlocked(HUMAN, role),
				isAffordable: human.money >= cost,
				queued,
				progress: active ? active.queueTime / ROLE_STATS[role].time : 0,
			};
		});

		this.onChange({
			money: Math.floor(human.money),
			income: this.buildings.filter((b) => b.player === HUMAN && b.progress >= 1).reduce((sum, b) => sum + BUILDING_STATS[b.type].income, 0),
			time: this.time,
			builds,
			trains,
			construction: construction ? { type: construction.type, progress: construction.progress } : null,
			placing: this.placing,
			selection: this.getSelection(),
			result: this.result,
			unitsCount: this.units.filter((u) => u.player === HUMAN).length,
			enemyBuildings: this.buildings.filter((b) => b.player === ENEMY).length,
		});
	}

	private getSelection(): HudSelection {
		const units = this.units.filter((u) => this.selectedUnits.has(u.id));

		if (units.length > 0) {
			const first = units[0];
			return {
				kind: "units",
				count: units.length,
				role: first.role,
				name: this.nameOf(first.player, first.role),
				hp: Math.ceil(units.reduce((sum, u) => sum + u.hp, 0)),
				maxHp: units.reduce((sum, u) => sum + u.stats.hp, 0),
				isEnemy: false,
				nation: this.players[first.player].nation,
			};
		}

		const entity = this.findEntity(this.selectedId);

		if (entity && "role" in entity) {
			return {
				kind: "units",
				count: 1,
				role: entity.role,
				name: this.nameOf(entity.player, entity.role),
				hp: Math.ceil(entity.hp),
				maxHp: entity.stats.hp,
				isEnemy: entity.player !== HUMAN,
				nation: this.players[entity.player].nation,
			};
		}

		if (entity) {
			return {
				kind: "building",
				type: entity.type,
				hp: Math.ceil(entity.hp),
				maxHp: entity.maxHp,
				isEnemy: entity.player !== HUMAN,
				isConstructing: entity.progress < 1,
				progress: entity.progress,
			};
		}

		return { kind: "none" };
	}

	private draw(ctx: CanvasRenderingContext2D) {
		const dpr = window.devicePixelRatio || 1;
		const z = this.cam.zoom * dpr;

		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.fillStyle = "#1b1e14";
		ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
		ctx.setTransform(z, 0, 0, z, -this.cam.x * z, -this.cam.y * z);

		this.prepareTerrain();

		if (this.terrain) {
			ctx.drawImage(this.terrain, 0, 0, this.worldWidth, this.worldHeight);
		}

		this.drawOilSpots(ctx);

		if (this.placing) {
			this.drawBuildArea(ctx);
		}

		[...this.buildings].sort((a, b) => a.row - b.row).forEach((b) => this.drawBuilding(ctx, b));

		const visibleUnits = this.units.filter((u) => u.player === HUMAN || this.isVisibleToHuman(u.x, u.y));
		const ground = visibleUnits.filter((u) => u.stats.domain !== "air").sort((a, b) => a.y - b.y);
		const air = visibleUnits.filter((u) => u.stats.domain === "air").sort((a, b) => a.y - b.y);

		ground.forEach((u) => this.drawUnit(ctx, u));
		this.drawProjectiles(ctx);
		air.forEach((u) => this.drawUnit(ctx, u));
		this.drawEffects(ctx);

		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(this.fogCanvas, 0, 0, this.worldWidth, this.worldHeight);

		this.drawMarker(ctx);
		this.drawPlacement(ctx);

		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		this.drawBox(ctx);
		this.drawMinimap(ctx);
	}

	private prepareTerrain() {
		const { ground, props } = this.images;

		if (this.terrain || !ground.complete || !props.complete || !ground.naturalWidth || !props.naturalWidth) {
			return;
		}

		this.terrain = renderTerrain(this.map, ground, props);
		this.minimap = renderMinimap(this.terrain, this.minimapWidth, this.minimapHeight);
	}

	private drawOilSpots(ctx: CanvasRenderingContext2D) {
		const size = CELL * 0.65;

		this.map.oilSpots.forEach((s) => {
			if (this.buildings.some((b) => b.col === s.col && b.row === s.row)) {
				return;
			}

			const x = (s.col + 1) * CELL;
			const y = (s.row + 1) * CELL;
			let seed = s.col * 31 + s.row * 17;
			const random = () => {
				seed = (seed * 9301 + 49297) % 233280;
				return seed / 233280;
			};
			const points = Array.from({ length: 14 }, (_, i) => {
				const angle = (i / 14) * Math.PI * 2;
				const radius = size * (0.5 + random() * 0.32);
				return { x: x + Math.cos(angle) * radius * 1.2, y: y + Math.sin(angle) * radius * 0.85 };
			});

			ctx.save();
			ctx.fillStyle = "#0b0a08eb";
			ctx.beginPath();
			ctx.moveTo((points[0].x + points[13].x) / 2, (points[0].y + points[13].y) / 2);
			points.forEach((point, i) => {
				const next = points[(i + 1) % points.length];
				ctx.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
			});
			ctx.fill();

			for (let i = 0; i < 4; i++) {
				const angle = random() * Math.PI * 2;
				const spread = size * (0.95 + random() * 0.3);
				ctx.beginPath();
				ctx.arc(x + Math.cos(angle) * spread * 1.2, y + Math.sin(angle) * spread * 0.85, 1.5 + random() * 2.5, 0, Math.PI * 2);
				ctx.fill();
			}

			const shine = ctx.createRadialGradient(x - size * 0.2, y - size * 0.18, 1, x - size * 0.2, y - size * 0.18, size * 0.35);
			shine.addColorStop(0, "#ffffff40");
			shine.addColorStop(0.5, "#7a6aa022");
			shine.addColorStop(1, "#ffffff00");
			ctx.fillStyle = shine;
			ctx.beginPath();
			ctx.ellipse(x - size * 0.2, y - size * 0.18, size * 0.35, size * 0.18, -0.3, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		});
	}

	private drawBuildArea(ctx: CanvasRenderingContext2D) {
		ctx.fillStyle = "#ffffff18";

		for (let r = 0; r < this.rows; r++) {
			for (let c = 0; c < this.cols; c++) {
				if (this.buildings.some((b) => b.player === HUMAN && Math.max(Math.abs(b.col - c), Math.abs(b.row - r)) <= BUILD_RADIUS)) {
					ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
				}
			}
		}
	}

	private drawBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, value: number, color: string) {
		ctx.fillStyle = "#000000aa";
		ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
		ctx.fillStyle = color;
		ctx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, value)), 4);
	}

	private drawBuilding(ctx: CanvasRenderingContext2D, b: Building) {
		if (b.player !== HUMAN && !this.isExploredByHuman(b.col, b.row)) {
			return;
		}

		const index = BUILDINGS.indexOf(b.type);
		const size = CELL * 2 + 20;
		const x = b.col * CELL - 10;
		const y = b.row * CELL - 18;
		const isSelected = b.id === this.selectedId;

		ctx.save();
		ctx.fillStyle = `${COLORS[b.player]}55`;
		ctx.strokeStyle = isSelected ? "#ffffff" : COLORS[b.player];
		ctx.lineWidth = isSelected ? 3 : 2;
		ctx.beginPath();
		ctx.ellipse((b.col + 1) * CELL, (b.row + 1.55) * CELL, CELL * 1.05, CELL * 0.45, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();

		ctx.globalAlpha = b.progress < 1 ? 0.35 + b.progress * 0.5 : 1;

		if (this.images.buildingAnimations) {
			const frame = b.progress < 1 ? 0 : Math.floor(this.time * 8 + b.id * 5) % BUILDING_FRAMES;
			ctx.drawImage(this.images.buildingAnimations, frame * BUILDING_FRAME, index * BUILDING_FRAME, BUILDING_FRAME, BUILDING_FRAME, x, y, size, size);

			if (this.images.flags && b.type === "headquarters") {
				const row = NATIONS.indexOf(this.players[b.player].nation);
				ctx.drawImage(
					this.images.flags,
					frame * FLAG_FRAME,
					row * FLAG_FRAME,
					FLAG_FRAME,
					FLAG_FRAME,
					x + size * 0.65,
					y + size * 0.1375,
					size * 0.15,
					size * 0.15,
				);
			}
		} else {
			ctx.drawImage(this.images.buildings, index * BUILDING_FRAME, 0, BUILDING_FRAME, BUILDING_FRAME, x, y, size, size);
		}

		ctx.globalAlpha = 1;

		if (b.progress < 1) {
			this.drawBar(ctx, (b.col + 1) * CELL, b.row * CELL - 12, CELL * 1.4, b.progress, "#ffd34d");
		} else if (b.hp < b.maxHp || isSelected) {
			this.drawBar(ctx, (b.col + 1) * CELL, b.row * CELL - 12, CELL * 1.4, b.hp / b.maxHp, b.hp / b.maxHp > 0.5 ? "#5dff5d" : "#ff5d5d");
		}

		if (b.queue.length > 0) {
			this.drawBar(ctx, (b.col + 1) * CELL, b.row * CELL - 4, CELL * 1.4, b.queueTime / ROLE_STATS[b.queue[0]].time, "#6ad1ff");
		}

		ctx.restore();
	}

	private isAnimatedVehicle(u: Unit) {
		const index = ROLES.indexOf(u.role);
		return !!this.images.directions[u.player] && index >= ANIMATION_ROLES && index < DIRECTION_ROLES;
	}

	private drawUnit(ctx: CanvasRenderingContext2D, u: Unit) {
		const size = u.stats.size;
		const isAir = u.stats.domain === "air";
		const lift = isAir ? 22 : 0;
		const isSelected = this.selectedUnits.has(u.id) || this.selectedId === u.id;
		const sheet = this.images.armies[u.player];
		const index = ROLES.indexOf(u.role);

		ctx.save();

		ctx.fillStyle = isAir ? "#00000040" : "#00000055";
		ctx.beginPath();
		ctx.ellipse(u.x + (isAir ? 14 : 0), u.y + size * 0.3 + (isAir ? 10 : 0), size * 0.38, size * 0.13, 0, 0, Math.PI * 2);
		ctx.fill();

		ctx.strokeStyle = isSelected ? "#ffffff" : COLORS[u.player];
		ctx.lineWidth = isSelected ? 2.5 : 1.5;
		ctx.beginPath();
		ctx.ellipse(u.x, u.y + size * 0.3, size * 0.42, size * 0.16, 0, 0, Math.PI * 2);
		ctx.stroke();

		ctx.translate(u.x, u.y - lift);

		if (isAir) {
			ctx.rotate(Math.sin(u.heading) * 0.35 * u.facing);
		}

		const directions = this.images.directions[u.player];
		const animations = this.images.animations[u.player];
		const sector = (((Math.round(u.heading / (Math.PI / 4)) % 8) + 8) % 8) as keyof typeof DIRECTION_FRAMES;
		const [column, flip] = DIRECTION_FRAMES[sector];

		if (animations && index < ANIMATION_ROLES) {
			const frame = u.fireTime < 0.25 ? 4 : u.moving < 0.15 ? Math.floor(u.walk / 7) % 4 : 1;
			ctx.scale(flip, 1);
			ctx.drawImage(animations, frame * ARMY_FRAME, (index * 5 + column) * ARMY_FRAME, ARMY_FRAME, ARMY_FRAME, -size / 2, -size / 2, size, size);
		} else if (directions && index < DIRECTION_ROLES) {
			const recoil = Math.max(0, 1 - u.fireTime / 0.15) * 5;
			ctx.translate(-Math.cos(u.heading) * recoil, -Math.sin(u.heading) * recoil * 0.6);
			ctx.save();
			ctx.scale(flip, 1);
			ctx.drawImage(directions, column * ARMY_FRAME, index * ARMY_FRAME, ARMY_FRAME, ARMY_FRAME, -size / 2, -size / 2, size, size);
			ctx.restore();

			if (u.fireTime < 0.08) {
				const fx = Math.cos(u.heading) * size * 0.5;
				const fy = Math.sin(u.heading) * size * 0.32 - size * 0.08;
				const flash = ctx.createRadialGradient(fx, fy, 0, fx, fy, size * 0.18);
				flash.addColorStop(0, "#fffbe0");
				flash.addColorStop(0.4, "#ffc23aee");
				flash.addColorStop(1, "#ff6a0000");
				ctx.fillStyle = flash;
				ctx.beginPath();
				ctx.arc(fx, fy, size * 0.18, 0, Math.PI * 2);
				ctx.fill();
			}
		} else {
			ctx.scale(u.facing, 1);
			ctx.globalAlpha = u.role === "submarine" ? 0.75 : 1;
			ctx.drawImage(sheet, index * ARMY_FRAME, 0, ARMY_FRAME, ARMY_FRAME, -size / 2, -size / 2, size, size);
		}
		ctx.restore();

		if (u.hp < u.stats.hp || isSelected) {
			this.drawBar(ctx, u.x, u.y - lift - size / 2 - 4, Math.max(26, size * 0.6), u.hp / u.stats.hp, u.hp / u.stats.hp > 0.5 ? "#5dff5d" : "#ff5d5d");
		}
	}

	private drawProjectiles(ctx: CanvasRenderingContext2D) {
		this.projectiles.forEach((p) => {
			const k = Math.min(1, p.t / p.duration);
			const x = p.sx + (p.tx - p.sx) * k;
			let y = p.sy + (p.ty - p.sy) * k;

			if (!this.isVisibleToHuman(x, y) && !this.isVisibleToHuman(p.sx, p.sy)) {
				return;
			}

			ctx.save();

			if (p.weapon.shot === "bullet") {
				const k0 = Math.max(0, k - 0.25);
				ctx.strokeStyle = "#ffe27a";
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.moveTo(p.sx + (p.tx - p.sx) * k0, p.sy + (p.ty - p.sy) * k0);
				ctx.lineTo(x, y);
				ctx.stroke();
			} else if (p.weapon.shot === "shell") {
				y -= Math.sin(k * Math.PI) * Math.min(80, distance(p.sx, p.sy, p.tx, p.ty) * 0.25);
				ctx.fillStyle = "#2a2a2a";
				ctx.beginPath();
				ctx.arc(x, y, 3.5, 0, Math.PI * 2);
				ctx.fill();
			} else if (p.weapon.shot === "missile") {
				ctx.strokeStyle = "#ffffffaa";
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.moveTo(p.sx + (p.tx - p.sx) * Math.max(0, k - 0.3), p.sy + (p.ty - p.sy) * Math.max(0, k - 0.3));
				ctx.lineTo(x, y);
				ctx.stroke();
				ctx.fillStyle = "#ff9a3c";
				ctx.beginPath();
				ctx.arc(x, y, 3, 0, Math.PI * 2);
				ctx.fill();
			} else if (p.weapon.shot === "torpedo") {
				ctx.strokeStyle = "#e8f6ffcc";
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.moveTo(p.sx + (p.tx - p.sx) * Math.max(0, k - 0.4), p.sy + (p.ty - p.sy) * Math.max(0, k - 0.4));
				ctx.lineTo(x, y);
				ctx.stroke();
			} else {
				ctx.fillStyle = "#1d1d1d";
				ctx.beginPath();
				ctx.ellipse(p.tx, p.ty - 22 * (1 - k), 4 + k * 2, 7 - k * 2, 0, 0, Math.PI * 2);
				ctx.fill();
			}

			ctx.restore();
		});
	}

	private drawEffects(ctx: CanvasRenderingContext2D) {
		this.effects.forEach((e) => {
			if (!this.isVisibleToHuman(e.x, e.y)) {
				return;
			}

			if (e.kind === "big") {
				const frame = Math.min(36, Math.floor(e.t * 30));
				ctx.drawImage(
					this.images.explosionBig,
					(frame % 8) * 128,
					Math.floor(frame / 8) * 128,
					128,
					128,
					e.x - e.size / 2,
					e.y - e.size / 2 - e.size * 0.2,
					e.size,
					e.size,
				);
			} else {
				const frame = Math.min(4, Math.floor(e.t * 10));
				ctx.drawImage(this.images.explosionSmall, frame * 128, 0, 128, 128, e.x - e.size / 2, e.y - e.size / 2, e.size, e.size);
			}
		});
	}

	private drawMarker(ctx: CanvasRenderingContext2D) {
		if (!this.marker) {
			return;
		}

		ctx.save();
		ctx.globalAlpha = 1 - this.marker.t / 0.8;
		ctx.strokeStyle = this.marker.color;
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.ellipse(this.marker.x, this.marker.y, 10 + this.marker.t * 30, 5 + this.marker.t * 15, 0, 0, Math.PI * 2);
		ctx.stroke();
		ctx.restore();
	}

	private drawPlacement(ctx: CanvasRenderingContext2D) {
		if (!this.placing || !this.hover) {
			return;
		}

		const col = toCell(this.hover.x) - (this.hover.x % CELL < CELL / 2 ? 1 : 0);
		const row = toCell(this.hover.y) - (this.hover.y % CELL < CELL / 2 ? 1 : 0);
		const isValid = this.canPlace(HUMAN, this.placing, col, row);

		ctx.save();
		ctx.fillStyle = isValid ? "#4dff4d55" : "#ff4d4d55";
		ctx.fillRect(col * CELL, row * CELL, CELL * 2, CELL * 2);
		ctx.globalAlpha = 0.6;
		ctx.drawImage(
			this.images.buildings,
			BUILDINGS.indexOf(this.placing) * BUILDING_FRAME,
			0,
			BUILDING_FRAME,
			BUILDING_FRAME,
			col * CELL - 10,
			row * CELL - 18,
			CELL * 2 + 20,
			CELL * 2 + 20,
		);
		ctx.restore();
	}

	private drawBox(ctx: CanvasRenderingContext2D) {
		if (this.drag !== "box") {
			return;
		}

		const pointer = [...this.pointers.values()][0];

		if (!pointer) {
			return;
		}

		ctx.strokeStyle = "#7dff7d";
		ctx.fillStyle = "#7dff7d22";
		ctx.lineWidth = 1.5;
		ctx.fillRect(pointer.sx, pointer.sy, pointer.x - pointer.sx, pointer.y - pointer.sy);
		ctx.strokeRect(pointer.sx, pointer.sy, pointer.x - pointer.sx, pointer.y - pointer.sy);
	}

	private drawMinimap(ctx: CanvasRenderingContext2D) {
		const x = 8;
		const y = 8;
		const sx = this.minimapWidth / this.worldWidth;
		const sy = this.minimapHeight / this.worldHeight;

		ctx.save();
		ctx.fillStyle = "#000000aa";
		ctx.fillRect(x - 3, y - 3, this.minimapWidth + 6, this.minimapHeight + 6);
		if (this.minimap) {
			ctx.drawImage(this.minimap, x, y, this.minimapWidth, this.minimapHeight);
		}

		this.buildings.forEach((b) => {
			if (b.player === HUMAN || this.isExploredByHuman(b.col, b.row)) {
				ctx.fillStyle = COLORS[b.player];
				ctx.fillRect(x + b.col * CELL * sx, y + b.row * CELL * sy, CELL * 2 * sx, CELL * 2 * sy);
			}
		});

		this.units.forEach((u) => {
			if (u.player === HUMAN || this.isVisibleToHuman(u.x, u.y)) {
				ctx.fillStyle = COLORS[u.player];
				ctx.fillRect(x + u.x * sx - 1.5, y + u.y * sy - 1.5, 3, 3);
			}
		});

		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(this.fogCanvas, x, y, this.minimapWidth, this.minimapHeight);

		ctx.strokeStyle = "#ffffff";
		ctx.lineWidth = 1;
		ctx.strokeRect(x + this.cam.x * sx, y + this.cam.y * sy, (this.viewWidth / this.cam.zoom) * sx, (this.viewHeight / this.cam.zoom) * sy);
		ctx.restore();
	}
}
