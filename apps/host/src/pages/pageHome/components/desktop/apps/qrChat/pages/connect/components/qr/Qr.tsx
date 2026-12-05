import { encode } from "uqr";

import * as S from "./Qr.styles";

type Props = {
	text: string;
};

export const Qr = ({ text }: Props) => {
	const { data, size } = encode(text, { ecc: "L", border: 3 });
	const path = data.flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : ""))).join("");

	return (
		<S.Qr viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges">
			<path d={path} />
		</S.Qr>
	);
};
