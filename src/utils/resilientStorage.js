import AsyncStorage from "@react-native-async-storage/async-storage";

const memory = new Map();
let preferMemory = false;

export async function probeAsyncStorage() {
  try {
    const key = "__ssg_storage_probe__";
    await AsyncStorage.setItem(key, "ok");
    await AsyncStorage.removeItem(key);
    preferMemory = false;
    return true;
  } catch {
    preferMemory = true;
    console.warn(
      "[Storage] AsyncStorage kullanılamıyor; geçici bellek modu (Expo yeniden başlatın)."
    );
    return false;
  }
}

const resilientStorage = {
  getItem: async (key) => {
    if (preferMemory) return memory.get(key) ?? null;
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      preferMemory = true;
      return memory.get(key) ?? null;
    }
  },
  setItem: async (key, value) => {
    memory.set(key, value);
    if (preferMemory) return;
    try {
      await AsyncStorage.setItem(key, value);
    } catch (e) {
      preferMemory = true;
      console.warn("[Storage] setItem failed:", e?.message);
    }
  },
  removeItem: async (key) => {
    memory.delete(key);
    if (preferMemory) return;
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      preferMemory = true;
    }
  },
};

export { AsyncStorage };
export default resilientStorage;
