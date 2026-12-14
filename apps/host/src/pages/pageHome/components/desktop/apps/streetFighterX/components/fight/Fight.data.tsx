import brazil from "../../assets/backgrounds/brazil.webp";
import city from "../../assets/backgrounds/city.webp";
import egypt from "../../assets/backgrounds/egypt.webp";
import india1 from "../../assets/backgrounds/india-1.webp";
import india2 from "../../assets/backgrounds/india-2.webp";
import japan1 from "../../assets/backgrounds/japan-1.webp";
import japan2 from "../../assets/backgrounds/japan-2.webp";
import japan from "../../assets/backgrounds/japan.webp";
import kenya from "../../assets/backgrounds/kenya.webp";
import mexico1 from "../../assets/backgrounds/mexico-1.webp";
import mexico2 from "../../assets/backgrounds/mexico-2.webp";
import nigeria1 from "../../assets/backgrounds/nigeria-1.webp";
import nigeria2 from "../../assets/backgrounds/nigeria-2.webp";
import norway from "../../assets/backgrounds/norway.webp";
import russia1 from "../../assets/backgrounds/russia-1.webp";
import scotland1 from "../../assets/backgrounds/scotland-1.webp";
import scotland2 from "../../assets/backgrounds/scotland-2.webp";
import type { Country } from "../../game/Game.types";

export const BACKGROUNDS = [city, japan, egypt, kenya, norway, brazil];

export const COUNTRY_BACKGROUNDS: Partial<Record<Country, string[]>> = {
	japan: [japan1, japan2],
	scotland: [scotland1, scotland2],
	mexico: [mexico1, mexico2],
	nigeria: [nigeria1, nigeria2],
	india: [india1, india2],
	russia: [russia1],
};
