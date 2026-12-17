import type { LanguageName } from "../i18n.types";

export type Home = {
	languageName: LanguageName;

	all: {
		yes: string;
		no: string;
		ok: string;
		cancel: string;
		areYouSure: string;
		error: string;
	};

	splash: {
		title: string;
	};

	home: {
		title: string;
		guest: string;
	};

	user: {
		title: string;
		email: string;
		password: string;
		login: string;
		logout: string;
		welcome: string;
		loading: string;
		error: string;
	};

	calculator: {
		title: string;
	};

	camera: {
		title: string;
	};

	nightVision: {
		title: string;
	};

	clock: {
		title: string;
	};

	weather: {
		title: string;
		loading: string;
		error: string;
		location: string;
		temperature: string;
		feelsLike: string;
		humidity: string;
		windSpeed: string;
		pressure: string;
		visibility: string;
		uvIndex: string;
		currentConditions: string;
		hourlyForecast: string;
		locationError: string;
		locationPermissionDenied: string;
	};

	notes: {
		title: string;
		notes: string;
		save: string;
	};

	stocks: {
		title: string;
		exchange: string;
	};

	chat: {
		title: string;
	};

	calendar: {
		title: string;
		today: string;
	};

	store: {
		title: string;
		saveApp: string;
		alreadySaved: string;
	};

	spin: {
		title: string;
		add: string;
		ready: string;
	};

	tetris: {
		title: string;
	};

	snake: {
		title: string;
	};

	skyAce: {
		title: string;
		start: string;
		gameOver: string;
		help: string;
		score: string;
		wave: string;
		lives: string;
		power: string;
		roll: string;
	};
	streetFighterX: {
		title: string;
		player: string;
		opponent: string;
		random: string;
		play: string;
		easy: string;
		normal: string;
		hard: string;
		leftPunch: string;
		rightPunch: string;
		leftKick: string;
		rightKick: string;
		round: string;
		fight: string;
		ko: string;
		timeUp: string;
		win: string;
		lose: string;
		rematch: string;
		changeFighters: string;
	};

	ninja: {
		title: string;
	};

	clashRoyale: {
		title: string;
		start: string;
		back: string;
		loading: string;
	};

	commander: {
		title: string;
		start: string;
		back: string;
		loading: string;
		chooseNation: string;
		eras: { ww1: string; ww2: string; ww3: string };
		nations: {
			usa: string;
			germany: string;
			gb: string;
			france: string;
			italy: string;
			russia: string;
			japan: string;
			turkey: string;
			spain: string;
			china: string;
			korea: string;
			adiga: string;
		};
		buildings: {
			headquarters: string;
			barracks: string;
			factory: string;
			airfield: string;
			shipyard: string;
			oilDerrick: string;
			researchLab: string;
			bunker: string;
			antiAirSite: string;
		};
		tabs: { build: string; infantry: string; vehicles: string; air: string; navy: string };
		income: string;
		time: string;
		sell: string;
		army: string;
		box: string;
		cancel: string;
		place: string;
		constructing: string;
		enemy: string;
		units: string;
		victory: string;
		defeat: string;
		playAgain: string;
		hint: string;
		regions: {
			canada: string;
			usa: string;
			southAmerica: string;
			gb: string;
			france: string;
			spain: string;
			germany: string;
			italy: string;
			scandinavia: string;
			eastEurope: string;
			russia: string;
			adiga: string;
			turkey: string;
			middleEast: string;
			africa: string;
			india: string;
			china: string;
			korea: string;
			japan: string;
			oceania: string;
		};
		terrains: { farmland: string; forest: string; snow: string; jungle: string; mountains: string; desert: string };
		chooseHome: string;
		attack: string;
		conquered: string;
		worldConquered: string;
		newCampaign: string;
		backToMap: string;
		yours: string;
		notNeighbor: string;
	};

	speed: {
		title: string;
	};

	chickenScream: {
		title: string;
	};

	chwazi: {
		title: string;
	};

	shush: {
		title: string;
	};

	emojiFace: {
		title: string;
	};

	smileClock: {
		title: string;
	};

	board: {
		title: string;
	};

	mfe1: {
		title: string;
	};

	mfe2: {
		title: string;
	};

	redis: {
		title: string;
		menu: {
			data: {
				title: string;
				dataCenter: string;
				dataAccess: string;
			};
			settings: {
				title: string;
				settings: string;
				reports: string;
				payments: string;
			};
			about: {
				title: string;
				support: string;
				about: string;
			};
		};
		database: {
			title: string;
		};
		subscription: {
			title: string;
		};
		create: {
			title: string;
		};
	};

	featureFlag: {
		title: string;
	};

	test: {
		title: string;
	};

	testShared: {
		title: string;
	};

	testTable: {
		title: string;
	};

	testTransition: {
		title: string;
	};

	testAnimation: {
		title: string;
	};

	testCube: {
		title: string;
	};

	testRedis: {
		title: string;
	};

	testTree: {
		title: string;
	};

	testMenu: {
		title: string;
	};

	testCounter: {
		title: string;
	};

	chatBot: {
		title: string;
		connect: string;
		disconnect: string;
		apiKeyPlaceholder: string;
		connectTitle: string;
		connectNote: string;
		placeholder: string;
		send: string;
		clear: string;
		emptyTitle: string;
		emptyNote: string;
		talk: string;
		stopTalk: string;
	};

	testEdit: {
		title: string;
	};

	qrChat: {
		title: string;
		subtitle: string;
		yourName: string;
		start: string;
		connect: string;
		holdPhones: string;
		looking: string;
		showReply: string;
		cameraError: string;
		tryAgain: string;
		connectedTo: string;
		connecting: string;
		peopleInChat: string;
		openChat: string;
		connectAnother: string;
		people: string;
		empty: string;
		message: string;
		send: string;
		you: string;
		thisDevice: string;
		direct: string;
		relayed: string;
	};
};
