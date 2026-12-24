# User documentation coverage

Last inventoried 2026-12-24. Paths are under `src/content/docs/en/`. "Gap" means no
step-by-step page for a normal user. Developer and server-operator docs are not counted.

## TMC (moddingcommunity.com)

| Feature | Doc | Status |
| --- | --- | --- |
| Sign up / sign in (email code, providers) | tutorials/first-visit, start/account | Updated, sign-in shot |
| Two-factor, linked sign-ins | tutorials/account | Run on dev, shots (codes and key covered); recovery sign-in and linking a provider not run |
| Sessions | tutorials/first-visit, account/security | Steps, shot |
| Browse games, mods, servers | tutorials/first-visit | Written, shots |
| Browse everything, search, categories, external sources | start/discover | Steps, shots |
| Create and edit apps, mods, assets, servers, communities, articles, collections, groups | content/* | Steps, shots |
| Player stats tab, stats privacy | start/discover | Written from source; no shot |
| Subscribe to content | tutorials/account | Run on dev, shots |
| Add and claim a server | tutorials/sharing, servers/listing | Add and token run on dev, shots; ownership verification not run |
| Parties | parties/*, tutorials/sharing | Steps for create, join, invite, host, chat, matchmaking; shots |
| Booking a server for a party, taking bookings | parties/hosting, content/servers | Written from source; no shots |
| Notifications, privacy, profile, uploads, keys | account/* | Steps, shots |
| Upload a mod or asset, releases | content/mods, content/assets, content/relations/releases, tutorials/sharing | Steps, shots |
| Comments | tutorials/account | Run on dev, shot |
| Reviews, discussions, follows, ratings | community/comments-and-reviews, community/discussions, content/relations/following, content/relations/engagement | Written |
| Friends, messages, party chat | community/friends, community/messages, parties/joining, tutorials/account | Written, shots |
| Points, stores, supporter subscription | tutorials/account, tutorials/player | Points shot; supporter partial |
| Reporting content, penalties | community/* | Existing |
| Report a bug, feedback, contact | community/bugs-and-feedback, community/contact, tutorials/account | Written, shots; there is no contact form |
| Device code | tutorials/account | Page shot; code exchange not run |

## GameSpice website (redesign branch)

| Feature | Doc | Status |
| --- | --- | --- |
| Games list and game page, solo and quick play | tutorials/gamespice, tutorials/player | Written, shots (mock data) |
| Server list and filters | tutorials/gamespice | Written, shot |
| Lobbies and create a lobby | tutorials/gamespice | Signed-in create run on dev.gamespice.net, shots; joining not run |
| Workshop browse and subscriptions | tutorials/gamespice, account/workshop | Written, shot |
| Avatar, outfits, storage | tutorials/gamespice, tutorials/player | Account pages; storage shot; avatar editor not pictured (CSP blocks its textures) |
| Store and buying | tutorials/player | Existing (old UI shots) |
| Account settings | tutorials/gamespice | Written, shot |
| Developers page | none | Gap |
| App download page | tutorials/app | Written, shot |

## GameSpice app

| Feature | Doc | Status |
| --- | --- | --- |
| Install per OS, Linux one-liner, uninstall | tutorials/app, app/index | Written from app docs; installers not run |
| Device-code sign-in, sign out, devices | tutorials/app | Written from code |
| Play, join servers, favourites | tutorials/app, app/games | Written, shots |
| Mods, sandboxes, downloads | tutorials/app | Written, shots |
| Friends and party invites | tutorials/app, app/friends | Written, shot |
| Workshop, settings, updates | tutorials/app, app/updates | Written; settings shot |
| Store, Stores, Stats, Avatar, My GameSpice | app/workshop-store, app/stats, app/avatar, app/browse | Written |
| Messages, Console, RCON, live monitor and alerts | app/friends, app/console, app/servers | Written |
| Importing mods from other managers, .mrpack export, plugins | app/mods, app/sandboxes, app/settings | Written |

## Screenshot sources (24 December 2026)

- `tmc-2fa*`, `tmc-connections`, `tmc-subscri*`, `tmc-server-add`, `tmc-claim`, `tmc-party*`,
  `tmc-mod-*`, `tmc-comment`, `tmc-friend-request`, `tmc-message`, `tmc-points`, `tmc-device`,
  `tmc-bug`, `tmc-feedback`: the TMC development stack, test accounts.
- `gs-u-*`: dev.gamespice.net, same accounts.
- `gs-web-*`: local redesign build in mock mode. Re-capture after the redesign's visual fixes land:
  `gs-web-app`, `gs-web-game`, `gs-web-home`, `gs-web-lobbies`, `gs-web-new-lobby`,
  `gs-web-servers`, `gs-web-workshop`.
- Out of date, re-capture: `gs-u-lobby-confirm` (shows "Create as" with no name, since fixed)
  and `tmc-party-create` (fallback font, since fixed).
- Before committing a picture, cover real members' names and faces, codes, keys and QR codes
  with a solid fill, never a blur.
