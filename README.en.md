# Nexus Maison

[Français](README.md) · **English**

A Home Assistant dashboard that builds your home's pages by itself, floor by floor and room by room, and that you complete with **your own sensors**. No YAML. The interface is in French.

![Home](images/accueil.png)

## Features

- Home, floors, rooms, energy, security and battery pages, generated from your areas and floors.
- Animated energy flow, icon tiles, gauges and cameras. Long-press a tile for details.
- "Trouver mes capteurs" sorts unassigned entities into rooms by name and suggests energy sensors.
- Your own pages, with any entity you like.
- Fits every screen, from small phones to TVs; the menu moves to the bottom on phones.
- No scrolling: whatever does not fit goes to a next page, with ◀ ▶ buttons or a swipe.
- Whole-house lighting, climate and media pages, plus network, systems and maintenance pages when your home has matching entities.
- Night dimming and a clock standby screen for wall tablets.
- Four dark styles, including a neon glass look with an optional background photo, large text, high contrast, 48 px minimum buttons, states always written out.

## Installation

Requires Home Assistant 2026.5 or later and [HACS](https://hacs.xyz).

1. HACS > ⋮ > **Custom repositories**: `https://github.com/xez7082/nexus-maison`, type **Dashboard**.
2. Download **Nexus Maison** and reload the page.
3. **Settings > Dashboards > Add dashboard**, then pick **Nexus Maison** under "Community dashboards".

Create your floors and areas first, and assign your devices to them.

## Using your own sensors

Open **Réglages** (settings) in the menu with an administrator account. You can add sensors to the home page, to any room, to the energy page (solar, house, grid, batteries) or to pages of your own, and hide, rename or reorder everything. Then press **Enregistrer** (save).

## Good to know

- "Tout éteindre" turns off lights only. Switches whose name suggests a lamp count as lights; you can change that per device.
- Locks, garage doors, gates, valves and important plugs ask for confirmation. Freezers, fridges, servers and routers are detected by name; protect others in the settings.
- No token and no outside connection: fonts are bundled.

MIT license. Fonts under the SIL OFL 1.1, see `src/fonts`.
