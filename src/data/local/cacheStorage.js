const STORAGE_KEY = "campus_task_offline_cache_v6";
const USER_KEY = "campus_task_user_v4";
const DM_KEY = "campus_task_dms_v2";
const DELETED_SEEDS_KEY = "campus_task_deleted_seeds_v1";

export const SEED_TASKS = [
  {
    id: "seed-1",
    type: "Tarea",
    audience: "Solo Estudiantes",
    title: "Impresión urgente de práctica (12 hojas)",
    description: "Necesito imprimir a color en papel opalina y entregar en el Edificio B, salón 204 antes de que empiece la clase de laboratorio.",
    reward: 45,
    location: "Edificio B - Salón 204",
    deadline: "Hoy 14:30",
    authorName: "Daniela Flores",
    authorRole: "Estudiante",
    requesterEmail: "daniela.flores@my.uvm.edu.mx",
    imageDataUrl: "",
    likes: 3,
    likedByMe: false,
    reported: false,
    status: "Disponible",
    messages: [{ sender: "Daniela Flores", text: "El archivo está listo para enviarse por chat.", time: "13:10" }],
  },
  {
    id: "seed-2",
    type: "Objeto perdido",
    audience: "Toda la comunidad",
    title: "Credencial estudiantil encontrada",
    description: "Se encontró cerca de las mesas de biblioteca planta baja junto a unos audífonos blancos. Escríbeme en comentarios o por DM para entregarla.",
    reward: 0,
    location: "Biblioteca - Planta Baja",
    deadline: "Hoy 18:00",
    authorName: "David Zaragoza",
    authorRole: "Estudiante",
    requesterEmail: "david.zaragoza@my.uvm.edu.mx",
    imageDataUrl: "",
    likes: 7,
    likedByMe: false,
    reported: false,
    status: "Disponible",
    messages: [{ sender: "Ana López", text: "Creo que es de mi compañero de grupo, ya le aviso.", time: "13:45" }],
  },
  {
    id: "seed-3",
    type: "Evento",
    audience: "Toda la comunidad",
    title: "Taller práctico: Seguridad en Apps Móviles",
    description: "Charla abierta sobre pruebas SAST/DAST, Firebase y desarrollo seguro en el auditorio principal. Habrá constancia de asistencia.",
    reward: 0,
    location: "Auditorio Central",
    deadline: "Jueves 11:00",
    authorName: "Coordinación TI",
    authorRole: "Coordinador",
    requesterEmail: "coordinacion.ti@campus.edu.mx",
    imageDataUrl: "",
    likes: 18,
    likedByMe: true,
    reported: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-1",
    type: "Tarea",
    audience: "Solo Estudiantes",
    title: "Compra de café americano y sándwich en cafetería",
    description: "Estoy en examen de Redes y no alcanzo a salir; necesito un café grande sin azúcar y un sándwich de pavo en el Edificio C, salón 102.",
    reward: 35,
    location: "Edificio C - Salón 102",
    deadline: "Hoy 13:15",
    authorName: "Sofía Ramírez",
    authorRole: "Estudiante",
    requesterEmail: "sofia.ramirez@my.uvm.edu.mx",
    imageDataUrl: "src/assets/img/cafe-sandwich.svg",
    likes: 4,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-2",
    type: "Tarea",
    audience: "Solo Estudiantes",
    title: "Préstamo de cargador USB-C de laptop por 2 horas",
    description: "Se me quedó el cargador en casa y mi laptop tiene 8% de batería. Estoy en las mesas de Biblioteca planta alta.",
    reward: 25,
    location: "Biblioteca - Planta Alta",
    deadline: "Hoy 16:00",
    authorName: "Mateo Hernández",
    authorRole: "Estudiante",
    requesterEmail: "mateo.hernandez@my.uvm.edu.mx",
    imageDataUrl: "",
    likes: 2,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-3",
    type: "Tarea",
    audience: "Toda la comunidad",
    title: "Apoyo para llevar 2 cajas de material al laboratorio",
    description: "Necesito ayuda para trasladar dos cajas ligeras con cables de red desde Almacén TI hasta el Laboratorio 3.",
    reward: 50,
    location: "Laboratorio de Cómputo 3",
    deadline: "Mañana 10:30",
    authorName: "Ing. Ricardo Vega",
    authorRole: "Docente",
    requesterEmail: "ricardo.vega@campus.edu.mx",
    imageDataUrl: "",
    likes: 6,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-4",
    type: "Evento",
    audience: "Toda la comunidad",
    title: "Torneo Relámpago de Voleibol Mixto Intercarreras",
    description: "Inscripciones abiertas para equipos de 6 personas. Habrá hidratación gratuita y premios para los primeros dos lugares.",
    reward: 0,
    location: "Cancha de Voleibol",
    deadline: "Viernes 15:00",
    authorName: "Deportes Campus Sur",
    authorRole: "Coordinador",
    requesterEmail: "deportes@campus.edu.mx",
    imageDataUrl: "src/assets/img/torneo-voleibol.svg",
    likes: 24,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-5",
    type: "Evento",
    audience: "Solo Estudiantes",
    title: "Club de Programación Competitiva y Entrevistas Técnicas",
    description: "Sesión semanal para practicar estructuras de datos, algoritmos y tips para prácticas profesionales en tecnología.",
    reward: 0,
    location: "Edificio A - Aula 108",
    deadline: "Miércoles 17:00",
    authorName: "Comunidad Dev UVM",
    authorRole: "Estudiante",
    requesterEmail: "devclub@my.uvm.edu.mx",
    imageDataUrl: "",
    likes: 15,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-6",
    type: "Evento",
    audience: "Toda la comunidad",
    title: "Feria de Servicio Social y Bolsa de Trabajo 2026",
    description: "Empresas de TI, diseño e ingeniería estarán recibiendo CVs y ofreciendo vacantes de medio tiempo para estudiantes.",
    reward: 0,
    location: "Explanada Principal",
    deadline: "Lunes 10:00",
    authorName: "Vinculación Estudiantil",
    authorRole: "Administrativo",
    requesterEmail: "vinculacion@campus.edu.mx",
    imageDataUrl: "src/assets/img/feria-empleo.svg",
    likes: 31,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-7",
    type: "Objeto perdido",
    audience: "Toda la comunidad",
    title: "Termo metálico azul encontrado en cafetería",
    description: "Alguien dejó olvidado un termo azul marino con stickers de programación en las mesas exteriores de cafetería.",
    reward: 0,
    location: "Cafetería - Área exterior",
    deadline: "Hoy 19:00",
    authorName: "Valeria Morales",
    authorRole: "Estudiante",
    requesterEmail: "valeria.morales@my.uvm.edu.mx",
    imageDataUrl: "src/assets/img/termo-azul.svg",
    likes: 5,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-8",
    type: "Objeto perdido",
    audience: "Toda la comunidad",
    title: "Llaves de coche con llavero rojo extraviadas",
    description: "Se me cayeron unas llaves marca Nissan con llavero rojo entre el estacionamiento 2 y el Edificio B. Agradezco cualquier aviso.",
    reward: 0,
    location: "Estacionamiento 2",
    deadline: "Hoy 20:00",
    authorName: "Diego Navarro",
    authorRole: "Estudiante",
    requesterEmail: "diego.navarro@my.uvm.edu.mx",
    imageDataUrl: "",
    likes: 9,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-9",
    type: "Objeto perdido",
    audience: "Toda la comunidad",
    title: "Calculadora científica Casio encontrada en B-201",
    description: "La dejé en vigilancia de la entrada principal para que el dueño pase a recogerla presentando su credencial.",
    reward: 0,
    location: "Caseta de Vigilancia",
    deadline: "Mañana 18:00",
    authorName: "Mtra. Laura Pineda",
    authorRole: "Docente",
    requesterEmail: "laura.pineda@campus.edu.mx",
    imageDataUrl: "src/assets/img/calculadora.svg",
    likes: 11,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-10",
    type: "Aviso",
    audience: "Toda la comunidad",
    title: "Mantenimiento preventivo de red Wi-Fi en Edificio B",
    description: "Habrá intermitencia breve de 15 minutos en la red inalámbrica del Edificio B entre las 14:00 y 14:30 hrs por actualización de seguridad.",
    reward: 0,
    location: "Edificio B - Todo el edificio",
    deadline: "Hoy 14:30",
    authorName: "Soporte TI Campus",
    authorRole: "Soporte TI",
    requesterEmail: "soporte.ti@campus.edu.mx",
    imageDataUrl: "src/assets/img/wifi-mantenimiento.svg",
    likes: 14,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-11",
    type: "Aviso",
    audience: "Toda la comunidad",
    title: "Horario extendido de Biblioteca por semana de finales",
    description: "Durante esta semana la Biblioteca permanecerá abierta hasta las 21:30 hrs con salas de estudio grupal disponibles.",
    reward: 0,
    location: "Biblioteca Central",
    deadline: "Toda la semana",
    authorName: "Servicios Escolares",
    authorRole: "Administrativo",
    requesterEmail: "escolares@campus.edu.mx",
    imageDataUrl: "",
    likes: 27,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
  {
    id: "seed-extra-12",
    type: "Aviso",
    audience: "Solo Docentes y Coordinación",
    title: "Fecha límite de captura de calificaciones parciales",
    description: "Recordatorio para docentes: el sistema de actas cierra el viernes a las 18:00 hrs. Cualquier incidencia reportarla a Coordinación.",
    reward: 0,
    location: "Plataforma Académica",
    deadline: "Viernes 18:00",
    authorName: "Coordinación Académica",
    authorRole: "Coordinador",
    requesterEmail: "coordinacion.acad@campus.edu.mx",
    imageDataUrl: "",
    likes: 8,
    likedByMe: false,
    reported: false,
    hidden: false,
    status: "Disponible",
    messages: [],
  },
];

const SEED_DMS = [
  {
    id: "dm-1",
    peerName: "David Zaragoza",
    peerRole: "Estudiante",
    peerEmail: "david.zaragoza@my.uvm.edu.mx",
    status: "accepted",
    messages: [
      { sender: "David Zaragoza", text: "¡Hola! Ya voy saliendo hacia biblioteca con las copias.", time: "13:20" },
    ],
  },
  {
    id: "dm-2",
    peerName: "Carlos Méndez",
    peerRole: "Administrativo",
    peerEmail: "carlos.mendez@campus.edu.mx",
    status: "pending",
    messages: [
      { sender: "Carlos Méndez", text: "Hola, ¿sigues disponible para apoyar en coordinación esta tarde?", time: "14:05" },
    ],
  },
];

const DEFAULT_TRANSACTIONS = [
  { id: "tx-1", title: "Entrega de copias en Edificio A", date: "Hoy, 11:20", amount: 45, type: "income" },
  { id: "tx-2", title: "Compra de café en cafetería", date: "Ayer, 16:05", amount: 35, type: "expense" },
  { id: "tx-3", title: "Asesoría rápida de SQLite", date: "28 Nov", amount: 175, type: "income" },
];

const DEFAULT_HISTORY = [
  { id: "h-1", title: "Entrega de copias en Edificio A", date: "Hoy, 11:20", role: "Realizada", status: "Completada", rating: 5, amount: 45 },
  { id: "h-2", title: "Compra de café en cafetería", date: "Ayer, 16:05", role: "Solicitada", status: "Completada", rating: 5, amount: 35 },
  { id: "h-3", title: "Asesoría rápida de SQLite", date: "28 Nov", role: "Realizada", status: "Completada", rating: 4.8, amount: 175 },
];

export const cacheStorage = {
  getTasks() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_TASKS));
      return SEED_TASKS;
    }
    return JSON.parse(raw);
  },

  saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  },

  getDeletedSeedIds() {
    try {
      return JSON.parse(localStorage.getItem(DELETED_SEEDS_KEY) || "[]");
    } catch {
      return [];
    }
  },

  markSeedDeleted(id) {
    const current = this.getDeletedSeedIds();
    if (!current.includes(id)) {
      localStorage.setItem(DELETED_SEEDS_KEY, JSON.stringify([...current, id]));
    }
  },

  mergeWithSeeds(tasks) {
    const deleted = new Set(this.getDeletedSeedIds());
    const existingIds = new Set(tasks.map((t) => t.id));
    const missingSeeds = SEED_TASKS.filter((s) => !existingIds.has(s.id) && !deleted.has(s.id));
    return [...tasks, ...missingSeeds];
  },

  getDms() {
    const raw = localStorage.getItem(DM_KEY);
    if (!raw) {
      localStorage.setItem(DM_KEY, JSON.stringify(SEED_DMS));
      return SEED_DMS;
    }
    return JSON.parse(raw);
  },

  saveDms(dms) {
    localStorage.setItem(DM_KEY, JSON.stringify(dms));
  },

  getUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  createUserProfile({ email, firstName, lastNameP, lastNameM, role }) {
    const cleanName = [firstName, lastNameP, lastNameM].filter(Boolean).join(" ").trim();
    const fallbackName = email.split("@")[0].replace(/[._]/g, " ");
    return {
      email,
      firstName: firstName || fallbackName,
      lastNameP: lastNameP || "",
      lastNameM: lastNameM || "",
      fullName: cleanName || fallbackName,
      role: role || "Estudiante",
      department: "Campus Guadalajara Sur",
      photoMode: "Libre",
      dmPrivacy: "Por solicitud",
      avatarDataUrl: "",
      rating: 4.9,
      reviewsCount: 14,
      tasksDone: 12,
      tasksRequested: 4,
      balance: 185,
      paymentMethod: "Visa •••• 4821",
      transactions: DEFAULT_TRANSACTIONS,
      history: DEFAULT_HISTORY,
    };
  },

  saveUser(user) {
    if (!user) localStorage.removeItem(USER_KEY);
    else localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
};
