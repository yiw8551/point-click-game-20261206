// The inventory: what Pip carries, and which item is in hand.
// One job: the strip at the bottom of the screen.

import { ITEMS } from './story.js';

export function createInventory() {
  return {
    items: [], // item ids, in pickup order
    selected: null, // item id in hand, or null
  };
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

export function giveItem(inv, id) {
  if (!hasItem(inv, id)) inv.items.push(id);
}

export function takeItem(inv, id) {
  inv.items = inv.items.filter((i) => i !== id);
  if (inv.selected === id) inv.selected = null;
}

export function toggleSelect(inv, id) {
  inv.selected = inv.selected === id ? null : id;
}

export function selectedName(inv) {
  if (!inv.selected) return null;
  return ITEMS[inv.selected].name;
}
