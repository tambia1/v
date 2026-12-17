import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { EraType, NationType, RegionType } from "../pages/game/Game.types";

type Campaign = {
	home: RegionType;
	army: NationType;
	owned: RegionType[];
};

type Props = {
	campaigns: Partial<Record<EraType, Campaign>>;
	start: (era: EraType, home: RegionType, army: NationType) => void;
	conquer: (era: EraType, region: RegionType) => void;
	reset: (era: EraType) => void;
};

const initialState = {
	campaigns: {},
};

export const StoreCampaign = create<Props>()(
	persist(
		(set) => ({
			...initialState,
			start: (era, home, army) => set((state) => ({ campaigns: { ...state.campaigns, [era]: { home, army, owned: [home] } } })),
			conquer: (era, region) =>
				set((state) => {
					const campaign = state.campaigns[era];

					if (!campaign || campaign.owned.includes(region)) {
						return state;
					}

					return { campaigns: { ...state.campaigns, [era]: { ...campaign, owned: [...campaign.owned, region] } } };
				}),
			reset: (era) =>
				set((state) => {
					const campaigns = { ...state.campaigns };
					delete campaigns[era];
					return { campaigns };
				}),
		}),
		{
			version: 1,
			name: "commanderCampaign",
			storage: createJSONStorage(() => localStorage),
		},
	),
);
