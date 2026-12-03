import { Theme, themes } from "@src/theme/Theme.types";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

type Props = {
	onChange: (themeName: Theme["themeName"]) => void;
};

export const useThemesSearchParams = ({ onChange }: Props) => {
	const [searchParams, setSearchParams] = useSearchParams();

	useEffect(() => {
		const theme = (searchParams.get("theme") || "") as Theme["themeName"];

		if (Object.keys(themes).includes(theme)) {
			onChange(theme);
		} else {
			searchParams.delete("theme");
			setSearchParams(searchParams, { replace: true });
		}
	}, [searchParams, onChange, setSearchParams]);
};
