import { useAnimation } from "@src/hooks/UseAnimation";
import { Files } from "@src/services/Files";
import { Promises } from "@src/services/Promises";
import { useLayoutEffect, useRef, useState } from "react";

import * as S from "./Splash.styles";
import { getImagesToCache } from "./Splash.utils";

type Props = {
	onFinish: () => void;
};

export const Splash = ({ onFinish }: Props) => {
	const refSplash = useRef(null);
	const refLogo = useRef(null);
	const refProgress = useRef(null);
	const animationSplash = useAnimation(refSplash);
	const animationLogo = useAnimation(refLogo);
	const animationProgress = useAnimation(refProgress);
	const [progress, setProgress] = useState(0);

	useLayoutEffect(() => {
		const start = async () => {
			animationLogo.play("hide");
			animationProgress.play("hide");

			await animationLogo.play("appear");
			await animationProgress.play("appear");

			const timeStart = Date.now();

			const imagesToCache = getImagesToCache();

			for (let i = 0; i < imagesToCache.length; i++) {
				await Files.downloadImages(imagesToCache[i]);

				setProgress(((i + 1) / imagesToCache.length) * 100);
			}

			const timeEnd = Date.now();
			const timeToWait = Math.max(0, 500 - (timeEnd - timeStart)) + 500;
			await Promises.sleep(timeToWait);

			await animationProgress.play("disappear");
			await animationSplash.play("disappear");

			onFinish();
		};

		start();
	}, [animationSplash.play, animationLogo.play, animationProgress.play, onFinish]);

	return (
		<S.Splash ref={refSplash}>
			<S.Logo ref={refLogo} aria-label="logo" />
			<S.ProgressContainer ref={refProgress}>
				<S.Progress percent={progress} ariaLabel="progress" />
			</S.ProgressContainer>
		</S.Splash>
	);
};
