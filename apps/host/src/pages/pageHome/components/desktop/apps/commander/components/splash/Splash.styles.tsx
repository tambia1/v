import { Progress as ProgressComponent } from "@components/progress/Progress";
import { ProgressValue } from "@components/progress/Progress.styles";
import styled from "@emotion/styled";

import { themeGame } from "../../Commander.styles";

export const Splash = styled.div`
	position: absolute;
	inset: 0;

	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;

	padding: 1rem;
	box-sizing: border-box;

	color: ${themeGame.button.active.text};
	background-color: ${themeGame.ui.bgMain};

	z-index: 1;
`;

export const ProgressContainer = styled.div``;

export const Progress = styled(ProgressComponent)<{ percent: number }>`
	border: 1px solid ${themeGame.button.active.edge};

	& ${ProgressValue} {
		background-color: ${themeGame.button.active.glow};
	}
`;
