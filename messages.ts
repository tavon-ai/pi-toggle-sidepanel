import { toggleSidepanelPlugin } from "./plugin.ts";

export const messages = toggleSidepanelPlugin.messages({
	en: {
		hide: "Hide side panel",
		show: "Show side panel",
	},
	de: {
		hide: "Seitenbereich ausblenden",
		show: "Seitenbereich einblenden",
	},
});
