// Saving on this iPad only (IndexedDB). Nothing is ever sent anywhere.

let db: Promise<IDBDatabase> | null = null;
type Store = 'kv' | 'played';

function open() {
  return (db ??= new Promise((ok, no) => {
    const r = indexedDB.open('dollhouse', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('kv');
      r.result.createObjectStore('played', { autoIncrement: true });
    };
    r.onsuccess = () => {
      r.result.onclose = () => { db = null; }; // iPadOS can close it while asleep
      ok(r.result);
    };
    r.onerror = () => { db = null; no(r.error); };
  }));
}
/** Runs once more on a fresh connection, because iPadOS sometimes drops it after sleep. */
async function twice<T>(job: () => Promise<T>) {
  try { return await job(); } catch { db = null; return job(); }
}
function ask<T>(store: Store, f: (s: IDBObjectStore) => IDBRequest) {
  return twice(async () => {
    const d = await open();
    return new Promise<T>((ok, no) => {
      const r = f(d.transaction(store).objectStore(store));
      r.onsuccess = () => ok(r.result as T);
      r.onerror = () => no(r.error);
    });
  });
}
/** Everything in one change: either all of it is written or none of it. */
function change(f: (kv: IDBObjectStore, played: IDBObjectStore) => void) {
  return twice(async () => {
    const d = await open();
    return new Promise<void>((ok, no) => {
      const t = d.transaction(['kv', 'played'], 'readwrite');
      f(t.objectStore('kv'), t.objectStore('played'));
      t.oncomplete = () => ok();
      t.onabort = t.onerror = () => no(t.error);
    });
  });
}

export const load = <T>(key: string) => ask<T | undefined>('kv', (s) => s.get(key));
export const all = <T>(store: Store) => ask<T[]>(store, (s) => s.getAll());
export const save = (store: Store, value: unknown, key?: string) => change((kv, played) => { (store === 'kv' ? kv : played).put(value, key); });

export interface Backup { app: 'dollhouse'; version: 1; kv: Record<string, unknown>; played: unknown[] }
export async function backup(): Promise<Backup> {
  const [keys, values, played] = [await ask<IDBValidKey[]>('kv', (s) => s.getAllKeys()), await all<unknown>('kv'), await all<unknown>('played')];
  return { app: 'dollhouse', version: 1, kv: Object.fromEntries(keys.map((k, i) => [String(k), values[i]])), played };
}
export function isBackup(b: unknown): b is Backup {
  const x = b as Backup;
  return !!x && x.app === 'dollhouse' && x.version === 1 && !!x.kv && typeof x.kv === 'object' && Array.isArray(x.played) && Array.isArray((x.kv.family as { players?: unknown[] } | undefined)?.players);
}
/** Replaces everything on this iPad with the backup. */
export const restore = (b: Backup) => change((kv, played) => {
  kv.clear(); played.clear();
  for (const [k, v] of Object.entries(b.kv)) kv.put(v, k);
  for (const p of b.played) played.add(p);
});
/** Forgets the rooms and play notes of one player. family is what stays. */
export const forget = (who: string, family: unknown) => change((kv, played) => {
  kv.put(family, 'family');
  kv.delete(IDBKeyRange.bound(`${who}:`, `${who}:\uffff`));
  const c = played.openCursor();
  c.onsuccess = () => {
    if (!c.result) return;
    if ((c.result.value as { who?: string }).who === who) c.result.delete();
    c.result.continue();
  };
});
