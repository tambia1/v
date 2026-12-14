import brazil1 from "../../assets/backgrounds/brazil-1.webp";
import brazil2 from "../../assets/backgrounds/brazil-2.webp";
import brazil from "../../assets/backgrounds/brazil.webp";
import china1 from "../../assets/backgrounds/china-1.webp";
import china2 from "../../assets/backgrounds/china-2.webp";
import city from "../../assets/backgrounds/city.webp";
import egypt1 from "../../assets/backgrounds/egypt-1.webp";
import egypt2 from "../../assets/backgrounds/egypt-2.webp";
import egypt from "../../assets/backgrounds/egypt.webp";
import greece1 from "../../assets/backgrounds/greece-1.webp";
import greece2 from "../../assets/backgrounds/greece-2.webp";
import india1 from "../../assets/backgrounds/india-1.webp";
import india2 from "../../assets/backgrounds/india-2.webp";
import japan1 from "../../assets/backgrounds/japan-1.webp";
import japan2 from "../../assets/backgrounds/japan-2.webp";
import japan from "../../assets/backgrounds/japan.webp";
import kenya from "../../assets/backgrounds/kenya.webp";
import korea1 from "../../assets/backgrounds/korea-1.webp";
import korea2 from "../../assets/backgrounds/korea-2.webp";
import mexico1 from "../../assets/backgrounds/mexico-1.webp";
import mexico2 from "../../assets/backgrounds/mexico-2.webp";
import mongolia1 from "../../assets/backgrounds/mongolia-1.webp";
import mongolia2 from "../../assets/backgrounds/mongolia-2.webp";
import morocco1 from "../../assets/backgrounds/morocco-1.webp";
import morocco2 from "../../assets/backgrounds/morocco-2.webp";
import nigeria1 from "../../assets/backgrounds/nigeria-1.webp";
import nigeria2 from "../../assets/backgrounds/nigeria-2.webp";
import norway from "../../assets/backgrounds/norway.webp";
import russia1 from "../../assets/backgrounds/russia-1.webp";
import russia2 from "../../assets/backgrounds/russia-2.webp";
import scotland1 from "../../assets/backgrounds/scotland-1.webp";
import scotland2 from "../../assets/backgrounds/scotland-2.webp";
import thailand1 from "../../assets/backgrounds/thailand-1.webp";
import thailand2 from "../../assets/backgrounds/thailand-2.webp";
import usa1 from "../../assets/backgrounds/usa-1.webp";
import usa2 from "../../assets/backgrounds/usa-2.webp";
import type { Country } from "../../game/Game.types";

export const BACKGROUNDS = [city, japan, egypt, kenya, norway, brazil];

export const COUNTRY_BACKGROUNDS: Partial<Record<Country, string[]>> = {
	japan: [japan1, japan2],
	scotland: [scotland1, scotland2],
	mexico: [mexico1, mexico2],
	nigeria: [nigeria1, nigeria2],
	india: [india1, india2],
	russia: [russia1, russia2],
	morocco: [morocco1, morocco2],
	china: [china1, china2],
	brazil: [brazil1, brazil2],
	mongolia: [mongolia1, mongolia2],
	korea: [korea1, korea2],
	egypt: [egypt1, egypt2],
	greece: [greece1, greece2],
	usa: [usa1, usa2],
	thailand: [thailand1, thailand2],
};
