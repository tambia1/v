export type EraType = "ww1" | "ww2" | "ww3";

export type NationType = "usa" | "germany" | "gb" | "france" | "italy" | "russia" | "japan" | "turkey" | "spain" | "china" | "korea" | "adiga";

export type TerrainType = "farmland" | "forest" | "snow" | "jungle" | "mountains" | "desert";

export type RegionType =
	| "canada"
	| "usa"
	| "southAmerica"
	| "gb"
	| "france"
	| "spain"
	| "germany"
	| "italy"
	| "scandinavia"
	| "eastEurope"
	| "russia"
	| "adiga"
	| "turkey"
	| "middleEast"
	| "africa"
	| "india"
	| "china"
	| "korea"
	| "japan"
	| "oceania";

export type MapSizeType = "small" | "medium" | "large";

export type WaterType = "coast" | "river" | "lakes";

export type BiomeType = "temperate" | "snow" | "jungle" | "desert";

export type Spot = { col: number; row: number };

export type GameMap = {
	cols: number;
	rows: number;
	cells: string[];
	bases: Spot[];
	oilSpots: Spot[];
	road: Spot[];
	seed: number;
};

export type Region = {
	x: number;
	y: number;
	terrain: TerrainType;
	size: MapSizeType;
	water: WaterType;
	army: NationType;
	neighbors: RegionType[];
};

export type RoleType =
	| "rifleman"
	| "antiTank"
	| "scout"
	| "apc"
	| "mediumTank"
	| "heavyTank"
	| "artillery"
	| "antiAir"
	| "fighter"
	| "bomber"
	| "destroyer"
	| "submarine";

export type BuildingType = "headquarters" | "barracks" | "factory" | "airfield" | "shipyard" | "oilDerrick" | "researchLab" | "bunker" | "antiAirSite";

export type ArmorType = "infantry" | "vehicle" | "air" | "ship" | "sub" | "building";

export type DomainType = "land" | "air" | "water";

export type WeaponStats = {
	range: number;
	minRange: number;
	damage: number;
	cooldown: number;
	splash: number;
	vs: Partial<Record<ArmorType, number>>;
	shot: "bullet" | "shell" | "missile" | "bomb" | "torpedo";
};

export type RoleStats = {
	hp: number;
	speed: number;
	sight: number;
	size: number;
	cost: number;
	time: number;
	armor: ArmorType;
	domain: DomainType;
	producer: BuildingType;
	requires: BuildingType[];
	weapon: WeaponStats;
};

export type BuildingStats = {
	hp: number;
	cost: number;
	time: number;
	sight: number;
	income: number;
	requires: BuildingType[];
	weapon: WeaponStats | null;
};

export type Order =
	| { type: "idle" }
	| { type: "move"; x: number; y: number }
	| { type: "attackMove"; x: number; y: number }
	| { type: "attack"; targetId: number };

export type BuildOption = {
	type: BuildingType;
	cost: number;
	isLocked: boolean;
	isAffordable: boolean;
};

export type TrainOption = {
	role: RoleType;
	name: string;
	cost: number;
	isLocked: boolean;
	isAffordable: boolean;
	queued: number;
	progress: number;
};

export type HudSelection =
	| { kind: "none" }
	| { kind: "units"; count: number; role: RoleType; name: string; hp: number; maxHp: number; isEnemy: boolean; nation: NationType }
	| { kind: "building"; type: BuildingType; hp: number; maxHp: number; isEnemy: boolean; isConstructing: boolean; progress: number };

export type HudState = {
	money: number;
	income: number;
	time: number;
	builds: BuildOption[];
	trains: TrainOption[];
	construction: { type: BuildingType; progress: number } | null;
	placing: BuildingType | null;
	selection: HudSelection;
	result: "win" | "lose" | null;
	unitsCount: number;
	enemyBuildings: number;
};
