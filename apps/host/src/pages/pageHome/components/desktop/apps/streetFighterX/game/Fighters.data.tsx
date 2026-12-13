import ahmed from "../assets/fighters/ahmed.png";
import ana from "../assets/fighters/ana.png";
import antonio from "../assets/fighters/antonio.png";
import aslan from "../assets/fighters/aslan.png";
import ayse from "../assets/fighters/ayse.png";
import baterdene from "../assets/fighters/baterdene.png";
import carmen from "../assets/fighters/carmen.png";
import eleni from "../assets/fighters/eleni.png";
import emeka from "../assets/fighters/emeka.png";
import fang from "../assets/fighters/fang.png";
import fatima from "../assets/fighters/fatima.png";
import giorgos from "../assets/fighters/giorgos.png";
import hiroshi from "../assets/fighters/hiroshi.png";
import ingrid from "../assets/fighters/ingrid.png";
import isla from "../assets/fighters/isla.png";
import ivan from "../assets/fighters/ivan.png";
import jack from "../assets/fighters/jack.png";
import jan from "../assets/fighters/jan.png";
import jarrah from "../assets/fighters/jarrah.png";
import joao from "../assets/fighters/joao.png";
import john from "../assets/fighters/john.png";
import jose from "../assets/fighters/jose.png";
import kamau from "../assets/fighters/kamau.png";
import kirra from "../assets/fighters/kirra.png";
import linh from "../assets/fighters/linh.png";
import luis from "../assets/fighters/luis.png";
import madina from "../assets/fighters/madina.png";
import malee from "../assets/fighters/malee.png";
import maria from "../assets/fighters/maria.png";
import mary from "../assets/fighters/mary.png";
import mehmet from "../assets/fighters/mehmet.png";
import mele from "../assets/fighters/mele.png";
import minh from "../assets/fighters/minh.png";
import minji from "../assets/fighters/minji.png";
import minjun from "../assets/fighters/minjun.png";
import mohamed from "../assets/fighters/mohamed.png";
import nanuq from "../assets/fighters/nanuq.png";
import natasha from "../assets/fighters/natasha.png";
import ngozi from "../assets/fighters/ngozi.png";
import nour from "../assets/fighters/nour.png";
import oyun from "../assets/fighters/oyun.png";
import panik from "../assets/fighters/panik.png";
import priya from "../assets/fighters/priya.png";
import rahul from "../assets/fighters/rahul.png";
import resi from "../assets/fighters/resi.png";
import rosa from "../assets/fighters/rosa.png";
import sepp from "../assets/fighters/sepp.png";
import sione from "../assets/fighters/sione.png";
import somchai from "../assets/fighters/somchai.png";
import takoda from "../assets/fighters/takoda.png";
import wanjiku from "../assets/fighters/wanjiku.png";
import wei from "../assets/fighters/wei.png";
import winona from "../assets/fighters/winona.png";
import yui from "../assets/fighters/yui.png";
import type { FighterData } from "./Game.types";

export const FIGHTERS: FighterData[] = [
	{ id: "hiroshi", name: "Hiroshi", image: hiroshi, speed: 180, power: 1 },
	{ id: "yui", name: "Yui", image: yui, speed: 200, power: 0.92 },
	{ id: "jack", name: "Jack", image: jack, speed: 145, power: 1.22 },
	{ id: "isla", name: "Isla", image: isla, speed: 195, power: 0.94 },
	{ id: "jose", name: "José", image: jose, speed: 175, power: 1.02 },
	{ id: "maria", name: "María", image: maria, speed: 200, power: 0.92 },
	{ id: "emeka", name: "Emeka", image: emeka, speed: 140, power: 1.25 },
	{ id: "ngozi", name: "Ngozi", image: ngozi, speed: 185, power: 0.98 },
	{ id: "rahul", name: "Rahul", image: rahul, speed: 175, power: 1.04 },
	{ id: "priya", name: "Priya", image: priya, speed: 205, power: 0.9 },
	{ id: "ivan", name: "Ivan", image: ivan, speed: 140, power: 1.25 },
	{ id: "natasha", name: "Natasha", image: natasha, speed: 190, power: 0.96 },
	{ id: "mohamed", name: "Mohamed", image: mohamed, speed: 175, power: 1 },
	{ id: "fatima", name: "Fatima", image: fatima, speed: 195, power: 0.94 },
	{ id: "wei", name: "Wei", image: wei, speed: 195, power: 0.96 },
	{ id: "fang", name: "Fang", image: fang, speed: 205, power: 0.9 },
	{ id: "joao", name: "João", image: joao, speed: 200, power: 0.95 },
	{ id: "ana", name: "Ana", image: ana, speed: 185, power: 0.96 },
	{ id: "baterdene", name: "Bat-Erdene", image: baterdene, speed: 145, power: 1.22 },
	{ id: "oyun", name: "Oyun", image: oyun, speed: 190, power: 0.97 },
	{ id: "minjun", name: "Minjun", image: minjun, speed: 185, power: 1 },
	{ id: "minji", name: "Minji", image: minji, speed: 200, power: 0.92 },
	{ id: "ahmed", name: "Ahmed", image: ahmed, speed: 170, power: 1.04 },
	{ id: "nour", name: "Nour", image: nour, speed: 195, power: 0.94 },
	{ id: "giorgos", name: "Giorgos", image: giorgos, speed: 180, power: 1.02 },
	{ id: "eleni", name: "Eleni", image: eleni, speed: 195, power: 0.94 },
	{ id: "john", name: "John", image: john, speed: 165, power: 1.1 },
	{ id: "mary", name: "Mary", image: mary, speed: 195, power: 0.95 },
	{ id: "somchai", name: "Somchai", image: somchai, speed: 195, power: 1 },
	{ id: "malee", name: "Malee", image: malee, speed: 200, power: 0.92 },
	{ id: "luis", name: "Luis", image: luis, speed: 175, power: 1.04 },
	{ id: "rosa", name: "Rosa", image: rosa, speed: 195, power: 0.94 },
	{ id: "jan", name: "Jan", image: jan, speed: 150, power: 1.18 },
	{ id: "ingrid", name: "Ingrid", image: ingrid, speed: 190, power: 0.97 },
	{ id: "kamau", name: "Kamau", image: kamau, speed: 185, power: 1.02 },
	{ id: "wanjiku", name: "Wanjiku", image: wanjiku, speed: 200, power: 0.93 },
	{ id: "antonio", name: "Antonio", image: antonio, speed: 185, power: 1 },
	{ id: "carmen", name: "Carmen", image: carmen, speed: 205, power: 0.9 },
	{ id: "mehmet", name: "Mehmet", image: mehmet, speed: 165, power: 1.1 },
	{ id: "ayse", name: "Ayşe", image: ayse, speed: 195, power: 0.94 },
	{ id: "sione", name: "Sione", image: sione, speed: 140, power: 1.25 },
	{ id: "mele", name: "Mele", image: mele, speed: 185, power: 0.98 },
	{ id: "minh", name: "Minh", image: minh, speed: 190, power: 0.98 },
	{ id: "linh", name: "Linh", image: linh, speed: 205, power: 0.9 },
	{ id: "nanuq", name: "Nanuq", image: nanuq, speed: 155, power: 1.15 },
	{ id: "panik", name: "Panik", image: panik, speed: 185, power: 0.98 },
	{ id: "sepp", name: "Sepp", image: sepp, speed: 160, power: 1.12 },
	{ id: "resi", name: "Resi", image: resi, speed: 195, power: 0.94 },
	{ id: "jarrah", name: "Jarrah", image: jarrah, speed: 180, power: 1.06 },
	{ id: "kirra", name: "Kirra", image: kirra, speed: 200, power: 0.93 },
	{ id: "takoda", name: "Takoda", image: takoda, speed: 185, power: 1.04 },
	{ id: "winona", name: "Winona", image: winona, speed: 200, power: 0.93 },
	{ id: "aslan", name: "Aslan", image: aslan, speed: 180, power: 1.04 },
	{ id: "madina", name: "Satanay", image: madina, speed: 195, power: 0.94 },
];
