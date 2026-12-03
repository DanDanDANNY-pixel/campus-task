import { isFirebaseConfigured } from "./firebaseConfig.js";

export const taskApi = {
  async syncWithCloud(_tasks) {
    if (!isFirebaseConfigured()) {
      return { synced: false, mode: "local-mock" };
    }
    return { synced: true, mode: "firebase" };
  },
};
