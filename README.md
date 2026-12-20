# valex_lobby

> The lobby, main menu and event system for **Valex**, a competitive PvP server for FiveM (GTA V multiplayer).

**Stack:** Lua 5.4 (client + server) · React 18 + TypeScript · Vite · MySQL (oxmysql) · FiveM NUI / DUI

## Highlights

- **Main menu shell** that other resources plug pages into: Play, Tournaments, Leaderboard, Profile, Locker,
  Settings and more, with mock data for every page so the whole UI can be developed in a browser.
- **Live 3D lobby**: players spawn in a hangar with their ped rendered behind the menu, and in-world screens show
  the event schedule through a DUI. Everything there is a local entity, so it costs the server nothing per player.
- **Event system**: weekly and staff-created events (credit and XP multipliers, featured modes, tournaments) with
  reminders, sign-ups, an admin API and a self-rescheduling server timer instead of a polling loop.
- **Leaderboards** for players, ranked and clans over all time, this month and this week, built once a minute on
  the server so each viewer only costs a lookup of their own place.
- **Player settings**: a crosshair editor with shareable codes, a drag-and-drop HUD layout editor and hit markers,
  all saved on the player's PC.
- **Custom pause menu**, a username screen with live availability checks, and seasonal themes.
- Performance-minded: every loop is listed with its interval and when it runs (see [Loops](#loops)).

## Project structure

```
client/        Lua: hangar, menu scene, crosshair, pause menu, NUI bridge
server/        Lua: events, schedule, leaderboards, profiles, match history, storage
shared/        Config
locales/       Strings
nui_source/    React + TypeScript source of the menu and the event board
nui/           Built UI that FiveM serves
```

## Dependencies

This is one resource of the larger Valex server. It needs `valex_core` and `oxmysql`, and works with `valex_ui`,
`valex_pvp`, `valex_clans`, `valex_level`, `valex_shop` and others for the pages that show their data. It is
published as a code sample and does not run without them.

Weapon pictures come from the FiveM docs; GTA V and its assets belong to Rockstar Games.

---

## Overview

The lobby: a hangar to stand in between fights, the main menu every feature puts its page in, and the events staff
plan. Players land in the hangar, the menu opens on the Play page by itself, and one click on Play (or two, to pick
another mode first) puts them in a fight. There is no menu key and no menu button in the Escape menu: `/leave` opens it
again (in a match it first takes the player back to the lobby).

## The place

Bucket 0 spawns (`valex_pvp`'s `Config.Lobby.spawns`) are a ring inside Rockstar's smuggler hangar
(`sm_smugdlc_int_01`, under the airport). While a player is inside the box in `Config.Place`:

- they are a ghost to the others (`SetLocalPlayerAsGhost`), have no melee (ped flag 122) and can't hurt or push
  anyone; combat is already off in bucket 0;
- a local jet stands in the middle, and four screens over the hall show the event board: what is on or next, with
  a countdown, the two after it and the menu key. It is a DUI (`nui/board.html`) on the screens' own texture,
  asleep outside the hangar;
- falling through the floor puts them back at the hall centre.

Nothing is networked: the jet and the screens are local entities, so 100 players cost the server nothing.

## The menu

One NUI page with a top bar: the pages to each side of the logo, then the player's name, credits, Settings and a Friends button, which opens the friends list (valex_clans' panel, with favourites) over the right of the page. Escape closes the list, then the menu. Pages live in `nui_source/src/pages/<id>/index.tsx` and are in the menu by being there
(other resources add their own pages the same way). This resource's own pages:

| Page | What it does |
| --- | --- |
| Play (`home`, 0) | The player's ped in a lit scene behind the page (only in the hangar). Square blocks: top left their banner, picture, name and ranked badge (no level plate), and the party (`valex_clans`; alone, their own row, then one invite slot); top right the elite lobbies; bottom left one block: "Change gamemode" (only the `dock` cards of valex_pvp: Hopouts and Wingman), the chosen gamemode with the player's rank mark, Elo and a bar to the next tier, and Queue (joins the chosen mode; a ranked search started elsewhere shows Stop). In a match it offers the way back instead. |
| Tournaments (`events`, 15) | One card per coming event: its picture (the mode's for a mode's event) and its name, nothing else; the description shows on hover. A click joins it while it is live, else signs up for a tournament or turns the reminder on or off; a card signed up or reminded has a blue edge. |
| Leaderboard (20) | A header with the title and the viewer's own place; on the left the boards (players: level, time played, kills, K/D with 25 kills at least, headshots, wins, matches, best streak and achievement points) and the server's numbers (players with a username, games played as every player's matches added up, kills per game); then Players, Ranked or Clans, a search of the names on the board and the period (all time and, for what `valex_level` keeps per day, this month and this week) over the table. The top 100: place (the first three on gold, silver and bronze rows), a letter square, name and account ID, level plate, clan tag of `valex_clans` and the board's numbers. Ranked from `valex_pvp`; clans from `valex_clans`. Every board, period and the server's numbers are built once a minute on the server, on an index (`server/leaderboard.lua`, `server/leaderboard_period.lua`); a viewer costs only their own place. Accounts without a username are left out. |
| Profile (60) | Tabs: Profile, Weapons, Clothing, Emotes, Outfits, Misc and Achievements. Profile: name, clan, credits, time played, stats, ranked card and the last 20 matches (arenas and ranked, 60 days). Weapons, Clothing, Emotes, Outfits and Misc are the `locker` page (shown under the Profile tab by `tabOf`, with the ped): Weapons lists the weapons in three groups (Ranked: Carbine Rifle Mk II, Pistol and Heavy Pistol; Melee; Other), each as a card with its picture (`nui_source/public/weapons`, from the FiveM docs), and a picked gun shows only its own skins; Clothing has an icon tile each for masks, pants, shoes, shirts, hats, glasses, bags and tattoos (pants and bags are shop slots with no items yet; tattoos are not in a look yet); Misc has banners, titles, name colours, kill effects, kill sounds and weapon tints (worn by every gun); Outfits saves what the player has on under a name, lists the outfits saved in valex_appearance to wear or delete, and opens the editor to make one. On the ped (Weapons, Clothing, Emotes, Misc and the shop), dragging turns it, the wheel zooms in and out, and Inspect jumps to a close-up of the picked item (the head for a mask, the feet for shoes, the gun for a skin). Another player's profile shows only Profile and Achievements. |
| Settings (90, a button in the status line) | A square popup in the middle of the screen over the open page (`isPopup`); Escape or a click outside closes it. Settings: Profile (username, one free change every `Config.Usernames.changeDays` days of valex_core; streamer mode), Gameplay (hit markers: on, stacking, split damage, volume, size, over head or beside the body, opacity) and General (language, English only for now; UI volume of the menu's click; crew tags). Crosshair: cross or circle, colour, T-shape, width, height, thickness, gap, centre dot, opacity, dynamic, outline thickness, colour and opacity, import and share codes (`VX2-`, older `VX-` codes still import), with a live preview. HUD: a 16:9 screen with a sketch of each part (health and armour, ammo, hotbar, kill feed, minimap). Drag a part to move it (it snaps to the middle) or click it to pick it; arrow keys nudge it. The picked part can be shown or hidden, sized from 50 to 150% and sent to one of nine quick places; the eye by each name under the screen shows or hides it. The whole HUD has a size (60 to 125%) and an opacity. All but the username are saved on the player's PC (KVP); `client/options.lua` passes streamer mode, crew tags, the hit markers and the HUD layout and scale to valex_ui. |

Exports (client): `openMenu(pageId?)`, `closeMenu()`, `isMenuOpen()`, `push(resource, data)`. Local events:
`valex_lobby:MenuChanged(isOpen)`, `valex_lobby:PlaceChanged(isInside)`, `valex_lobby:SummaryChanged(summary)`.

The menu closes when the player dies and does not open while they are dead or still loading. Outside the hangar it
opens without the scene, on the dark page colour.

### Crosshair

The player's crosshair replaces the game's reticle while they hold a gun that fires bullets (not a sniper rifle, which
keeps its scope). `valex_ui` draws it as plain CSS boxes, so it costs no frame work in NUI; this resource hides the
reticle (`HideHudComponentThisFrame(14)`) only while such a gun is held. Share codes look like `VX-42A5F5-A6231600`.

## The Escape menu

Escape in game opens Valex's own pause menu (`client/pause.lua`, `nui_source/src/pause`) in place of GTA's: Resume,
Main menu, Settings (the same popup as in the menu), GTA settings (GTA's own settings screen), Map (GTA's map), Leave match (only outside the lobby place; asks
valex_pvp to leave the arena) and Leave server (asks first; the server drops the player with `quitReason`). Escape
closes the settings first, then the menu. P still opens GTA's map. In the browser `?pause` shows it.

## Events

Two kinds, shown together:

- **Weekly**, in `Config.Events.weekly`: day, time (in `utcOffset`), length, effect. Their `id` must stay the same;
  reminders and signups are kept by it.
- **Staff events**, in the `lobby_events` table: one-off or weekly, made with the commands or the exports below.

Effects: `credits` and `xp` (value = multiplier, above 1 up to `Config.Events.maxCredits`; `xp` is the season pass's), `featured` (value = a `valex_pvp`
mode id; that mode leads the Play page and Quick play), `tournament` (value = optional mode id; players sign up),
`none`.

Players see now and next with a countdown, ask for a reminder (a notice `remindBefore` seconds before, and at the
start) and sign up for tournaments. Everyone online gets a notice when an event starts.

### Commands (admin)

| Command | Does |
| --- | --- |
| `/eventadd <effect> <value or -> <start> <hours> <title>` | `start` is `now`, `30m`, `2h` or `1d`. `/eventadd credits 2 now 3 Double credits hour` |
| `/eventremove <id>` | Removes a staff event. |
| `/events` | Lists what is shown, with ids and keys. |
| `/eventsignups <key>` | Who signed up for an occurrence (the key from `/events`). |

### Server API (for the admin menu)

| Export | Returns |
| --- | --- |
| `createEvent(data, actor?)` | `id` or `nil, problem`. `data = {title, description?, effect?, value?, startsAt, endsAt or hours, weekly?}`, unix seconds. `problem` names the wrong field. |
| `updateEvent(id, data)` | `true` or `false, problem`; `data` holds only the fields to change. |
| `removeEvent(id)` | `true` when it existed. |
| `getStaffEvents()` | Every staff event, soonest first. |
| `getEvents()` | The shown occurrences, weekly and staff, without anyone's marks. |
| `getEffects()` | `{credits = number, xp = number, featured = {modeId...}}`, what is on now. |
| `getSignups(key)` | `{{id = dbId, name}}` of a tournament occurrence. |

Server events: `valex_lobby:EffectsChanged(effects)` when the effects change (and again when another resource starts
while one is on, so a restarted listener catches up), `valex_lobby:EventStarted(row)`, `valex_lobby:EventEnded(row)`.
`valex_shop` applies `credits` from `EffectsChanged` to everything players earn, `valex_pass` applies `xp` to its XP. A featured mode is shown by this
resource only; `valex_pvp` may read `getEffects().featured` to do more with it.

### Username screen

`client/naming.lua` and `nui_source/src/naming/`: on the first visit (or after staff `/resetname`) valex_core asks for a
username before the player loads. The screen opens over the loading screen with the game faded out, checks the name a
moment after the last key (free, taken with two free suggestions, or what is wrong), and Enter confirms. Escape does
nothing. After the name is given it stays up until the look editor's camera or the spawn takes over, so nothing flashes
between them. It asks again after a restart of valex_core or valex_lobby. Mock: `pnpm dev`,
`?naming=first|staff&type=<name>&confirm&slow&offline&nosuggest`.

Client net event: `valex_lobby:EventsChanged(summary)`, the next three events, to everyone when the schedule changes and
to a player once when they join.

## Tables

Created at start: `lobby_events` (staff events), `lobby_event_marks` (reminders and signups), `lobby_matches` (one row
per stay in an arena or a ranked match, written when the player leaves it, never during a fight). One-off events a week
after they ended, old marks and match rows past `Config.History.days` are deleted at start.

## Config (`shared/config.lua`)

`OpenOnJoin`, `Keys.menu`; `Place` (interior, box, floor, screens, the jet); `Scene` (camera and target in the player's
own axes, field of view, idle clip, light, the sky view); `Events` (weekly list, reminder lead, limits); `History`.

`Theme` is the look of the menu. `"christmas"` adds snow falling behind the pages, a string of lights under the top bar,
a hat on the logo and red candy-cane edges (`nui_source/src/shell/themes/`). Set it to `"default"` and restart
`valex_lobby` for the plain look; no rebuild is needed.

## Build

`./build.sh` installs and builds the UI into `nui/`. `pnpm dev` in `nui_source` shows the pages in a browser with mock data: `?page=events`,
`?state=empty|error|live|queued|inmatch`, `?noscene`; `board.html` is the screen board.

The UI imports the shared Valex component library (`@valex/ui` and its Vite preset) from the server's monorepo, which
is not in this repository, so the source does not build on its own. The built UI in `nui/` is included.

## Loops

| Loop | Side | Interval | Runs |
| --- | --- | --- | --- |
| Place check | client | 1000 ms | Always: is the player in the hangar box, have they fallen through. |
| Menu scene | client | Every frame | Only while the menu is open in the hangar: light, depth of field, hide HUD, hide players near the camera. |
| Nearby players | client | 250 ms | Same: which players stand near the camera. |
| Crosshair | client | Every frame | Only while the player's crosshair is on and a bullet gun (not a sniper) is held: hides the game reticle. |
| Escape key | client | Every frame | While no NUI has the focus and GTA's pause menu is shut: turns off GTA's Escape and opens the Escape menu. 50 ms otherwise. |
| Board countdown | DUI | 1000 ms | Only while the player is in the hangar; asleep outside it, with no timer. |
| Event schedule | server | One `SetTimeout` to the next reminder, start or end (at most 1 h) | Always. |
| Editor hand-off | client | 100 ms, at most 10 s | Only after a new player confirmed their username: waits for the look editor's camera, then closes the screen. |
| Name check | NUI | One 350 ms debounce | Only while the username screen is open and the player types. |
| Countdowns in the menu | NUI | 1000 ms | Only while a page with a countdown is open. A closed menu renders nothing. |

Settings have no loop: they are sent to valex_ui once when they change.
