import { IconButton } from "@earendil-works/elanor-react";
import { defineFacet } from "@earendil-works/pi-roam/v1";
import {
	Components,
	componentOf,
	DockToRightIcon,
	useMessages,
	useNarrowViewport,
} from "@earendil-works/pi-roam/v1/web";
import { TitleBarItem, TitleBarView, type TitleBarViewProps } from "@earendil-works/pi-roam/v1/web/chrome";
import { type SessionTabs, useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { FilesPane } from "@earendil-works/pi-roam/v1/web/files";
import { commandsAt, useHostedView } from "@earendil-works/pi-roam/v1/web/kit";
import { composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useLayoutEffect, useState } from "react";
import { messages } from "./messages.ts";
import { toggleSidepanelPlugin } from "./plugin.ts";

const toggleId = toggleSidepanelPlugin.id("toggle");
const environmentPart = "tavonai.environment.pane";
const zoomId = "pi.layout.zoom";

export default defineFacet((_host, self) => {
	composerPart(self, { slot: "controls", part: toggleId, component: SidePanelControl });
	self.contribute(Components, [componentOf(TitleBarView, SidePanelTitleBar, { replaces: true })]);
});

function SidePanelTitleBar(props: TitleBarViewProps) {
	const { BuiltIn, form, items, account } = props;
	const toggle = form === "desktop" ? items.find(({ id }) => id === toggleId) : undefined;
	if (toggle === undefined) return <BuiltIn {...props} />;
	// Move just this control into the separate desktop bar's end slot, keeping the rest of Roam's chrome intact.
	return (
		<BuiltIn
			{...props}
			items={items.filter((item) => item !== toggle)}
			account={
				<>
					{toggle.node}
					{account}
				</>
			}
		/>
	);
}

function SidePanelControl() {
	const tabs = useSessionTabs();
	const narrow = useNarrowViewport();
	const chat = tabs?.views.find((view) => view.kind === "transcript");
	return tabs === undefined || narrow || chat === undefined ? null : <DesktopToggle chat={chat.pane} tabs={tabs} />;
}

function DesktopToggle({ chat, tabs }: { readonly chat: SessionTabs["shown"]; readonly tabs: SessionTabs }) {
	const { t } = useMessages(messages);
	const hosted = useHostedView();
	const { area, entries, shown, show, open, views } = tabs;
	const otherTab = views.find(({ pane }) => pane !== chat);
	const environmentAvailable = entries.some(({ part }) => part === environmentPart);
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
		if (otherTab === undefined) {
			open({ kind: "part", part: environmentAvailable ? environmentPart : FilesPane.part });
		} else if (layout === "single") {
			show(shown === chat ? otherTab.pane : chat);
		} else if (shown === chat) {
			zoom(area.current);
		} else {
			setWaitingForChat(true);
			show(chat);
		}
	};

	const label = t(
		otherTab === undefined
			? environmentAvailable
				? "openEnvironment"
				: "openFiles"
			: (layout === "single" || layout === "zoomed") && shown === chat
				? "show"
				: "hide",
	);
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
