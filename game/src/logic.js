// The Clockmaker's Vault — pure puzzle logic, no DOM, no canvas.
// The whole escape is a three-lock chain on one door:
//   1. a brass key (hidden under the rug) turns the door's key lock — and also
//      opens the desk drawer, which holds a screwdriver and a torn note;
//   2. a keypad whose code is the hour the stopped grandfather clock keeps
//      (the note says so; the clock face has shown it all along);
//   3. a rotary dial whose combination is etched behind the vent grille,
//      which only the screwdriver can open.
// Every action returns { ok, message, sound } so the shell can narrate and
// sonify without knowing the rules. This module is imported by the browser
// shell and by the Node solve-path test alike.

export const KEYPAD_CODE = '0719';
export const DIAL_COMBO = [3, 7, 2];

export const ITEMS = {
  key: { name: 'Brass key', blurb: 'Warm from the floorboards. Teeth like a tiny skyline.' },
  screwdriver: { name: 'Screwdriver', blurb: 'Flat-head, amber handle, well loved.' },
  note: { name: 'Torn note', blurb: '“She left at the hour the clock keeps. — M”' },
};

export function freshState() {
  return {
    inventory: [],          // item ids, in pickup order
    selected: null,         // item id currently held up to use
    rugMoved: false,
    drawerOpen: false,
    ventOpen: false,
    locks: { key: false, pad: false, dial: false },
    padEntry: '',
    dialAt: 0,              // number the dial pointer rests on, 0..11
    dialEntered: [],        // confirmed stops so far
    hintsUsed: 0,
    moves: 0,
    won: false,
  };
}

const has = (s, id) => s.inventory.includes(id);
const locksOpen = (s) => Object.values(s.locks).filter(Boolean).length;

function give(s, id) {
  if (!has(s, id)) s.inventory.push(id);
}

function checkWin(s) {
  return locksOpen(s) === 3; // door is ready; walking out is its own click
}

/** Clicking a thing in the room. `id` is a hotspot id from the shell. */
export function clickHotspot(s, id) {
  s.moves += 1;
  switch (id) {
    case 'rug': {
      if (!s.rugMoved) {
        s.rugMoved = true;
        give(s, 'key');
        return ok('Under the rug: a brass key, exactly where a careful person would never leave one.', 'pickup');
      }
      return ok('Floorboards, dust, and the pale rectangle where the rug used to sit.', 'soft');
    }
    case 'drawer': {
      if (s.drawerOpen) return ok('The drawer stands open: ink, string, and a smell of cedar.', 'soft');
      if (s.selected === 'key') {
        s.drawerOpen = true;
        give(s, 'screwdriver');
        give(s, 'note');
        s.selected = null;
        return ok('The key turns. Inside: a screwdriver and a torn note. Both are yours now.', 'drawer');
      }
      return fail(has(s, 'key')
        ? 'Locked. The keyhole is brass, like something in your pocket. Select the key, then try.'
        : 'Locked. A small brass keyhole, polished by use.');
    }
    case 'vent': {
      if (s.ventOpen) {
        return ok('Etched into the duct, in a careful hand: III · VII · II. Three stops, in order.', 'soft');
      }
      if (s.selected === 'screwdriver') {
        s.ventOpen = true;
        s.selected = null;
        return ok('Four screws sigh out. Behind the grille, etched in the duct: III · VII · II.', 'screw');
      }
      return fail(has(s, 'screwdriver')
        ? 'Four flat-head screws. Select the screwdriver, then try.'
        : 'A vent grille, held by four flat-head screws. Something glints behind it.');
    }
    case 'doorKey': {
      if (s.locks.key) return ok('The key lock hangs open, chain slack.', 'soft');
      if (s.selected === 'key') {
        s.locks.key = true;
        s.selected = null;
        return finish(s, 'The brass key turns with a deep, satisfied clunk. One lock down.', 'unlock');
      }
      return fail(has(s, 'key')
        ? 'A heavy key lock. Select the brass key, then use it here.'
        : 'A heavy key lock. No key in sight — yet.');
    }
    case 'clock':
      return ok('The grandfather clock stopped long ago, hands frozen at 7:19. Its pendulum still swings, out of habit.', 'tick');
    case 'painting':
      return ok('A lighthouse at dusk, signed “M.” The brass plaque reads: “For the hour she left.”', 'soft');
    case 'books':
      return ok('Horology, tides, star charts. One spine is blank but for three gilt ticks: III, VII, II — a bookbinder’s joke, perhaps.', 'soft');
    case 'window':
      return ok('Rain on the glass, a moon like a coin. Three locks between you and that weather.', 'rain');
    case 'lamp':
      return ok('A green-shaded banker’s lamp. The only warm thing in the room, besides you.', 'soft');
    case 'plant':
      return ok('A fern, thriving on neglect and lamplight. No key in the pot. You checked. Twice, now.', 'soft');
    case 'desk':
      return ok('The clockmaker’s desk: loupe, tweezers, a disassembled escapement laid out like a tiny city.', 'soft');
    case 'door':
      if (locksOpen(s) === 3) {
        s.won = true;
        return ok('Rain, moonlight, and the whole wet street. You are out.', 'win');
      }
      return ok(locksOpen(s) === 0
        ? 'Oak, iron, and three locks: a keyhole, a keypad, and a rotary dial. A chain crosses all three.'
        : `Oak and iron. ${locksOpen(s)} of 3 locks open; the chain sags a little more each time.`, 'soft');
    default:
      return ok('Nothing there but lamplight.', 'soft');
  }
}

/** Press one keypad key: a digit, 'C' to clear, or 'E' to enter. */
export function pressPad(s, key) {
  if (s.locks.pad) return ok('The keypad glows green. This lock is done.', 'soft');
  if (key === 'C') {
    s.padEntry = '';
    return ok('Cleared.', 'beep');
  }
  if (key === 'E') {
    s.moves += 1;
    if (s.padEntry === KEYPAD_CODE) {
      s.locks.pad = true;
      s.padEntry = '';
      return finish(s, '0719. The hour she left. The keypad chimes and the second chain falls.', 'unlock');
    }
    const tried = s.padEntry;
    s.padEntry = '';
    return fail(tried.length < 4
      ? 'Four digits, the keypad insists. The hour, as HHMM.'
      : 'A flat buzz. Not that hour. The clock in this room has been telling you all along.');
  }
  if (/^[0-9]$/.test(key) && s.padEntry.length < 4) {
    s.padEntry += key;
    return { ok: true, message: null, sound: 'beep' };
  }
  return { ok: true, message: null, sound: 'soft' };
}

/** Turn the rotary dial by `delta` stops (wrapping 0..11). */
export function turnDial(s, delta) {
  s.dialAt = ((s.dialAt + delta) % 12 + 12) % 12;
  return { ok: true, message: null, sound: 'dial' };
}

/** Confirm the dial's current stop as the next number of the combination. */
export function confirmDial(s) {
  if (s.locks.dial) return ok('The dial spins free now. This lock is done.', 'soft');
  s.moves += 1;
  s.dialEntered.push(s.dialAt);
  const entered = s.dialEntered;
  const correctSoFar = entered.every((n, i) => n === DIAL_COMBO[i]);
  if (!correctSoFar) {
    s.dialEntered = [];
    return fail('A dull thunk; the dial resets. Three stops, in the order they were written down somewhere.');
  }
  if (entered.length === DIAL_COMBO.length) {
    s.locks.dial = true;
    s.dialEntered = [];
    return finish(s, 'III, VII, II. The vault dial yields with a sound like a held breath released.', 'unlock');
  }
  return ok(`Stop ${entered.length} of 3 seats with a click.`, 'dialLock');
}

/** Select (or deselect) an inventory item to use on the next hotspot. */
export function selectItem(s, id) {
  if (!has(s, id)) return fail('You do not have that.');
  s.selected = s.selected === id ? null : id;
  return ok(s.selected ? `${ITEMS[id].name} in hand. ${ITEMS[id].blurb}` : 'Put away.', 'soft');
}

const HINTS = [
  'Start low: rugs in locked rooms are never just rugs.',
  'The brass key fits more than the door. Try the desk drawer.',
  '“The hour the clock keeps.” Look at the clock face, then at the keypad. HHMM.',
  'Four flat-head screws guard the vent. You own exactly the tool for them.',
  'III · VII · II — turn the dial to each stop and press the centre to seat it.',
  'All three locks, then the door itself. You are nearly out.',
];

export function hint(s) {
  let stage = 0;
  if (has(s, 'key')) stage = 1;
  if (s.drawerOpen) stage = 2;
  if (s.locks.pad) stage = 3;
  if (s.ventOpen) stage = 4;
  if (locksOpen(s) === 3) stage = 5;
  s.hintsUsed += 1;
  return ok(HINTS[stage], 'hint');
}

function ok(message, sound) { return { ok: true, message, sound }; }
function fail(message) { return { ok: false, message, sound: 'buzz' }; }
function finish(s, message, sound) {
  if (checkWin(s)) return ok(`${message} The last chain falls. The door is yours — click it and walk out.`, 'win');
  return ok(message, sound);
}

export { locksOpen };
