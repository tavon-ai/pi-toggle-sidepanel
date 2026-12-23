import { IconButton } from "@earendil-works/elanor-react";
import { defineFacet } from "@earendil-works/pi-roam/v1";
import { DockToRightIcon, useMessages, useNarrowViewport } from "@earendil-works/pi-roam/v1/web";
import { TitleBarItem } from "@earendil-works/pi-roam/v1/web/chrome";
import { type SessionTabs, useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { commandsAt, useHostedView } from "@earendil-works/pi-roam/v1/web/kit";
import { composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useLayoutEffect, useState } from "react";
import { messages } from "./messages.ts";
import { toggleSidepanelPlugin } from "./plugin.ts";

const toggleId = toggleSidepanelPlugin.id("toggle");
const zoomId = "pi.layout.zoom";

export default defineFacet((_host, self) => {
	composerPart(self, { slot: "controls", part: toggleId, component: SidePanelControl });
});

function SidePanelControl() {
	const tabs = useSessionTabs();
	const narrow = useNarrowViewport();
	const chat = tabs?.views.find((view) => view.kind === "transcript");
	return tabs === undefined || narrow || chat === undefined ? null : <DesktopToggle chat={chat.pane} tabs={tabs} />;
}

function DesktopToggle({ chat, tabs }: { readonly chat: SessionTabs["shown"]; readonly tabs: SessionTabs }) {
	const { t } = useMessages(messages);
	const hosted = useHostedView();
	const { area, shown, show } = tabs;
	const [layout, setLayout] = useState<"single" | "split" | "zoomed">("single");
	const [waitingForChat, setWaitingForChat] = useState(false);

	useLayoutEffect(() => {
		// These markers describe the built-in desktop renderer, not the stored grid.
		const root = area.current?.querySelector(':scope > [data-pane-layout][data-form="split"] > :first-child');
		if (root === null || root === undefined) return;
		const read = () => {
			setLayout(
				root.hasAttribute("data-zoomed")
					? "zoomed"
					: root.firstElementChild?.hasAttribute("data-direction")
						? "split"
						: "single",
			);
		};
		const observer = new MutationObserver(read);
		observer.observe(root, { attributes: true, attributeFilter: ["data-zoomed"], childList: true });
		read();
		return () => observer.disconnect();
	}, [area]);

	useEffect(() => {
		if (!waitingForChat || shown !== chat || layout === "zoomed") return;
		setWaitingForChat(false);
		if (layout === "split") zoom(area.current);
	}, [area, chat, layout, shown, waitingForChat]);

	const run = () => {
		if (shown === chat) zoom(area.current);
		else {
			setWaitingForChat(true);
			show(chat);
		}
	};
	if (layout === "single") return null;

	const label = t(layout === "zoomed" && shown === chat ? "show" : "hide");
	const button = (
		<IconButton aria-label={label} disabled={waitingForChat} onClick={run} title={label}>
			<DockToRightIcon />
		</IconButton>
	);
	return hosted ? button : <TitleBarItem id={toggleId}>{button}</TitleBarItem>;
}

function zoom(area: HTMLElement | null) {
	if (area !== null)
		commandsAt(area)
			.find(({ command }) => command === zoomId)
			?.handler.run(undefined);
}
