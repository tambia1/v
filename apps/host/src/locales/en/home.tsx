import type { Home } from "../types/home.types";

export const translation: Home = {
	languageName: "en",

	all: {
		yes: "Yes",
		no: "No",
		ok: "OK",
		cancel: "Cancel",
		areYouSure: "Are you sure ?",
		error: "An error has occurred, please try again later.",
	},

	splash: {
		title: "OS",
	},

	home: {
		title: "Applications",
		guest: "Guest",
	},

	user: {
		title: "User",
		email: "Email",
		password: "Password",
		login: "Login",
		logout: "Logout",
		welcome: "Welcome {{firstName}} {{lastName}}!",
		loading: "Loading user data...",
		error: "Login error",
	},

	calculator: {
		title: "Calculator",
	},

	camera: {
		title: "Camera",
	},

	nightVision: {
		title: "Night Vision",
	},

	clock: {
		title: "Clock",
	},

	weather: {
		title: "Weather",
		loading: "Loading weather data...",
		error: "Failed to load weather data",
		location: "Location",
		temperature: "Temperature",
		feelsLike: "Feels like",
		humidity: "Humidity",
		windSpeed: "Wind Speed",
		pressure: "Pressure",
		visibility: "Visibility",
		uvIndex: "UV Index",
		currentConditions: "Current Conditions",
		hourlyForecast: "Hourly Forecast",
		locationError: "Unable to get your location",
		locationPermissionDenied: "Location permission denied",
	},

	notes: {
		title: "Notes",
		notes: "Notes",
		save: "Save",
	},

	tetris: {
		title: "Tetris",
	},

	stocks: {
		title: "Stocks",
		exchange: "Exchange: {{exchange}}",
	},

	chat: {
		title: "Chat",
	},

	calendar: {
		title: "Calendar",
		today: "Today",
	},

	store: {
		title: "Store",
		saveApp: "Save application to desktop?",
		alreadySaved: "Application is already on dektop.",
	},

	spin: {
		title: "Spin",
		add: "Add Choice",
		ready: "Ready",
	},

	snake: {
		title: "Snake",
	},

	skyAce: {
		title: "Sky Ace",
		start: "Start",
		gameOver: "Game Over",
		help: "Drag or use the arrow keys to fly. Press Roll or Space to dodge.",
		score: "Score",
		wave: "Wave",
		lives: "Lives",
		power: "Power",
		roll: "Roll",
	},
	streetFighterX: {
		title: "Street Fighter X",
		player: "Your fighter",
		opponent: "Opponent",
		random: "Random opponent",
		play: "Play",
		easy: "Easy",
		normal: "Normal",
		hard: "Hard",
		leftPunch: "Left punch",
		rightPunch: "Right punch",
		leftKick: "Left kick",
		rightKick: "Right kick",
		round: "Round",
		fight: "Fight!",
		ko: "K.O.",
		timeUp: "Time up",
		win: "You win",
		lose: "You lose",
		rematch: "Rematch",
		changeFighters: "Change fighters",
	},

	ninja: {
		title: "Ninja",
	},

	clashRoyale: {
		title: "Clash Royale",
		start: "START",
		back: "BACK",
		loading: "LOADING...",
	},

	commander: {
		title: "Commander",
		start: "START",
		back: "BACK",
		loading: "LOADING...",
		chooseNation: "Choose your army",
		eras: { ww1: "World War I", ww2: "World War II", ww3: "World War III" },
		nations: {
			usa: "USA",
			germany: "Germany",
			gb: "Great Britain",
			france: "France",
			italy: "Italy",
			russia: "Russia",
			japan: "Japan",
			turkey: "Turkey",
			spain: "Spain",
			china: "China",
			korea: "Korea",
			adiga: "Adiga",
		},
		buildings: {
			headquarters: "Headquarters",
			barracks: "Barracks",
			factory: "Factory",
			airfield: "Airfield",
			shipyard: "Shipyard",
			oilDerrick: "Oil Derrick",
			researchLab: "Research Lab",
			bunker: "Bunker",
			antiAirSite: "Air Defense",
		},
		tabs: { build: "Build", infantry: "Infantry", vehicles: "Vehicles", air: "Air", navy: "Navy" },
		income: "+{{income}}/s",
		time: "{{minutes}}:{{seconds}}",
		sell: "Sell",
		army: "All army",
		box: "Box select",
		cancel: "Cancel",
		place: "Tap the map to place {{name}}",
		constructing: "Building {{name}}",
		enemy: "Enemy",
		units: "{{count}} units",
		victory: "Victory!",
		defeat: "Defeat",
		playAgain: "Play again",
		hint: "Tap a unit to select it, then tap the map to move or an enemy to attack. Drag to pan, pinch to zoom.",
		regions: {
			canada: "Canada",
			usa: "USA",
			southAmerica: "South America",
			gb: "Britain",
			france: "France",
			spain: "Spain",
			germany: "Germany",
			italy: "Italy",
			scandinavia: "Scandinavia",
			eastEurope: "Eastern Europe",
			russia: "Russia",
			adiga: "Adiga",
			turkey: "Turkey",
			middleEast: "Middle East",
			africa: "Africa",
			india: "India",
			china: "China",
			korea: "Korea",
			japan: "Japan",
			oceania: "Oceania",
		},
		terrains: { farmland: "Farmland", forest: "Forest", snow: "Snow", jungle: "Jungle", mountains: "Mountains", desert: "Desert" },
		chooseHome: "Tap the region where your campaign begins",
		attack: "Attack",
		conquered: "Conquered {{count}} of {{total}}. Tap a red region to attack.",
		worldConquered: "The whole world is yours!",
		newCampaign: "New campaign",
		backToMap: "Back to map",
		yours: "Your land",
		notNeighbor: "Conquer a neighbouring region first",
	},

	speed: {
		title: "Speed",
	},

	chickenScream: {
		title: "Chicken Scream",
	},

	chwazi: {
		title: "Chwazi",
	},

	shush: {
		title: "Shush",
	},

	emojiFace: {
		title: "Emoji Face",
	},

	smileClock: {
		title: "Smile Clock",
	},

	board: {
		title: "Board",
	},

	mfe1: {
		title: "Micro Frontend 1",
	},

	mfe2: {
		title: "Micro Frontend 2",
	},

	redis: {
		title: "Redis",
		menu: {
			data: {
				title: "Data",
				dataCenter: "Data Center",
				dataAccess: "Data Access",
			},
			settings: {
				title: "Settings",
				settings: "Settings",
				reports: "Reports",
				payments: "Payments",
			},
			about: {
				title: "About",
				support: "Support",
				about: "About",
			},
		},
		database: {
			title: "Database",
		},
		subscription: {
			title: "Subscription",
		},
		create: {
			title: "Create",
		},
	},

	featureFlag: {
		title: "Feature Flag",
	},

	test: {
		title: "Test",
	},

	testShared: {
		title: "Test Shared",
	},

	testTable: {
		title: "Test\nTable",
	},

	testTransition: {
		title: "Test\nTransition",
	},

	testAnimation: {
		title: "Test\nAnimation",
	},

	testCube: {
		title: "Test\nCube",
	},

	testRedis: {
		title: "Test\nRedis",
	},

	testTree: {
		title: "Test\nTree",
	},

	testMenu: {
		title: "Test\nMenu",
	},

	testCounter: {
		title: "Test\nCounter",
	},

	chatBot: {
		title: "ChatBot",
		connect: "Connect",
		disconnect: "Disconnect",
		apiKeyPlaceholder: "Gemini API key",
		connectTitle: "Connect to Gemini",
		connectNote: "Paste your API key from aistudio.google.com",
		placeholder: "Ask me anything...",
		send: "Send",
		clear: "Clear",
		emptyTitle: "Start a conversation",
		emptyNote: "Ask me anything!",
		talk: "Talk",
		stopTalk: "Stop",
	},

	testEdit: {
		title: "Test\nEdit",
	},

	qrChat: {
		title: "QR Chat",
		subtitle: "Chat with people nearby,\nno internet needed",
		yourName: "Your name",
		start: "Start",
		connect: "Connect",
		holdPhones: "Hold the phones face to face",
		looking: "Looking for a QR code...",
		showReply: "Code found, keep holding...",
		cameraError: "The camera is needed to read the other phone's code",
		tryAgain: "Try again",
		connectedTo: "Connected to {{name}}",
		connecting: "Connecting...",
		peopleInChat: "People in this chat: {{count}}",
		openChat: "Open chat",
		connectAnother: "Connect another",
		people: "People",
		empty: "No one is connected yet",
		message: "Message",
		send: "Send",
		you: "{{name}} (you)",
		thisDevice: "This device",
		direct: "Connected",
		relayed: "Through others",
	},
};
