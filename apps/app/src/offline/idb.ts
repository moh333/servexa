/**
 * A small promise wrapper over IndexedDB, for what the app keeps on the
 * phone: cached reads, report drafts and the outbox of work to send.
 * IndexedDB rather than localStorage because photos are too large for it.
 */

const DB_NAME = 'servexa-app';
const DB_VERSION = 1;

export type StoreName = 'cache' | 'drafts' | 'outbox';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) {
    return dbPromise;
  }
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('cache')) {
        db.createObjectStore('cache');
      }
      if (!db.objectStoreNames.contains('drafts')) {
        db.createObjectStore('drafts');
      }
      if (!db.objectStoreNames.contains('outbox')) {
        const outbox = db.createObjectStore('outbox', { keyPath: 'seq', autoIncrement: true });
        outbox.createIndex('owner', 'owner', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('IndexedDB unavailable'));
    };
  });
  return dbPromise;
}

function done<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

async function store(name: StoreName, mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const db = await openDb();
  return db.transaction(name, mode).objectStore(name);
}

export async function idbGet<T>(name: StoreName, key: IDBValidKey): Promise<T | undefined> {
  return done((await store(name, 'readonly')).get(key)) as Promise<T | undefined>;
}

/** Returns the key: for the outbox, the generated sequence number. */
export async function idbPut(name: StoreName, value: unknown, key?: IDBValidKey): Promise<IDBValidKey> {
  const target = await store(name, 'readwrite');
  return done(key === undefined ? target.put(value) : target.put(value, key));
}

export async function idbDelete(name: StoreName, key: IDBValidKey): Promise<void> {
  await done((await store(name, 'readwrite')).delete(key));
}

export async function idbAllByIndex<T>(name: StoreName, index: string, value: IDBValidKey): Promise<T[]> {
  return done((await store(name, 'readonly')).index(index).getAll(value)) as Promise<T[]>;
}
