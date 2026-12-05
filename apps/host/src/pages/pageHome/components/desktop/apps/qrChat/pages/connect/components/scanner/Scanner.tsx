import jsQR from "jsqr";
import { useEffect, useEffectEvent, useRef } from "react";

import * as S from "./Scanner.styles";

const SCAN_INTERVAL = 200;

type Props = {
	onReady: () => void;
	onScan: (text: string) => void;
	onError: () => void;
};

export const Scanner = ({ onReady, onScan, onError }: Props) => {
	const videoRef = useRef<HTMLVideoElement>(null);
	const handleReady = useEffectEvent(onReady);
	const handleScan = useEffectEvent(onScan);
	const handleError = useEffectEvent(onError);

	useEffect(() => {
		const video = videoRef.current;
		const canvas = document.createElement("canvas");
		const context = canvas.getContext("2d", { willReadFrequently: true });
		let stream: MediaStream | undefined;
		let isStopped = false;

		const startCamera = async () => {
			try {
				const newStream = await navigator.mediaDevices.getUserMedia({
					audio: false,
					video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
				});

				if (isStopped || !video) {
					newStream.getTracks().forEach((track) => track.stop());
					return;
				}

				stream = newStream;
				video.srcObject = stream;
				handleReady();
			} catch {
				if (!isStopped) {
					handleError();
				}
			}
		};

		const readFrame = () => {
			if (!video?.videoWidth || !context) {
				return;
			}

			canvas.width = video.videoWidth;
			canvas.height = video.videoHeight;
			context.drawImage(video, 0, 0);

			const image = context.getImageData(0, 0, canvas.width, canvas.height);
			const result = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" });

			if (result?.data) {
				handleScan(result.data);
			}
		};

		startCamera();
		const intervalId = setInterval(readFrame, SCAN_INTERVAL);

		return () => {
			isStopped = true;
			clearInterval(intervalId);
			stream?.getTracks().forEach((track) => track.stop());
		};
	}, []);

	return <S.Scanner ref={videoRef} autoPlay playsInline muted />;
};
