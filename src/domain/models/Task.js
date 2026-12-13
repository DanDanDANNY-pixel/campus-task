export const POST_TYPES = ["Tarea", "Evento", "Objeto perdido", "Aviso"];

export const AUDIENCES = [
  "Toda la comunidad",
  "Solo Estudiantes",
  "Solo Docentes y Coordinación",
  "Solo Personal / TI",
];

export const ROLES = [
  "Estudiante",
  "Docente",
  "Coordinador",
  "Administrativo",
  "Soporte TI",
  "Mantenimiento / Operativo",
  "Administrador",
];

export const ADMIN_ROLES = ["Administrador", "Soporte TI"];
export const HIDE_POST_ROLES = ["Administrador", "Soporte TI", "Coordinador"];
export const ROLE_AUTH_CODES = {
  Docente: "DOC-2026",
  Coordinador: "COORD-2026",
  Administrativo: "ADMON-2026",
  "Soporte TI": "TI-2026",
  "Mantenimiento / Operativo": "MANT-2026",
  Administrador: "ADMIN-2026",
};

export function canHidePost(user) {
  return Boolean(user && HIDE_POST_ROLES.includes(user.role));
}


export const SECURITY_LOG_ROLES = ["Administrador", "Soporte TI"];

export function canViewSecurityLogs(user) {
  return Boolean(user && SECURITY_LOG_ROLES.includes(user.role));
}

export function canDeletePost(post, user) {
  if (!user) return false;
  if (post.requesterEmail === user.email) return true;
  return ADMIN_ROLES.includes(user.role);
}

export function canUserSeePost(post, user) {
  const audience = post.audience || "Toda la comunidad";
  if (audience === "Toda la comunidad") return true;
  if (user && post.requesterEmail === user.email) return true;
  const role = user?.role || "Estudiante";
  if (role === "Administrador") return true;
  if (audience === "Solo Estudiantes") return role === "Estudiante";
  if (audience === "Solo Docentes y Coordinación") {
    return role === "Docente" || role === "Coordinador";
  }
  if (audience === "Solo Personal / TI") {
    return ["Administrativo", "Soporte TI", "Mantenimiento / Operativo"].includes(role);
  }
  return true;
}

export function createTask({
  id = crypto.randomUUID(),
  type = "Tarea",
  audience = "Toda la comunidad",
  title,
  description,
  reward = 0,
  location,
  deadline,
  authorName = "Usuario",
  authorRole = "Estudiante",
  requesterEmail,
  imageDataUrl = "",
  likes = 0,
  likedByMe = false,
  reported = false,
  hidden = false,
  status = "Disponible",
  messages = [],
  createdAt = new Date().toISOString(),
}) {
  return {
    id,
    type,
    audience,
    title,
    description,
    reward: Number(reward || 0),
    location,
    deadline,
    authorName,
    authorRole,
    requesterEmail,
    imageDataUrl,
    likes,
    likedByMe,
    reported,
    hidden,
    status,
    messages,
    createdAt,
  };
}
