import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.js';
import { skyForestApartment } from '../src/apartment.js';

const memory = (start = {}) => {
  const data = new Map(Object.entries(start));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
};

test('each design keeps its own changes, also after a reload', () => {
  const storage = memory();
  const store = createStore(() => {}, storage);
  store.commit([]);
  store.create('Sky Forest apartment', skyForestApartment());
  const apartmentId = store.current.id;
  const apartment = store.items.length;
  store.open('sample');
  assert.equal(store.items.length, 0);

  assert.ok(store.duplicate('Version 2'));
  store.commit(createStore(() => {}, memory()).items);
  store.open('sample');
  assert.equal(store.items.length, 0);

  const reloaded = createStore(() => {}, storage);
  assert.deepEqual(reloaded.designs.map((d) => d.name), ['Sample house', 'Sky Forest apartment', 'Version 2']);
  assert.equal(reloaded.current.name, 'Sample house');
  reloaded.open(apartmentId);
  assert.equal(reloaded.items.length, apartment);
});

test('undo stays within one design', () => {
  const store = createStore(() => {}, memory());
  const count = store.items.length;
  store.duplicate('Copy');
  store.undo();
  assert.equal(store.items.length, count);
  store.commit([]);
  store.open('sample');
  store.undo();
  assert.equal(store.items.length, count);
});

test('the design saved by the earlier version is carried over', () => {
  const old = JSON.stringify({ items: [] });
  const storage = memory({ 'architect-simulator:v1': old });
  const store = createStore(() => {}, storage);
  assert.equal(store.current.name, 'My house');
  assert.equal(store.items.length, 0);
  assert.equal(storage.getItem('architect-simulator:v1'), old);
});

test('names stay unique and deleting the last design opens a fresh sample', () => {
  const store = createStore(() => {}, memory());
  store.duplicate('Sample house');
  assert.equal(store.current.name, 'Sample house (2)');
  store.remove();
  store.remove();
  assert.deepEqual(store.designs.map((d) => d.name), ['Sample house']);
  assert.ok(store.items.length > 0);
});

test('a design that cannot be read is left untouched', () => {
  const storage = memory({
    'architect-simulator:designs': JSON.stringify({ current: 'x', list: [{ id: 'x', name: 'Broken' }] }),
    'architect-simulator:design:x': 'not json',
  });
  const store = createStore(() => {}, storage);
  assert.equal(store.current.name, 'Sample house');
  assert.equal(storage.getItem('architect-simulator:design:x'), 'not json');
});
