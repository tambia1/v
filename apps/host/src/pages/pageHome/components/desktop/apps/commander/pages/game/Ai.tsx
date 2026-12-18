import type { Game, Unit } from "./Game";
import { BUILDING_STATS, CELL, ROLES } from "./Game.data";
import type { BuildingType, RoleType } from "./Game.types";
import { distance } from "./Game.utils";

const BUILD_ORDER: BuildingType[] = [
	"barracks",
	"oilDerrick",
	"factory",
	"oilDerrick",
	"bunker",
	"researchLab",
	"airfield",
	"antiAirSite",
	"shipyard",
	"oilDerrick",
	"bunker",
	"factory",
	"antiAirSite",
	"barracks",
];

const ROLE_WEIGHTS: Record<RoleType, number> = {
	rifleman: 3,
	antiTank: 3,
	scout: 1,
	apc: 2,
	mediumTank: 4,
	heavyTank: 3,
	artillery: 2,
	antiAir: 1,
	fighter: 2,
	bomber: 1,
	destroyer: 2,
	submarine: 1,
};

export class Ai {
	private game: Game;
	private player: number;
	private timer = 0;
	private waveSize = 6;
	private saving = 0;
	private nextRole: RoleType | null = null;
	private failed = new Set<number>();

	constructor(game: Game, player: number) {
		this.game = game;
		this.player = player;
	}

	public update(dt: number) {
		this.timer += dt;

		if (this.timer < 1) {
			return;
		}

		this.timer = 0;
		this.saving = this.build();
		this.train();
		this.defend();
		this.attack();
	}

	private build() {
		if (this.game.isConstructing(this.player)) {
			return 0;
		}

		const buildings = this.game.getBuildings(this.player);
		const counts = new Map<BuildingType, number>();
		const needed = new Map<BuildingType, number>();

		buildings.forEach((b) => counts.set(b.type, (counts.get(b.type) ?? 0) + 1));

		for (let i = 0; i < BUILD_ORDER.length; i++) {
			const type = BUILD_ORDER[i];
			needed.set(type, (needed.get(type) ?? 0) + 1);

			if ((counts.get(type) ?? 0) >= (needed.get(type) ?? 0) || this.failed.has(i)) {
				continue;
			}

			if (!this.game.isBuildingUnlocked(this.player, type)) {
				return 0;
			}

			if (this.game.getMoney(this.player) < BUILDING_STATS[type].cost) {
				return BUILDING_STATS[type].cost;
			}

			const spot = this.findSpot(type);

			if (!spot) {
				this.failed.add(i);
				continue;
			}

			this.game.placeBuilding(this.player, type, spot.col, spot.row);
			return 0;
		}

		return 0;
	}

	private findSpot(type: BuildingType) {
		const buildings = this.game.getBuildings(this.player);
		const hq = buildings.find((b) => b.type === "headquarters") ?? buildings[0];

		if (!hq) {
			return null;
		}

		if (type === "oilDerrick") {
			const spots = this.game
				.getOilSpots()
				.filter((s) => this.game.canPlace(this.player, type, s.col, s.row))
				.sort((a, b) => distance(a.col, a.row, hq.col, hq.row) - distance(b.col, b.row, hq.col, hq.row));
			return spots[0] ?? null;
		}

		const options: { col: number; row: number; score: number }[] = [];

		const { cols, rows } = this.game.getSize();

		for (let row = 0; row < rows - 1; row++) {
			for (let col = 0; col < cols - 1; col++) {
				if (this.game.canPlace(this.player, type, col, row)) {
					const d = distance(col, row, hq.col, hq.row);
					const isDefense = type === "bunker" || type === "antiAirSite";
					options.push({ col, row, score: (isDefense ? Math.abs(d - 5) : d) + Math.random() * 2 + (col % 3 === 0 || row % 3 === 0 ? 0 : 3) });
				}
			}
		}

		return options.sort((a, b) => a.score - b.score)[0] ?? null;
	}

	private train() {
		const army = this.game.getUnits(this.player).length;
		const reserve = army < 6 ? 0 : this.saving;
		const available = ROLES.filter((role) => this.game.isRoleUnlocked(this.player, role));

		if (available.length === 0) {
			return;
		}

		for (let i = 0; i < 3; i++) {
			if (!this.nextRole || !available.includes(this.nextRole)) {
				const total = available.reduce((sum, role) => sum + ROLE_WEIGHTS[role], 0);
				let pick = Math.random() * total;
				this.nextRole = available.find((r) => (pick -= ROLE_WEIGHTS[r]) <= 0) ?? available[0];
			}

			if (this.game.getMoney(this.player) - this.game.getRoleCost(this.nextRole) < reserve) {
				return;
			}

			const queued = this.game.getBuildings(this.player).reduce((sum, b) => sum + b.queue.length, 0);

			if (queued >= 4 || !this.game.train(this.player, this.nextRole)) {
				return;
			}

			this.nextRole = null;
		}
	}

	private defend() {
		const attacked = this.game.getBuildings(this.player).find((b) => b.hp < b.maxHp * 0.95 && b.hitTime > 0 && b.progress >= 1);

		if (!attacked) {
			return;
		}

		const center = { x: (attacked.col + 1) * CELL, y: (attacked.row + 1) * CELL };
		const idle = this.game
			.getUnits(this.player)
			.filter((u) => u.order.type === "idle" && u.stats.domain !== "water" && distance(u.x, u.y, center.x, center.y) < CELL * 14);

		this.game.command(idle, { type: "attackMove", x: center.x, y: center.y });
		attacked.hitTime = -100;
	}

	private attack() {
		if (this.game.getTime() < 180) {
			return;
		}

		const army = this.game.getUnits(this.player).filter((u) => u.order.type === "idle");

		if (army.length < this.waveSize) {
			return;
		}

		const target = this.game.getEnemyBase(this.player);

		if (!target) {
			return;
		}

		const ships: Unit[] = army.filter((u) => u.stats.domain === "water");
		const others = army.filter((u) => u.stats.domain !== "water");

		this.game.command(others, { type: "attackMove", x: target.x, y: target.y });

		const water = this.game.getNearestWater(target.x, target.y);

		if (water) {
			this.game.command(ships, { type: "attackMove", x: water.x, y: water.y });
		}

		this.waveSize = Math.min(18, this.waveSize + 2);
	}
}
