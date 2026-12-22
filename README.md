# escape-room-game

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/herosmeal/escape-room-game/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/herosmeal/escape-room-game/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Vault** is a complete, original escape-room game in a single static page — no build step, no image or audio assets, no network requests. You are locked in a clockmaker's study at night: rain on the window, a grandfather clock stopped at 7:19, a banker's lamp still warm, and one oak door wearing three locks and a chain. Everything you need is already in the room, most of it in plain sight.

**The three locks.** A brass keyhole, a four-digit keypad, and a rotary dial with a three-stop combination. Each lock has its own chain across the door, and each chain sags and fades as its lock opens, so the room itself shows your progress alongside the KEY / CODE / DIAL pips in the HUD. Open all three and click the door to walk out into the dawn.

**The chain of clues.** A rug with a folded corner hides the brass key, which opens both the door's key lock and the desk drawer — inside are a screwdriver and a torn note: *"She left at the hour the clock keeps. — M"* The stopped clock and the painting's plaque ("For the hour she left") have been showing that hour all along; it is the keypad code, as HHMM. The screwdriver opens the vent grille, behind which the dial's combination is etched in Roman numerals — echoed, for the observant, in gilt on a book spine. Turn the dial to each stop and seat it with the centre button.

**Playing.** Mouse: hover to outline anything examinable, click to look closer; found items collect in the inventory bar along the bottom — select one, then click where it belongs. Keyboard: `1`–`3` select inventory, `Tab` cycles hotspots with `Enter` to activate, digits and `Enter` drive the keypad, arrow keys turn the dial, `H` asks for a hint, `Esc` steps back from any close-up. A timer, move counter, and a hint button that always knows the next step keep a first escape to about five minutes; the win screen reports your time, moves, and hints.

**Feel.** Every visual is canvas vector art drawn at runtime — lamplight flicker, swinging pendulum, rain streaks, drifting dust — animated on a fixed 120 Hz timestep with seeded randomness, so the room is identical on every load. Every sound is synthesized with WebAudio: rain, clock ticks, keypad beeps, screwdriver squeaks, dial clicks, and the deep clunk of each lock giving way. Screenshot scenes for the dossier are deterministic: `?shot=room|keypad|dial|win&seed=1` stages each frame by playing the real rules forward.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=k2gx7yjv&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
