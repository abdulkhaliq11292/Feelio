// utils/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "mood_entries";

export type MoodEntry = {
  date: string;   // e.g. "2025-08-20"
  mood: string;   // e.g. "😄"
  note: string;   // free text
};

// What we actually store (adds id + createdAt)
type StoredEntry = MoodEntry & {
  id: string;
  createdAt: string; // ISO timestamp
};

function genId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Save a new entry (compatible with your current HomeScreen call).
 * Automatically adds id + createdAt.
 */
export async function saveEntry(entry: MoodEntry) {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEY);
    const list: StoredEntry[] = existing ? JSON.parse(existing) : [];
    const toSave: StoredEntry = {
      ...entry,
      id: genId(),
      createdAt: new Date().toISOString(),
    };
    list.push(toSave);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Error saving entry", e);
  }
}

/**
 * Get all entries. Also migrates any old items that lack id/createdAt.
 */
export async function getEntries(): Promise<StoredEntry[]> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEY);
    const raw: any[] = existing ? JSON.parse(existing) : [];

    let mutated = false;
    const normalized: StoredEntry[] = raw.map((e, i) => {
      if (!e.id) { e.id = genId(); mutated = true; }
      if (!e.createdAt) {
        // fall back to the date field or now
        e.createdAt = e.date ? new Date(e.date).toISOString() : new Date().toISOString();
        mutated = true;
      }
      return e as StoredEntry;
    });

    // Sort newest first
    normalized.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (mutated) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    }

    return normalized;
  } catch (e) {
    console.error("Error fetching entries", e);
    return [];
  }
}

/** Delete a single entry by id (persists). */
export async function deleteEntry(id: string) {
  try {
    const list = await getEntries();
    const filtered = list.filter((e) => e.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error("Error deleting entry", e);
  }
}

/** Clear all entries (persists). */
export async function clearEntries() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Error clearing entries", e);
  }
}
