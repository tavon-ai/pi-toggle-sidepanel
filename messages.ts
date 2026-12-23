import { toggleSidepanelPlugin } from "./plugin.ts";

export const messages = toggleSidepanelPlugin.messages({
	en: {
		hide: "Hide side panel",
		openFiles: "Open Files",
		show: "Show side panel",
	},
	de: {
		hide: "Seitenbereich ausblenden",
		openFiles: "Dateien öffnen",
		show: "Seitenbereich einblenden",
	},
});
