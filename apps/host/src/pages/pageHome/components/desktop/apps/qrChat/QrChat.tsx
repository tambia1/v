import { Navigator } from "@src/components/navigator/Navigator";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useEffect } from "react";

import { StartPage } from "./pages/start/StartPage";
import * as S from "./QrChat.styles";
import { StoreQrChat } from "./stores/StoreQrChat";

export const QrChat = () => {
	const stop = StoreQrChat((state) => state.stop);

	useEffect(() => {
		window.addEventListener("pagehide", stop);

		return () => {
			window.removeEventListener("pagehide", stop);
			stop();
		};
	}, [stop]);

	return (
		<S.QrChat>
			<Navigator>
				<Navigator.Page name="app" title={<T>{lang.qrChat.title}</T>}>
					<StartPage />
				</Navigator.Page>
			</Navigator>
		</S.QrChat>
	);
};
