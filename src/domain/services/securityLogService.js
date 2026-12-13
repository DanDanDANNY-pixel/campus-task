const LOG_KEY = "campus_task_security_logs_v1";
const MAX_LOGS = 100;

function readStorage() {
  try {
    if (typeof localStorage === "undefined") return [];
    const raw = localStorage.getItem(LOG_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStorage(logs) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, MAX_LOGS)));
  } catch {
    // Ignorar errores de almacenamiento en entornos restringidos
  }
}

export const securityLogService = {
  record(event, { email = "anonimo", detail = "", severity = "INFO" } = {}) {
    const now = new Date();
    const entry = {
      id: `log_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: now.toISOString(),
      localTime: now.toLocaleString("es-MX", {
        dateStyle: "short",
        timeStyle: "medium",
      }),
      event,
      severity,
      email,
      detail,
    };
    const next = [entry, ...readStorage()];
    writeStorage(next);
    return entry;
  },

  getAll() {
    return readStorage();
  },

  clear() {
    writeStorage([]);
  },
};
