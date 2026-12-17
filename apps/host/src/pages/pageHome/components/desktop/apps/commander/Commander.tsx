import { Navigator } from "@src/components/navigator/Navigator";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useCallback, useState } from "react";

import * as S from "./Commander.styles";
import { Splash } from "./components/splash/Splash";
import { PageMenu } from "./pages/PageMenu";

export const Commander = () => {
	const [isLoaded, setIsLoaded] = useState(false);

	const handleSplashOnFinish = useCallback(() => setIsLoaded(true), []);

	return (
		<S.Commander>
			<Navigator>
				<Navigator.Page name="app" title={<T>{lang.commander.title}</T>}>
					<PageMenu />
				</Navigator.Page>
			</Navigator>
			{!isLoaded && <Splash onFinish={handleSplashOnFinish} />}
		</S.Commander>
	);
};
