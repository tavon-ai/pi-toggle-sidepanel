# Toggle side panel

Hide the panes around Chat in a desktop Coding session without closing tabs or losing split widths. Click the side-panel icon in the title bar (next to your account on macOS, or beside the composer in an embedded session). With Chat focused, the built-in **Zoom the pane** command is the keyboard equivalent.

## Install

```sh
pi-roam plugin install git:github.com/tavon-ai/pi-toggle-sidepanel
```

This version uses Roam's built-in pane zoom, so the button and **Zoom the pane** share state. If another group has focus when you hide the panel, the plugin selects Chat first; that selection is a normal Back step. Opening a view in another group ends the zoom. The control appears when you can use the Chat composer in a desktop session with a split. The phone tab strip is unchanged.

## Development

```sh
npm ci --ignore-scripts
npm run check
```
