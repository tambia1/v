import styled from "@emotion/styled";

export const PeoplePage = styled.div`
	min-height: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: ${(props) => props.theme.size.size200};
	padding: ${(props) => props.theme.size.size200};
	box-sizing: border-box;
`;

export const Person = styled.div`
	width: 100%;
	display: flex;
	flex-direction: column;
	gap: ${(props) => props.theme.size.size50};
`;
