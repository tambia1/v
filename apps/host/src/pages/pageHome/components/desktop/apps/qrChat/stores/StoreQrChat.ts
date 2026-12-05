import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { Network } from "../network/Network";
import type { Message, Person } from "../QrChat.types";

type Props = {
	name: string;
	network: Network | null;
	people: Person[];
	messages: Message[];
	start: (name: string) => void;
	stop: () => void;
};

const initialState = {
	name: "",
	network: null,
	people: [],
	messages: [],
};

export const StoreQrChat = create<Props>()(
	persist(
		(set, get) => ({
			...initialState,
			start: (name: string) => {
				const { network } = get();

				if (network) {
					network.setName(name);
					set({ name });
					return;
				}

				set({
					name,
					network: new Network({
						name,
						onPeople: (people) => set({ people }),
						onMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
					}),
				});
			},
			stop: () => {
				get().network?.close();
				set({ network: null, people: [], messages: [] });
			},
		}),
		{
			version: 1,
			name: "qrChat",
			storage: createJSONStorage(() => localStorage),
			partialize: ({ name }) => ({ name }),
		},
	),
);
