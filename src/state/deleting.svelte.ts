import type { HistoryEntry, Item } from '../shared/types';
import { createChangeSet } from '../data/changeSet';
import { findItem, list } from './groceryList.svelte';
import { checkedItems } from './checking';

/** What a delete removed, so undo can put it back. */
export interface DeletedItem {
  item: Item;
  historyEntry?: HistoryEntry;
}

/** Deletes an item and forgets its product, so a mistakenly added product stops being suggested. */
export function deleteItem(id: string): DeletedItem | undefined {
  const item = findItem(id);
  if (!item) return undefined;
  const historyEntry = list.history[item.key];
  checkedItems.delete(id);
  const changes = createChangeSet();
  changes.deleteItem(id);
  if (historyEntry) changes.deleteHistory(item.key);
  changes.commit();
  return $state.snapshot({ item, historyEntry }) as DeletedItem;
}

/** Puts a deleted item back as it was, with its original id, and restores its product's history. */
export function restoreItem({ item, historyEntry }: DeletedItem): void {
  const changes = createChangeSet();
  changes.restoreItem(item);
  if (historyEntry) changes.restoreHistory(historyEntry);
  changes.commit();
}
