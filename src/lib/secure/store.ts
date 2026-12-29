/** Where keys and history live: this browser only. */
export type Store = {
  get<T>(key: string): Promise<T | undefined>;
  /** Writes all entries or none; an undefined value deletes. */
  write(entries: [string, unknown][]): Promise<void>;
  list<T>(prefix: string): Promise<T[]>;
};

export function memoryStore(): Store {
  const data = new Map<string, unknown>();
  return {
    async get<T>(key: string) {
      return structuredClone(data.get(key)) as T | undefined;
    },
    async write(entries) {
      for (const [key, value] of entries) {
        if (value === undefined) data.delete(key);
        else data.set(key, structuredClone(value));
      }
    },
    async list<T>(prefix: string) {
      return [...data.keys()]
        .filter((key) => key.startsWith(prefix))
        .sort()
        .map((key) => structuredClone(data.get(key)) as T);
    },
  };
}

const settled = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

export async function browserStore(name = "puja-connect"): Promise<Store> {
  const opening = indexedDB.open(name, 1);
  opening.onupgradeneeded = () => opening.result.createObjectStore("data");
  const database = await settled(opening);
  const read = () => database.transaction("data").objectStore("data");
  return {
    get: <T>(key: string) => settled(read().get(key)) as Promise<T | undefined>,
    write(entries) {
      return new Promise((resolve, reject) => {
        const transaction = database.transaction("data", "readwrite");
        const data = transaction.objectStore("data");
        for (const [key, value] of entries) {
          if (value === undefined) data.delete(key);
          else data.put(value, key);
        }
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
    },
    list: <T>(prefix: string) => settled(read().getAll(IDBKeyRange.bound(prefix, `${prefix}\uffff`))) as Promise<T[]>,
  };
}
