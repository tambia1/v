import { Text } from "@src/components/text/Text";
import { Animation, AnimationLooper, type CallbackResult } from "@src/utils/Animation";
import { useEffect, useState } from "react";

import * as S from "./TestAnimation.styles";

export const TestAnimation = () => {
	const [animations, setAnimations] = useState<Animation[]>([]);
	const [animationLooper] = useState<AnimationLooper>(new AnimationLooper());
	const [results, setResults] = useState<CallbackResult[]>([]);

	useEffect(() => {
		const animation0 = new Animation({
			routes: [
				[0, 300],
				[500, 0, 500],
			],
			time: 10000,
			timing: Animation.TIMING_LINEAR,
			callbacks: [
				{
					callback: (callbackResult: CallbackResult) => {
						setResults((prevResults) => {
							const newResults = [...prevResults];
							newResults[0] = callbackResult;

							return newResults;
						});
					},
				},
			],
		});

		const animation1 = new Animation({
			routes: [
				[0, 300],
				[500, 0, 500],
			],
			time: 10000,
			timing: Animation.TIMING_EASE,
			callbacks: [
				{
					callback: (callbackResult: CallbackResult) => {
						setResults((prevResults) => {
							const newResults = [...prevResults];
							newResults[1] = callbackResult;

							return newResults;
						});
					},
				},
			],
		});

		const animation2 = new Animation({
			routes: [
				[0, 300],
				[500, 0, 500],
			],
			time: 10000,
			timing: Animation.TIMING_EASE_IN,
			callbacks: [
				{
					callback: (callbackResult: CallbackResult) => {
						setResults((prevResults) => {
							const newResults = [...prevResults];
							newResults[2] = callbackResult;

							return newResults;
						});
					},
				},
			],
		});

		const animation3 = new Animation({
			routes: [
				[0, 300],
				[500, 0, 500],
			],
			time: 10000,
			timing: Animation.TIMING_EASE_OUT,
			callbacks: [
				{
					callback: (callbackResult: CallbackResult) => {
						setResults((prevResults) => {
							const newResults = [...prevResults];
							newResults[3] = callbackResult;

							return newResults;
						});
					},
				},
			],
		});

		const animation4 = new Animation({
			routes: [
				[0, 300],
				[500, 0, 500],
			],
			time: 10000 / 3,
			timing: Animation.TIMING_EASE,
			callbacks: [
				{
					callback: (callbackResult: CallbackResult) => {
						setResults((prevResults) => {
							const newResults = [...prevResults];
							newResults[4] = callbackResult;

							return newResults;
						});
					},
				},
				{
					positionInPercent: 100,
					callback: (callbackResult: CallbackResult) => {
						const tag = callbackResult.animation.tag as number;

						if (tag === 0) {
							callbackResult.animation.setRoutes([
								[300, 0],
								[500, 0, 500],
							]);
						}

						if (tag === 1) {
							callbackResult.animation.setRoutes([
								[0, 300],
								[500, 0, 500],
							]);
						}

						if (tag < 2) {
							callbackResult.animation.resume();
						}

						callbackResult.animation.tag = tag + 1;
					},
				},
			],
		});

		const animation5 = new Animation({
			routes: [
				[0, 100],
				[500, 200],
			],
			time: 10000 / 4,
			timing: Animation.TIMING_EASE_IN,
			callbacks: [
				{
					callback: (callbackResult: CallbackResult) => {
						setResults((prevResults) => {
							const newResults = [...prevResults];
							newResults[5] = callbackResult;

							return newResults;
						});
					},
				},
				{
					positionInPercent: 1,
					callback: (callbackResult: CallbackResult) => {
						if (callbackResult.animation.tag === 0) {
							console.log("animation5 - start");
							callbackResult.animation.setTiming(Animation.TIMING_EASE_IN);
						}
					},
				},
				{
					positionInPercent: 100,
					callback: (callbackResult: CallbackResult) => {
						const tag = callbackResult.animation.tag as number;

						if (tag === 0) {
							callbackResult.animation.setRoutes([
								[100, 100],
								[200, 400],
							]);
							callbackResult.animation.setTiming(Animation.TIMING_LINEAR);
							console.log("animation5 - 0");
						}

						if (tag === 1) {
							callbackResult.animation.setRoutes([
								[100, 200],
								[400, 400],
							]);
							console.log("animation5 - 1");
						}

						if (tag === 2) {
							callbackResult.animation.setRoutes([
								[200, 300],
								[400, 400, 500],
							]);
							console.log("animation5 - 2");
							callbackResult.animation.setTiming(Animation.TIMING_EASE_OUT);
						}

						if (tag < 3) {
							callbackResult.animation.resume();
						}

						callbackResult.animation.tag = tag + 1;
					},
				},
				{
					positionInPercent: 100,
					callback: (callbackResult: CallbackResult) => {
						console.log("animation5 - end");
						callbackResult.animation.setTiming(Animation.TIMING_EASE_IN);
					},
				},
			],
		});

		animation4.tag = 0;
		animation5.tag = 0;

		const animationList = [animation0, animation1, animation2, animation3, animation4, animation5];
		setAnimations(animationList);

		animationLooper.setAnimations(animationList);
		animationLooper.startLoop();

		return () => {
			animationLooper.stopLoop();
		};
	}, []);

	const handleResumeAnimation = () => {
		animations.forEach((animation) => animation.resume());
	};

	const handleStopAnimation = () => {
		animations.forEach((animation) => animation.pause());
	};

	const handleResetAnimation = () => {
		animations[4].setRoutes([
			[0, 300],
			[500, 0, 500],
		]);
		animations[5].setRoutes([
			[0, 100],
			[500, 200],
		]);

		animations.forEach((animation) => {
			animation.reset();
			animation.pause();
		});
		animations[4].tag = 0;
		animations[5].tag = 0;
	};

	return (
		<S.TestAnimation>
			<Text variant="header">Test Animation</Text>

			<S.Spacer />

			<S.Rect>
				<S.ButtonResume onClick={handleResumeAnimation}>RESUME</S.ButtonResume>
				<S.ButtonStop onClick={handleStopAnimation}>STOP</S.ButtonStop>
				<S.ButtonReset onClick={handleResetAnimation}>RESET</S.ButtonReset>

				<S.RectInfo0>
					animation0: {results[0]?.results[0].toFixed(2).padStart(6, "0")} , {results[0]?.results[1].toFixed(2).padStart(6, "0")} , TIMING_LINEAR
				</S.RectInfo0>
				<S.RectInfo1>
					animation1: {results[1]?.results[0].toFixed(2).padStart(6, "0")} , {results[1]?.results[1].toFixed(2).padStart(6, "0")} , TIMING_EASE
				</S.RectInfo1>
				<S.RectInfo2>
					animation2: {results[2]?.results[0].toFixed(2).padStart(6, "0")} , {results[2]?.results[1].toFixed(2).padStart(6, "0")} , TIMING_EASE_IN
				</S.RectInfo2>
				<S.RectInfo3>
					animation3: {results[3]?.results[0].toFixed(2).padStart(6, "0")} , {results[3]?.results[1].toFixed(2).padStart(6, "0")} , TIMING_EASE_OUT
				</S.RectInfo3>
				<S.RectInfo4>
					animation4: {results[4]?.results[0].toFixed(2).padStart(6, "0")} , {results[4]?.results[1].toFixed(2).padStart(6, "0")} , TIMING_EASE
				</S.RectInfo4>
				<S.RectInfo5>
					animation5: {results[5]?.results[0].toFixed(2).padStart(6, "0")} , {results[5]?.results[1].toFixed(2).padStart(6, "0")} ,{" "}
					{Object.entries(Animation).find(([, value]) => value === results[5]?.timing)?.[0]}
				</S.RectInfo5>

				<S.Rect0 style={{ left: results[0]?.results[0], top: results[0]?.results[1] }} />
				<S.Rect1 style={{ left: results[1]?.results[0], top: results[1]?.results[1] }} />
				<S.Rect2 style={{ left: results[2]?.results[0], top: results[2]?.results[1] }} />
				<S.Rect3 style={{ left: results[3]?.results[0], top: results[3]?.results[1] }} />
				<S.Rect4 style={{ left: results[4]?.results[0], top: results[4]?.results[1] }} />
				<S.Rect5 style={{ left: results[5]?.results[0], top: results[5]?.results[1] }} />
			</S.Rect>
		</S.TestAnimation>
	);
};
