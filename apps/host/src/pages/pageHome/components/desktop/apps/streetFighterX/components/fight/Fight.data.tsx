import aboriginal1 from "../../assets/backgrounds/aboriginal-1.webp";
import aboriginal2 from "../../assets/backgrounds/aboriginal-2.webp";
import adyghe1 from "../../assets/backgrounds/adyghe-1.webp";
import adyghe2 from "../../assets/backgrounds/adyghe-2.webp";
import bavaria1 from "../../assets/backgrounds/bavaria-1.webp";
import bavaria2 from "../../assets/backgrounds/bavaria-2.webp";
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
import inuit1 from "../../assets/backgrounds/inuit-1.webp";
import inuit2 from "../../assets/backgrounds/inuit-2.webp";
import japan1 from "../../assets/backgrounds/japan-1.webp";
import japan2 from "../../assets/backgrounds/japan-2.webp";
import japan from "../../assets/backgrounds/japan.webp";
import kenya1 from "../../assets/backgrounds/kenya-1.webp";
import kenya2 from "../../assets/backgrounds/kenya-2.webp";
import kenya from "../../assets/backgrounds/kenya.webp";
import korea1 from "../../assets/backgrounds/korea-1.webp";
import korea2 from "../../assets/backgrounds/korea-2.webp";
import mexico1 from "../../assets/backgrounds/mexico-1.webp";
import mexico2 from "../../assets/backgrounds/mexico-2.webp";
import mongolia1 from "../../assets/backgrounds/mongolia-1.webp";
import mongolia2 from "../../assets/backgrounds/mongolia-2.webp";
import morocco1 from "../../assets/backgrounds/morocco-1.webp";
import morocco2 from "../../assets/backgrounds/morocco-2.webp";
import native1 from "../../assets/backgrounds/native-1.webp";
import native2 from "../../assets/backgrounds/native-2.webp";
import nigeria1 from "../../assets/backgrounds/nigeria-1.webp";
import nigeria2 from "../../assets/backgrounds/nigeria-2.webp";
import norway1 from "../../assets/backgrounds/norway-1.webp";
import norway2 from "../../assets/backgrounds/norway-2.webp";
import norway from "../../assets/backgrounds/norway.webp";
import peru1 from "../../assets/backgrounds/peru-1.webp";
import peru2 from "../../assets/backgrounds/peru-2.webp";
import russia1 from "../../assets/backgrounds/russia-1.webp";
import russia2 from "../../assets/backgrounds/russia-2.webp";
import samoa1 from "../../assets/backgrounds/samoa-1.webp";
import samoa2 from "../../assets/backgrounds/samoa-2.webp";
import scotland1 from "../../assets/backgrounds/scotland-1.webp";
import scotland2 from "../../assets/backgrounds/scotland-2.webp";
import spain1 from "../../assets/backgrounds/spain-1.webp";
import spain2 from "../../assets/backgrounds/spain-2.webp";
import thailand1 from "../../assets/backgrounds/thailand-1.webp";
import thailand2 from "../../assets/backgrounds/thailand-2.webp";
import turkey1 from "../../assets/backgrounds/turkey-1.webp";
import turkey2 from "../../assets/backgrounds/turkey-2.webp";
import usa1 from "../../assets/backgrounds/usa-1.webp";
import usa2 from "../../assets/backgrounds/usa-2.webp";
import vietnam1 from "../../assets/backgrounds/vietnam-1.webp";
import vietnam2 from "../../assets/backgrounds/vietnam-2.webp";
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
	peru: [peru1, peru2],
	norway: [norway1, norway2],
	kenya: [kenya1, kenya2],
	spain: [spain1, spain2],
	turkey: [turkey1, turkey2],
	samoa: [samoa1, samoa2],
	vietnam: [vietnam1, vietnam2],
	inuit: [inuit1, inuit2],
	bavaria: [bavaria1, bavaria2],
	aboriginal: [aboriginal1, aboriginal2],
	native: [native1, native2],
	adyghe: [adyghe1, adyghe2],
};
