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
	& button {
		width: auto;
	}
`;

export const SideLabel = styled.span`
	display: flex;
	gap: ${(props) => props.theme.size.size50};
	white-space: nowrap;
`;

export const Name = styled.span<{ $side: Side }>`
	font-weight: bold;
	color: ${(props) => (props.$side === "player" ? props.theme.color.info500 : props.theme.color.danger500)};
`;

export const Fighters = styled.div`
	display: grid;
	flex: 1;
	width: 100%;
	max-width: 100rem;
	grid-template-columns: repeat(9, minmax(0, 1fr));
	align-content: start;
	gap: ${(props) => props.theme.size.size100} ${(props) => props.theme.size.size50};
	min-height: 0;
	overflow-y: auto;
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
	}
`;

export const Picture = styled.div<{ $side: Side | null }>`
	width: 100%;
	aspect-ratio: 1;
	box-sizing: border-box;
	overflow: hidden;
	border: 3px solid ${(props) => props.theme.color.primary400};
	border-radius: ${(props) => props.theme.size.size50};
	background-color: ${(props) => props.theme.color.primary300};

	${(props) =>
		props.$side &&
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
`;

export const Footer = styled.div`
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: ${(props) => props.theme.size.size100};
	width: 100%;
	max-width: 100rem;

	& button {
		width: auto;
	}
`;
