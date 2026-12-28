import { toggleSidepanelPlugin } from "./plugin.ts";

export const messages = toggleSidepanelPlugin.messages({
	en: {
		hide: "Hide side panel",
		openEnvironment: "Open Environment",
		openFiles: "Open Files",
		show: "Show side panel",
	},
	de: {
		hide: "Seitenbereich ausblenden",
		openEnvironment: "Umgebung öffnen",
		openFiles: "Dateien öffnen",
		show: "Seitenbereich einblenden",
	},
});
