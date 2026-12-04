import bruno from "../assets/fighters/bruno.png";
import ember from "../assets/fighters/ember.png";
import kade from "../assets/fighters/kade.png";
import mira from "../assets/fighters/mira.png";
import nadia from "../assets/fighters/nadia.png";
import nils from "../assets/fighters/nils.png";
import okoro from "../assets/fighters/okoro.png";
import ziggy from "../assets/fighters/ziggy.png";
import type { FighterData } from "./Game.types";

export const FIGHTERS: FighterData[] = [
	{ id: "ember", name: "Ember", image: ember, speed: 175, power: 1 },
	{ id: "nadia", name: "Nadia", image: nadia, speed: 205, power: 0.9 },
	{ id: "bruno", name: "Bruno", image: bruno, speed: 140, power: 1.25 },
	{ id: "ziggy", name: "Ziggy", image: ziggy, speed: 195, power: 0.95 },
	{ id: "mira", name: "Mira", image: mira, speed: 200, power: 0.92 },
	{ id: "kade", name: "Kade", image: kade, speed: 165, power: 1.08 },
	{ id: "nils", name: "Nils", image: nils, speed: 180, power: 1 },
	{ id: "okoro", name: "Okoro", image: okoro, speed: 150, power: 1.18 },
];
