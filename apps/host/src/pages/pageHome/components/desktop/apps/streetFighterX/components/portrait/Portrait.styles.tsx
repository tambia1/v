import styled from "@emotion/styled";

import portraits from "../../assets/fighters/portraits.png";

export const Portrait = styled.div<{ $index: number; $count: number }>`
	width: 100%;
	max-height: 100%;
	aspect-ratio: 1;
	background-image: url(${portraits});
	background-size: ${(props) => props.$count * 100}% 100%;
	background-position: ${(props) => (props.$index / (props.$count - 1)) * 100}% 0;
`;
