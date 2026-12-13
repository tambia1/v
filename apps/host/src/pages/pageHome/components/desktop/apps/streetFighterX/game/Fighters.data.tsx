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
	{ id: "hiroshi", name: "Hiroshi", country: "japan", image: hiroshi, speed: 180, power: 1 },
	{ id: "yui", name: "Yui", country: "japan", image: yui, speed: 200, power: 0.92 },
	{ id: "jack", name: "Jack", country: "scotland", image: jack, speed: 145, power: 1.22 },
	{ id: "isla", name: "Isla", country: "scotland", image: isla, speed: 195, power: 0.94 },
	{ id: "jose", name: "José", country: "mexico", image: jose, speed: 175, power: 1.02 },
	{ id: "maria", name: "María", country: "mexico", image: maria, speed: 200, power: 0.92 },
	{ id: "emeka", name: "Emeka", country: "nigeria", image: emeka, speed: 140, power: 1.25 },
	{ id: "ngozi", name: "Ngozi", country: "nigeria", image: ngozi, speed: 185, power: 0.98 },
	{ id: "rahul", name: "Rahul", country: "india", image: rahul, speed: 175, power: 1.04 },
	{ id: "priya", name: "Priya", country: "india", image: priya, speed: 205, power: 0.9 },
	{ id: "ivan", name: "Ivan", country: "russia", image: ivan, speed: 140, power: 1.25 },
	{ id: "natasha", name: "Natasha", country: "russia", image: natasha, speed: 190, power: 0.96 },
	{ id: "mohamed", name: "Mohamed", country: "morocco", image: mohamed, speed: 175, power: 1 },
	{ id: "fatima", name: "Fatima", country: "morocco", image: fatima, speed: 195, power: 0.94 },
	{ id: "wei", name: "Wei", country: "china", image: wei, speed: 195, power: 0.96 },
	{ id: "fang", name: "Fang", country: "china", image: fang, speed: 205, power: 0.9 },
	{ id: "joao", name: "João", country: "brazil", image: joao, speed: 200, power: 0.95 },
	{ id: "ana", name: "Ana", country: "brazil", image: ana, speed: 185, power: 0.96 },
	{ id: "baterdene", name: "Bat-Erdene", country: "mongolia", image: baterdene, speed: 145, power: 1.22 },
	{ id: "oyun", name: "Oyun", country: "mongolia", image: oyun, speed: 190, power: 0.97 },
	{ id: "minjun", name: "Minjun", country: "korea", image: minjun, speed: 185, power: 1 },
	{ id: "minji", name: "Minji", country: "korea", image: minji, speed: 200, power: 0.92 },
	{ id: "ahmed", name: "Ahmed", country: "egypt", image: ahmed, speed: 170, power: 1.04 },
	{ id: "nour", name: "Nour", country: "egypt", image: nour, speed: 195, power: 0.94 },
	{ id: "giorgos", name: "Giorgos", country: "greece", image: giorgos, speed: 180, power: 1.02 },
	{ id: "eleni", name: "Eleni", country: "greece", image: eleni, speed: 195, power: 0.94 },
	{ id: "john", name: "John", country: "usa", image: john, speed: 165, power: 1.1 },
	{ id: "mary", name: "Mary", country: "usa", image: mary, speed: 195, power: 0.95 },
	{ id: "somchai", name: "Somchai", country: "thailand", image: somchai, speed: 195, power: 1 },
	{ id: "malee", name: "Malee", country: "thailand", image: malee, speed: 200, power: 0.92 },
	{ id: "luis", name: "Luis", country: "peru", image: luis, speed: 175, power: 1.04 },
	{ id: "rosa", name: "Rosa", country: "peru", image: rosa, speed: 195, power: 0.94 },
	{ id: "jan", name: "Jan", country: "norway", image: jan, speed: 150, power: 1.18 },
	{ id: "ingrid", name: "Ingrid", country: "norway", image: ingrid, speed: 190, power: 0.97 },
	{ id: "kamau", name: "Kamau", country: "kenya", image: kamau, speed: 185, power: 1.02 },
	{ id: "wanjiku", name: "Wanjiku", country: "kenya", image: wanjiku, speed: 200, power: 0.93 },
	{ id: "antonio", name: "Antonio", country: "spain", image: antonio, speed: 185, power: 1 },
	{ id: "carmen", name: "Carmen", country: "spain", image: carmen, speed: 205, power: 0.9 },
	{ id: "mehmet", name: "Mehmet", country: "turkey", image: mehmet, speed: 165, power: 1.1 },
	{ id: "ayse", name: "Ayşe", country: "turkey", image: ayse, speed: 195, power: 0.94 },
	{ id: "sione", name: "Sione", country: "samoa", image: sione, speed: 140, power: 1.25 },
	{ id: "mele", name: "Mele", country: "samoa", image: mele, speed: 185, power: 0.98 },
	{ id: "minh", name: "Minh", country: "vietnam", image: minh, speed: 190, power: 0.98 },
	{ id: "linh", name: "Linh", country: "vietnam", image: linh, speed: 205, power: 0.9 },
	{ id: "nanuq", name: "Nanuq", country: "inuit", image: nanuq, speed: 155, power: 1.15 },
	{ id: "panik", name: "Panik", country: "inuit", image: panik, speed: 185, power: 0.98 },
	{ id: "sepp", name: "Sepp", country: "bavaria", image: sepp, speed: 160, power: 1.12 },
	{ id: "resi", name: "Resi", country: "bavaria", image: resi, speed: 195, power: 0.94 },
	{ id: "jarrah", name: "Jarrah", country: "aboriginal", image: jarrah, speed: 180, power: 1.06 },
	{ id: "kirra", name: "Kirra", country: "aboriginal", image: kirra, speed: 200, power: 0.93 },
	{ id: "takoda", name: "Takoda", country: "native", image: takoda, speed: 185, power: 1.04 },
	{ id: "winona", name: "Winona", country: "native", image: winona, speed: 200, power: 0.93 },
	{ id: "aslan", name: "Aslan", country: "adyghe", image: aslan, speed: 180, power: 1.04 },
	{ id: "madina", name: "Satanay", country: "adyghe", image: madina, speed: 195, power: 0.94 },
];
