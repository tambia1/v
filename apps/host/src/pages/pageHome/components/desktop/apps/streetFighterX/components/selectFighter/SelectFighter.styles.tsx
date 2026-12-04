import { css } from "@emotion/react";
import styled from "@emotion/styled";

type Side = "player" | "opponent";

export const SelectFighter = styled.div`
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${(props) => props.theme.size.size100};
	padding: ${(props) => props.theme.size.size100} ${(props) => props.theme.size.size200};
	box-sizing: border-box;
`;

export const Title = styled.div`
	font-size: ${(props) => props.theme.font.font900.size};
	font-weight: ${(props) => props.theme.font.font900.weight};
	font-style: italic;
`;

export const Sides = styled.div`
	display: flex;
	flex: 1;
	gap: ${(props) => props.theme.size.size300};
	width: 100%;
	max-width: 100rem;
	min-height: 0;
`;

export const Side = styled.div`
	display: flex;
	flex: 1;
	flex-direction: column;
	gap: ${(props) => props.theme.size.size50};
	min-width: 0;
`;

export const SideTitle = styled.div`
	display: flex;
	justify-content: space-between;
	height: ${(props) => props.theme.size.size150};
	font-size: ${(props) => props.theme.font.font500.size};
`;

export const Name = styled.span<{ $side: Side }>`
	font-weight: bold;
	color: ${(props) => (props.$side === "player" ? props.theme.color.info500 : props.theme.color.danger500)};
`;

export const Fighters = styled.div`
	display: grid;
	flex: 1;
	grid-template-columns: repeat(4, auto);
	align-content: center;
	justify-content: space-between;
	gap: ${(props) => props.theme.size.size150} ${(props) => props.theme.size.size50};
	min-height: 0;
	container-type: size;
`;

export const Fighter = styled.button`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${(props) => props.theme.size.size50};
	padding: 0;
	font: inherit;
	cursor: pointer;
	border: none;

	color: ${(props) => props.theme.color.primary900};
	background-color: ${(props) => props.theme.color.transparent};

	&:disabled {
		cursor: not-allowed;
		opacity: 0.35;
	}
`;

export const Picture = styled.div<{ $side: Side; $isSelected: boolean }>`
	width: min(25cqw - ${(props) => props.theme.size.size50}, 50cqh - ${(props) => props.theme.size.size250});
	aspect-ratio: 1;
	box-sizing: border-box;
	overflow: hidden;
	border: 3px solid ${(props) => props.theme.color.primary400};
	border-radius: ${(props) => props.theme.size.size50};
	background-color: ${(props) => props.theme.color.primary300};

	${(props) =>
		props.$isSelected &&
		css`
			border-color: ${props.$side === "player" ? props.theme.color.info500 : props.theme.color.danger500};
			background-color: ${props.$side === "player" ? props.theme.color.info300 : props.theme.color.danger300};
		`}
`;

export const FighterName = styled.span`
	height: ${(props) => props.theme.size.size100};
	white-space: nowrap;
`;

export const Levels = styled.div`
	margin-right: auto;

	& button {
		width: ${(props) => props.theme.size.size600};
	}
`;

export const Footer = styled.div`
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: ${(props) => props.theme.size.size100};
	width: 100%;
	max-width: 100rem;

	& > button {
		width: auto;
	}
`;
