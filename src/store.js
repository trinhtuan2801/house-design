// A design is a list of items. Each design is saved in the browser under its own name,
// and has its own undo history.
import { CATALOG } from './catalog.js';
import { sampleHouse } from './sample.js';
import { skyForestApartment } from './apartment.js';

const OLD_KEY = 'architect-simulator:v1'; // the single design saved by earlier versions
const INDEX_KEY = 'architect-simulator:designs';
const designKey = (id) => `architect-simulator:design:${id}`;
const TEMPLATES = {
  sample: { name: 'Sample house', build: sampleHouse },
  apartment: { name: 'Sky Forest apartment', build: skyForestApartment },
};
const COLOR = /^#[0-9a-f]{6}$/i;

export function parseHouse(text) {
  const items = JSON.parse(text).items;
  const valid =
    Array.isArray(items) &&
    items.every(
      (i) =>
        i &&
        Object.hasOwn(CATALOG, i.type) &&
        typeof i.id === 'string' &&
        [i.x, i.y, i.z, i.rot, i.w, i.h, i.d].every(Number.isFinite) &&
        [i.w, i.h, i.d].every((n) => n > 0) &&
        COLOR.test(i.color) &&
        (i.type !== 'room' || COLOR.test(i.floorColor)),
    );
  if (!valid) throw new Error('This file is not a house design.');
  return items;
}

export function createStore(onChange, storage = localStorage) {
  // The list of designs and which one is open.
  let index = { current: null, list: [] };
  let items = [];
  let history = { past: [], future: [] };
  let last = '[]';
  const histories = new Map();

  const write = (key, value) => {
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn('Could not save the design.', error);
      return false;
    }
  };

  const read = (id) => {
    try {
      const saved = storage.getItem(designKey(id));
      return saved ? parseHouse(saved) : null;
    } catch (error) {
      console.warn('Could not load the saved design.', error);
      return null;
    }
  };

  const persist = () => write(designKey(index.current), { items }) && write(INDEX_KEY, index);

  const show = (id, next) => {
    index.current = id;
    items = next;
    last = JSON.stringify(items);
    history = histories.get(id) ?? { past: [], future: [] };
    histories.set(id, history);
    write(INDEX_KEY, index);
    onChange();
  };

  // Saves a new design and opens it. Returns false when the browser cannot store it.
  const add = (id, name, next) => {
    const list = [...index.list, { id, name }];
    if (!write(designKey(id), { items: next }) || !write(INDEX_KEY, { current: id, list })) return false;
    index.list = list;
    show(id, next);
    return true;
  };

  const newId = () => `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  // Two designs never share a name, so they can be told apart in the list.
  const freeName = (wanted, ownId) => {
    const base = wanted.trim() || 'My house';
    const taken = (name) => index.list.some((d) => d.id !== ownId && d.name === name);
    let name = base;
    for (let n = 2; taken(name); n += 1) name = `${base} (${n})`;
    return name;
  };

  const open = (id) => {
    const next = index.list.some((d) => d.id === id) && read(id);
    if (!next) return false;
    show(id, next);
    return true;
  };

  const openTemplate = (id) => {
    if (index.list.some((d) => d.id === id)) return open(id);
    return add(id, freeName(TEMPLATES[id].name), TEMPLATES[id].build());
  };

  const start = () => {
    try {
      const saved = JSON.parse(storage.getItem(INDEX_KEY));
      if (saved && Array.isArray(saved.list)) index = saved;
    } catch (error) {
      console.warn('Could not load the list of designs.', error);
    }
    const first = [index.current, ...index.list.map((d) => d.id)].find((id) => index.list.some((d) => d.id === id) && read(id));
    if (first) return show(first, read(first));

    // First visit with named designs: carry over the design saved by the earlier version.
    let old = null;
    try {
      const saved = storage.getItem(OLD_KEY);
      if (saved && !index.list.length) old = parseHouse(saved);
    } catch (error) {
      console.warn('Could not load the earlier design.', error);
    }
    // A design that cannot be read stays in storage untouched. A new one is opened beside it.
    const fallback = index.list.some((d) => d.id === 'sample') ? newId() : 'sample';
    const [id, name, next] = old ? [newId(), 'My house', old] : [fallback, freeName('Sample house'), sampleHouse()];
    if (!add(id, name, next)) {
      index = { current: id, list: [{ id, name }] };
      show(id, next);
    }
  };

  const restore = (snapshot) => {
    last = snapshot;
    items = JSON.parse(snapshot);
    persist();
    onChange();
  };

  const store = {
    get items() {
      return items;
    },
    find: (id) => items.find((i) => i.id === id),
    get designs() {
      return index.list;
    },
    get current() {
      return index.list.find((d) => d.id === index.current);
    },
    open,
    // Keeps a copy of the open design under a new name and continues on the copy.
    duplicate: (name) => add(newId(), freeName(name), JSON.parse(JSON.stringify(items))),
    // Adds a new or imported design, leaving the others as they are.
    create: (name, next) => add(newId(), freeName(name), next),
    rename(name) {
      if (!name.trim()) return;
      store.current.name = freeName(name, index.current);
      write(INDEX_KEY, index);
      onChange();
    },
    // Deletes the open design and opens another one.
    remove() {
      const gone = index.current;
      index.list = index.list.filter((d) => d.id !== gone);
      storage.removeItem(designKey(gone));
      histories.delete(gone);
      if (!index.list.some((d) => open(d.id))) openTemplate('sample');
    },
    // Call after changing items in place. It records one undo step.
    commit(next = items) {
      items = next;
      const snapshot = JSON.stringify(items);
      if (snapshot === last) return;
      history.past.push(last);
      if (history.past.length > 100) history.past.shift();
      history.future = [];
      last = snapshot;
      persist();
      onChange();
    },
    undo() {
      if (!history.past.length) return;
      history.future.push(last);
      restore(history.past.pop());
    },
    redo() {
      if (!history.future.length) return;
      history.past.push(last);
      restore(history.future.pop());
    },
  };

  // Nothing is drawn yet while the store is being created, so do not report this first change.
  const report = onChange;
  onChange = () => {};
  start();
  onChange = report;
  return store;
}
