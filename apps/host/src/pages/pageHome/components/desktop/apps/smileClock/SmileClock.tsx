import { Loader } from "@src/components/loader/Loader";
import { Text } from "@src/components/text/Text";
import * as faceapi from "face-api.js";
import { useEffect, useRef, useState } from "react";

import alarm0 from "./assets/alarm_0.mp3";
import * as S from "./SmileClock.styles";

const statusIcons: { [K: string]: string } = {
	default: "😶",
	neutral: "🙂",
	happy: "😀",
	sad: "😥",
	angry: "😠",
	fearful: "😨",
	disgusted: "🤢",
	surprised: "😳",
};

type CameraFacingMode = "user" | "environment";

export const SmileClock = () => {
	const [_cameraState, setCameraState] = useState<"play" | "pause">("pause");
	const [isLoading, setIsLoading] = useState(false);

	const videoRef = useRef<HTMLVideoElement>(null);
	const streamRef = useRef<MediaStream | null>(null);

	const [emotion, setEmotion] = useState("");
	const [expression, setExpression] = useState(statusIcons.default);

	const [timeoutInterval, setTimeoutInterval] = useState<NodeJS.Timeout>();

	const audioRefs = useRef(new Audio(alarm0));

	useEffect(() => {
		const loadModels = async () => {
			setIsLoading(true);

			await Promise.all([
				faceapi.nets.tinyFaceDetector.loadFromUri(
					"https://raw.githubusercontent.com/tambia1/v/refs/heads/main/apps/host/src/pages/pageHome/components/desktop/apps/smileClock/models/",
				),
				faceapi.nets.faceExpressionNet.loadFromUri(
					"https://raw.githubusercontent.com/tambia1/v/refs/heads/main/apps/host/src/pages/pageHome/components/desktop/apps/smileClock/models/",
				),
			]);

			if (!videoRef.current) {
				return;
			}

			setIsLoading(false);
			startScan();
			playAlarm();
		};

		loadModels();

		return () => {
			streamRef.current?.getTracks().forEach((track) => track.stop());
			streamRef.current = null;
			stopAlarm();
		};
	}, []);

	useEffect(() => {
		return () => {
			clearInterval(timeoutInterval);
		};
	}, [timeoutInterval]);

	const getCameraStream = async (cameraFacingMode: CameraFacingMode) => {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: false,
				video: {
					facingMode: cameraFacingMode,
				},
			});

			if (!videoRef.current) {
				stream.getTracks().forEach((track) => track.stop());
				return;
			}

			streamRef.current?.getTracks().forEach((track) => track.stop());
			streamRef.current = stream;
			videoRef.current.srcObject = stream;

			setCameraState("play");
		} catch (error) {
			console.error("Error accessing camera:", error);
		}
	};

	const startScan = async () => {
		setIsLoading(true);
		await getCameraStream("user");
		setIsLoading(false);

		if (!videoRef.current) {
			return;
		}

		const detectExpression = async () => {
			if (!videoRef.current) {
				return;
			}

			const video = videoRef.current;
			const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();

			if (detections.length > 0) {
				const expressions = detections[0].expressions;
				const maxEmotion = (Object.keys(expressions) as Array<keyof faceapi.FaceExpressions>).reduce((a, b) => (expressions[a] > expressions[b] ? a : b));

				setEmotion(maxEmotion);
				setExpression(statusIcons[maxEmotion] || statusIcons.default);

				if (maxEmotion === "happy") {
					stopAlarm();
				}
			} else {
				setExpression(statusIcons.default);
			}
		};

		const interval = setInterval(detectExpression, 500);
		setTimeoutInterval(interval);
	};

	const playAlarm = () => {
		const audio = audioRefs.current;

		audio.loop = true;
		audio.play();
	};

	const stopAlarm = () => {
		const audio = audioRefs.current;
		audio.pause();
		audio.currentTime = 0;
	};

	return (
		<S.SmileClock>
			<S.Video ref={videoRef} autoPlay playsInline />

			<S.Container>
				{isLoading && (
					<S.Loader>
						<Loader size="size500" color="primary100" />
					</S.Loader>
				)}

				<Text variant="title">
					{expression} {emotion}
				</Text>
			</S.Container>
		</S.SmileClock>
	);
};
