import { useNavigator } from "@src/components/navigator/hooks/UseNavigator";
import { Navigator } from "@src/components/navigator/Navigator";
import { Pager } from "@src/components/pager/Pager";
import { lang } from "@src/locales/i18n";
import { T } from "@src/locales/T";
import { useState } from "react";

import { ERAS } from "./game/Game.data";
import { PageCampaign } from "./PageCampaign";
import * as S from "./PageMenu.styles";

export const PageMenu = () => {
	const navigator = useNavigator();
	const [pageIndex, setPageIndex] = useState(0);

	const handleOnClickStart = () => {
		navigator.pushPage(
			<Navigator.Page name="campaign" title={<T>{lang.commander.eras[ERAS[pageIndex]]}</T>}>
				<PageCampaign era={ERAS[pageIndex]} />
			</Navigator.Page>,
		);
	};

	return (
		<S.PageMenu>
			<S.Page>
				<S.Bg />
				<S.PageContainer>
					<S.PagingContainer>
						<Pager onMouseUp={(pageIndex) => setPageIndex(pageIndex)}>
							<S.PagingItem1 />
							<S.PagingItem2 />
							<S.PagingItem3 />
						</Pager>
					</S.PagingContainer>

					<S.ButtonStart $isVisible={true} onClick={handleOnClickStart}>
						<T>{lang.commander.start}</T>
					</S.ButtonStart>
				</S.PageContainer>
			</S.Page>
		</S.PageMenu>
	);
};
