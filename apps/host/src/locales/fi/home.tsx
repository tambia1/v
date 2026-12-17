import type { Home } from "../types/home.types";

export const translation: Home = {
	languageName: "fi",

	all: {
		yes: "Joo",
		no: "Ei",
		ok: "OK",
		cancel: "Peruuttaa",
		areYouSure: "Oletko varma ?",
		error: "Tapahtui virhe, yritä myöhemmin uudelleen.",
	},

	splash: {
		title: "OS",
	},

	home: {
		title: "Koti",
		guest: "Vieras",
	},

	user: {
		title: "Käyttäjä",
		email: "Sähköposti",
		password: "Salasana",
		login: "Sisään",
		logout: "ulos",
		welcome: "Tervetuloa {{firstName}} {{lastName}}!",
		loading: "Ladataan käyttäjätietoja...",
		error: "Kirjautumisvirhe",
	},

	calculator: {
		title: "Laskin",
	},

	camera: {
		title: "Kamera",
	},

	nightVision: {
		title: "Yönäkö",
	},

	clock: {
		title: "Kello",
	},

	weather: {
		title: "Sää",
		loading: "Ladataan säätietoja...",
		error: "Säätietojen lataus epäonnistui",
		location: "Sijainti",
		temperature: "Lämpötila",
		feelsLike: "Tuntuu kuin",
		humidity: "Kosteus",
		windSpeed: "Tuulen nopeus",
		pressure: "Ilmanpaine",
		visibility: "Näkyvyys",
		uvIndex: "UV-indeksi",
		currentConditions: "Nykyiset olosuhteet",
		hourlyForecast: "Tuntikohtainen ennuste",
		locationError: "Sijaintia ei voida määrittää",
		locationPermissionDenied: "Sijaintilupa evätty",
	},

	notes: {
		title: "Huomautuksia",
		notes: "Huomautuksia",
		save: "Tallentaa",
	},

	stocks: {
		title: "Osakkeet",
		exchange: "Symboli: {{symbol}}",
	},

	chat: {
		title: "Puhua",
	},

	calendar: {
		title: "Kalenteri",
		today: "Tänään",
	},

	store: {
		title: "Kauppa",
		saveApp: "Tallenna sovellus työpöydälle?",
		alreadySaved: "Sovellus on jo työpöydällä.",
	},

	tetris: {
		title: "Tetris",
	},

	spin: {
		title: "Pyöritä",
		add: "Lisää Valinta",
		ready: "Valmis",
	},

	snake: {
		title: "Snake",
	},

	skyAce: {
		title: "Sky Ace",
		start: "Aloita",
		gameOver: "Peli ohi",
		help: "Lennä vetämällä tai nuolinäppäimillä. Väistä Kierre-painikkeella tai välilyönnillä.",
		score: "Pisteet",
		wave: "Aalto",
		lives: "Elämät",
		power: "Teho",
		roll: "Kierre",
	},
	streetFighterX: {
		title: "Street Fighter X",
		player: "Taistelijasi",
		opponent: "Vastustaja",
		random: "Satunnainen",
		play: "Pelaa",
		easy: "Helppo",
		normal: "Normaali",
		hard: "Vaikea",
		leftPunch: "Vasen lyönti",
		rightPunch: "Oikea lyönti",
		leftKick: "Vasen potku",
		rightKick: "Oikea potku",
		round: "Erä",
		fight: "Taistele!",
		ko: "Tyrmäys",
		timeUp: "Aika loppui",
		win: "Voitit",
		lose: "Hävisit",
		rematch: "Uusintaottelu",
		changeFighters: "Vaihda taistelijat",
	},

	ninja: {
		title: "Ninja",
	},

	clashRoyale: {
		title: "Clash Royale",
		start: "ALKAA",
		back: "TAKAISIN",
		loading: "LADATAAN...",
	},

	commander: {
		title: "Commander",
		start: "ALOITA",
		back: "TAKAISIN",
		loading: "LADATAAN...",
		chooseNation: "Valitse armeijasi",
		eras: { ww1: "Ensimmäinen maailmansota", ww2: "Toinen maailmansota", ww3: "Kolmas maailmansota" },
		nations: {
			usa: "Yhdysvallat",
			germany: "Saksa",
			gb: "Iso-Britannia",
			france: "Ranska",
			italy: "Italia",
			russia: "Venäjä",
			japan: "Japani",
			turkey: "Turkki",
			spain: "Espanja",
			china: "Kiina",
			korea: "Korea",
			adiga: "Adiga",
		},
		buildings: {
			headquarters: "Esikunta",
			barracks: "Kasarmi",
			factory: "Tehdas",
			airfield: "Lentokenttä",
			shipyard: "Telakka",
			oilDerrick: "Öljynporaamo",
			researchLab: "Tutkimuslaitos",
			bunker: "Bunkkeri",
			antiAirSite: "Ilmatorjunta",
		},
		tabs: { build: "Rakenna", infantry: "Jalkaväki", vehicles: "Ajoneuvot", air: "Ilma", navy: "Laivasto" },
		income: "+{{income}}/s",
		time: "{{minutes}}:{{seconds}}",
		sell: "Myy",
		army: "Koko armeija",
		box: "Aluevalinta",
		cancel: "Peruuta",
		place: "Napauta karttaa sijoittaaksesi: {{name}}",
		constructing: "Rakennetaan: {{name}}",
		enemy: "Vihollinen",
		units: "{{count}} yksikköä",
		victory: "Voitto!",
		defeat: "Tappio",
		playAgain: "Pelaa uudelleen",
		hint: "Napauta yksikköä valitaksesi sen, sitten karttaa liikkuaksesi tai vihollista hyökätäksesi. Vedä siirtääksesi, nipistä zoomataksesi.",
		regions: {
			canada: "Kanada",
			usa: "Yhdysvallat",
			southAmerica: "Etelä-Amerikka",
			gb: "Britannia",
			france: "Ranska",
			spain: "Espanja",
			germany: "Saksa",
			italy: "Italia",
			scandinavia: "Skandinavia",
			eastEurope: "Itä-Eurooppa",
			russia: "Venäjä",
			adiga: "Adiga",
			turkey: "Turkki",
			middleEast: "Lähi-itä",
			africa: "Afrikka",
			india: "Intia",
			china: "Kiina",
			korea: "Korea",
			japan: "Japani",
			oceania: "Oseania",
		},
		terrains: { farmland: "Viljelysmaa", forest: "Metsä", snow: "Lumi", jungle: "Viidakko", mountains: "Vuoristo", desert: "Aavikko" },
		chooseHome: "Napauta aluetta, josta sotaretkesi alkaa",
		attack: "Hyökkää",
		conquered: "Valloitettu {{count}}/{{total}}. Napauta punaista aluetta hyökätäksesi.",
		worldConquered: "Koko maailma on sinun!",
		newCampaign: "Uusi sotaretki",
		backToMap: "Takaisin kartalle",
		yours: "Omaa aluettasi",
		notNeighbor: "Valloita ensin naapurialue",
	},

	speed: {
		title: "Nopeus",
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
		title: "Lauta",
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
		talk: "Puhu",
		stopTalk: "Lopeta",
	},

	testEdit: {
		title: "Test\nEdit",
	},

	qrChat: {
		title: "QR Chat",
		subtitle: "Juttele lähellä olevien kanssa\nilman internetiä",
		yourName: "Nimesi",
		start: "Aloita",
		connect: "Yhdistä",
		holdPhones: "Pidä puhelimia vastakkain",
		looking: "Etsitään QR-koodia...",
		showReply: "Koodi löytyi, pidä paikallaan...",
		cameraError: "Kameraa tarvitaan toisen puhelimen koodin lukemiseen",
		tryAgain: "Yritä uudelleen",
		connectedTo: "Yhdistetty: {{name}}",
		connecting: "Yhdistetään...",
		peopleInChat: "Ihmisiä keskustelussa: {{count}}",
		openChat: "Avaa keskustelu",
		connectAnother: "Yhdistä toinen",
		people: "Ihmiset",
		empty: "Kukaan ei ole vielä yhteydessä",
		message: "Viesti",
		send: "Lähetä",
		you: "{{name}} (sinä)",
		thisDevice: "Tämä laite",
		direct: "Yhdistetty",
		relayed: "Muiden kautta",
	},
};
