import { useEffect, useRef, useState } from "react";

import { Pairing } from "../network/Pairing";
import { StoreQrChat } from "../stores/StoreQrChat";

export const usePairing = () => {
	const network = StoreQrChat((state) => state.network);
	const pairingRef = useRef<Pairing | null>(null);
	const [code, setCode] = useState("");
	const [connectedId, setConnectedId] = useState("");

	useEffect(() => {
		if (!network) {
			return;
		}

		const pairing = new Pairing({ network, onCode: setCode, onConnected: setConnectedId });
		pairingRef.current = pairing;

		return () => {
			pairing.stop();
		};
	}, [network]);

	const start = () => {
		pairingRef.current?.start();
	};

	const scan = (text: string) => {
		pairingRef.current?.scan(text);
	};

	const reset = () => {
		setCode("");
		setConnectedId("");
	};

	return { code, connectedId, start, scan, reset };
};
