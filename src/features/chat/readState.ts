import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Which messages this device has seen, per group. Stored on the phone only (no database change),
 * so unread dots are per device and don't sync between devices.
 */
const key = (profileId: string) => `chat:lastRead:${profileId}`;

export async function loadLastRead(profileId: string): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(key(profileId));
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export async function markRead(profileId: string, groupId: string, iso: string): Promise<void> {
  try {
    const all = await loadLastRead(profileId);
    if (all[groupId] && all[groupId] >= iso) return;
    all[groupId] = iso;
    await AsyncStorage.setItem(key(profileId), JSON.stringify(all));
  } catch {
    /* unread dots are a convenience; ignore storage problems */
  }
}