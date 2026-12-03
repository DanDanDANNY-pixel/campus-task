export const firebaseConfig = {
  apiKey: "PENDIENTE_API_KEY",
  authDomain: "PENDIENTE_AUTH_DOMAIN",
  projectId: "PENDIENTE_PROJECT_ID",
};

export const isFirebaseConfigured = () =>
  firebaseConfig.apiKey !== "PENDIENTE_API_KEY";
