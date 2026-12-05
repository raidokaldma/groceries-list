import type { Product } from '../shared/products';
import { identifyProduct } from '../shared/products';
import { parseItemInput } from '../shared/quantity';
import { createChangeSet, type ChangeSet } from '../data/changeSet';
import { findItem, list } from './groceryList.svelte';
import { reactivatedFields } from './itemChanges';

/** A comma between digits is a decimal comma ("1,5 kg"), so it doesn't split. */
const ITEM_SEPARATOR = /(?<!\d),|,(?!\d)/;

/**
 * Adds typed input like "2 piima", or a picked suggestion with the quantity typed so far.
 * Typed input with commas, like "piim, 2 leiba", adds one item per part. Returns the new items' ids in typed order.
 */
export function addItems(input: string, picked?: Product): string[] {
  const parts = picked ? [input] : input.split(ITEM_SEPARATOR);
  const now = Date.now();
  const changes = createChangeSet();
  const ids: string[] = [];
  for (const part of parts) {
    const id = addOne(changes, part, picked, now - ids.length);
    if (id) ids.push(id);
  }
  if (ids.length) changes.commit();
  return ids;
}

/** Adds one item to the change set; `addedAt` keeps items added together in typed order on the newest-first list. */
function addOne(changes: ChangeSet, input: string, picked: Product | undefined, addedAt: number): string | undefined {
  const { name, quantity } = parseItemInput(input);
  if (!picked && !name.trim()) return undefined;
  const product = picked ?? identifyProduct(name, list.history);
  const id = changes.addItem({
    name: product.name,
    key: product.key,
    quantity,
    department: product.department,
    status: 'active',
    addedAt,
  });
  changes.updateHistory(product.key, { name: product.name, department: product.department, countAs: 'add' });
  return id;
}

/** Puts a bought item back on the list. */
export function readdItem(id: string): void {
  const item = findItem(id);
  if (!item) return;
  const changes = createChangeSet();
  changes.updateItem(id, reactivatedFields());
  changes.updateHistory(item.key, { name: item.name, department: item.department, countAs: 'add' });
  changes.commit();
}
