import { TaskRepositoryImpl } from "../../data/repositories/TaskRepositoryImpl.js";
import { makeTaskUseCases } from "../../domain/usecases/taskUseCases.js";
import { moderationService } from "../../domain/services/moderationService.js";
import { twoFactorService } from "../../domain/services/twoFactorService.js";
import { securityLogService } from "../../domain/services/securityLogService.js";
import { cacheStorage } from "../../data/local/cacheStorage.js";
import { firebaseAuthApi } from "../../data/remote/firebaseConfig.js";
import { taskApi } from "../../data/remote/taskApi.js";
import { canViewSecurityLogs, ROLE_AUTH_CODES } from "../../domain/models/Task.js";

const repository = new TaskRepositoryImpl();
const useCases = makeTaskUseCases(repository);

const PROTECTED_ROUTES = new Set(["feed", "create", "detail", "messages", "profile"]);

export function isSessionVerified(user) {
  return Boolean(
    user &&
      user.twoFactorVerified === true &&
      typeof user.sessionToken === "string" &&
      user.sessionToken.startsWith("2fa_")
  );
}

function getInitialUser() {
  const stored = cacheStorage.getUser();
  if (isSessionVerified(stored)) return stored;
  if (stored) {
    securityLogService.record("SESSION_TAMPER_DETECTED", { email: stored.email || "desconocido", detail: "Sesión local sin verificación 2FA válida; sesión purgada", severity: "CRITICAL" });
    cacheStorage.saveUser(null);
  }
  return null;
}

const initialUser = getInitialUser();

export const AppViewModel = {
  state: {
    route: initialUser ? "feed" : "login",
    authMode: "register",
    pending2FA: null,
    feedFilter: "Todas",
    draftPostType: "Tarea",
    dmTab: "accepted",
    selectedDmId: null,
    profileTab: "wallet",
    historyFilter: "Todas",
    user: initialUser,
    selectedTaskId: null,
    tasks: [],
    dms: cacheStorage.getDms(),
    online: navigator.onLine,
  },

  listeners: [],

  subscribe(fn) {
    this.listeners.push(fn);
  },

  notify() {
    this.listeners.forEach((fn) => fn(this.state));
  },

  isAuthenticated() {
    return isSessionVerified(this.state.user);
  },

  async init() {
    this.state.tasks = await useCases.listTasks();
    this.state.dms = cacheStorage.getDms();
    window.addEventListener("online", () => {
      this.state.online = true;
      this.notify();
    });
    window.addEventListener("offline", () => {
      this.state.online = false;
      this.notify();
    });
    window.addEventListener("hashchange", () => {
      const target = window.location.hash.replace(/^#\/?/, "");
      if (target) this.navigate(target);
    });
    const hashRoute = window.location.hash.replace(/^#\/?/, "");
    if (hashRoute) {
      this.navigate(hashRoute);
      return;
    }
    if (!this.isAuthenticated()) {
      this.state.route = "login";
    }
    this.notify();
  },

  navigate(route, selectedTaskId = null) {
    const requested = PROTECTED_ROUTES.has(route) || route === "login" ? route : "feed";
    if (requested !== "login" && !isSessionVerified(this.state.user)) {
      securityLogService.record("ROUTE_BYPASS_ATTEMPT", {
        email: this.state.pending2FA?.user?.email || "no_autenticado",
        detail: `Intento de acceso directo a #${requested} sin completar 2FA`,
        severity: "CRITICAL",
      });
      this.state.route = "login";
      this.state.selectedDmId = null;
      if (typeof window !== "undefined" && window.location && window.location.hash !== "#login") {
        window.history?.replaceState?.(null, "", "#login");
      }
      this.notify();
      return false;
    }
    this.state.route = requested;
    if (selectedTaskId !== null) this.state.selectedTaskId = selectedTaskId;
    this.state.selectedDmId = null;
    if (typeof window !== "undefined" && window.location) {
      const nextHash = `#${requested}`;
      if (window.location.hash !== nextHash) {
        window.history?.replaceState?.(null, "", nextHash);
      }
    }
    this.notify();
    return true;
  },

  setAuthMode(mode) {
    this.state.authMode = mode;
    this.notify();
  },

  setFeedFilter(filter) {
    this.state.feedFilter = filter;
    this.notify();
  },

  setDraftPostType(type) {
    this.state.draftPostType = type;
    this.notify();
  },

  setDmTab(tab) {
    this.state.dmTab = tab;
    this.state.selectedDmId = null;
    this.notify();
  },

  openDm(dmId) {
    if (!this.isAuthenticated()) {
      this.navigate("login");
      return false;
    }
    this.state.selectedDmId = dmId;
    this.state.route = "messages";
    this.notify();
    return true;
  },

  closeDm() {
    if (!this.isAuthenticated()) {
      this.navigate("login");
      return false;
    }
    this.state.selectedDmId = null;
    this.state.route = "messages";
    this.notify();
    return true;
  },

  openOrRequestDm({ peerName, peerRole, peerEmail }) {
    if (!this.isAuthenticated()) {
      this.navigate("login");
      return false;
    }
    let existing = this.state.dms.find((d) => d.peerEmail === peerEmail);
    if (!existing) {
      existing = {
        id: `dm-${Date.now()}`,
        peerName: moderationService.sanitizePlainText(peerName),
        peerRole: moderationService.sanitizePlainText(peerRole),
        peerEmail: moderationService.sanitizePlainText(peerEmail),
        status: "pending_outgoing",
        messages: [],
      };
      this.state.dms = [existing, ...this.state.dms];
      cacheStorage.saveDms(this.state.dms);
    }
    this.state.dmTab = existing.status === "pending" ? "pending" : "accepted";
    this.state.selectedDmId = existing.id;
    this.state.route = "messages";
    this.notify();
  },

  acceptDmRequest(dmId) {
    this.state.dms = this.state.dms.map((d) =>
      d.id === dmId ? { ...d, status: "accepted" } : d
    );
    cacheStorage.saveDms(this.state.dms);
    this.state.dmTab = "accepted";
    this.notify();
  },

  rejectDmRequest(dmId) {
    this.state.dms = this.state.dms.filter((d) => d.id !== dmId);
    cacheStorage.saveDms(this.state.dms);
    this.state.selectedDmId = null;
    this.notify();
  },

  sendDmMessage(dmId, rawText) {
    const check = moderationService.validateText(rawText);
    if (!check.allowed) throw new Error(check.reason);
    const sender = moderationService.sanitizePlainText(this.state.user?.fullName || "Yo");
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    this.state.dms = this.state.dms.map((d) => {
      if (d.id !== dmId) return d;
      const nextMessages = [...(d.messages || []), { sender, text: check.cleanText, time }];
      const distinctSenders = new Set(nextMessages.map((m) => m.sender));
      const nextStatus = distinctSenders.size >= 2 ? "accepted" : d.status;
      return { ...d, status: nextStatus, messages: nextMessages };
    });
    cacheStorage.saveDms(this.state.dms);
    this.notify();
  },

  setProfileTab(tab) {
    if (tab === "security" && !canViewSecurityLogs(this.state.user)) {
      securityLogService.record("UNAUTHORIZED_LOG_ACCESS", {
        email: this.state.user?.email || "desconocido",
        detail: "Intento de acceso a Bitácora sin rol administrativo",
        severity: "CRITICAL",
      });
      this.state.profileTab = "wallet";
      this.notify();
      return false;
    }
    this.state.profileTab = tab;
    this.notify();
    return true;
  },

  setHistoryFilter(filter) {
    this.state.historyFilter = filter;
    this.notify();
  },

  async login({ email, password, firstName, lastNameP, lastNameM, role, roleCode }) {
    if (!email || !email.includes("@") || /[<>]/.test(email)) {
      throw new Error("Ingresa un correo institucional válido.");
    }
    if (!password || password.length < 6) {
      throw new Error("La contraseña debe tener al menos 6 caracteres.");
    }
    if (this.state.authMode === "register" && role !== "Estudiante") {
      const expectedCode = ROLE_AUTH_CODES[role];
      if (!expectedCode || roleCode !== expectedCode) {
        throw new Error(`Código de autorización inválido para ${role}.`);
      }
    }

    const cleanProfileInput = {
      email: email.trim(),
      firstName: moderationService.sanitizePlainText(firstName),
      lastNameP: moderationService.sanitizePlainText(lastNameP),
      lastNameM: moderationService.sanitizePlainText(lastNameM),
      role,
    };

    let user = null;
    if (navigator.onLine) {
      if (this.state.authMode === "register") {
        await firebaseAuthApi.register(email, password);
        user = cacheStorage.createUserProfile(cleanProfileInput);
        await taskApi.saveUserProfile(user);
      } else {
        await firebaseAuthApi.login(email, password);
        const cloudUser = await taskApi.fetchUserProfile(email);
        user = cloudUser || cacheStorage.createUserProfile(cleanProfileInput);
      }
    } else {
      user = cacheStorage.createUserProfile(cleanProfileInput);
    }

    await twoFactorService.sendChallengeEmail(user);
    this.state.pending2FA = { user };
    this.notify();
  },


  async requestPasswordReset(email) {
    const cleanEmail = (email || "").trim();
    if (!cleanEmail || !cleanEmail.includes("@") || /[<>]/.test(cleanEmail)) {
      throw new Error("Ingresa tu correo institucional arriba para enviarte el enlace.");
    }
    if (navigator.onLine) {
      await firebaseAuthApi.resetPassword(cleanEmail);
    }
    securityLogService.record("PASSWORD_RESET_REQUESTED", {
      email: cleanEmail,
      detail: "Solicitud de restablecimiento de contraseña enviada vía Firebase Auth",
      severity: "INFO",
    });
    return true;
  },

  async updateProfile(updates) {
    const sanitized = { ...updates };
    delete sanitized.role;
    for (const key of ["fullName", "department", "paymentMethod"]) {
      if (typeof sanitized[key] === "string") {
        sanitized[key] = moderationService.sanitizePlainText(sanitized[key]);
      }
    }
    const updated = { ...this.state.user, ...sanitized };
    cacheStorage.saveUser(updated);
    this.state.user = updated;
    this.notify();
    if (navigator.onLine && updated.email) {
      try {
        await taskApi.saveUserProfile(updated);
      } catch (err) {
        console.warn("Error guardando perfil en Firestore:", err.message);
      }
    }
  },

  withdrawFunds() {
    const user = this.state.user;
    if (!user || user.balance <= 0) throw new Error("No tienes saldo disponible para retirar.");
    const amount = user.balance;
    const newTx = {
      id: `tx-${Date.now()}`,
      title: `Retiro a ${user.paymentMethod}`,
      date: "Ahora mismo",
      amount,
      type: "expense",
    };
    this.updateProfile({
      balance: 0,
      transactions: [newTx, ...(user.transactions || [])],
    });
  },

  async verify2FA(code) {
    if (!this.state.pending2FA?.user) {
      throw new Error("No hay una sesión pendiente de verificación 2FA.");
    }
    const result = twoFactorService.verifyCode(code);
    const verifiedUser = {
      ...this.state.pending2FA.user,
      twoFactorVerified: true,
      sessionToken: result.token,
    };
    cacheStorage.saveUser(verifiedUser);
    this.state.user = verifiedUser;
    this.state.pending2FA = null;
    this.state.tasks = await useCases.listTasks();
    this.navigate("feed");
  },

  async resend2FA() {
    if (!this.state.pending2FA?.user) return;
    await twoFactorService.sendChallengeEmail(this.state.pending2FA.user);
  },

  cancel2FA() {
    twoFactorService.clear();
    this.state.pending2FA = null;
    this.notify();
  },

  async logout() {
    try {
      await firebaseAuthApi.logout();
    } catch (_e) {}
    twoFactorService.clear();
    cacheStorage.saveUser(null);
    this.state.user = null;
    this.state.pending2FA = null;
    this.navigate("login");
  },

  async createTask(payload) {
    await useCases.publishTask({
      ...payload,
      authorName: this.state.user?.fullName || "Estudiante",
      authorRole: this.state.user?.role || "Estudiante",
      requesterEmail: this.state.user?.email || "estudiante@campus.edu.mx",
    });
    this.state.tasks = await useCases.listTasks();
    this.navigate("feed");
  },

  async acceptTask(id) {
    await useCases.acceptTask(id);
    this.state.tasks = await useCases.listTasks();
    this.notify();
  },

  async completeTask(id) {
    await useCases.completeTask(id);
    this.state.tasks = await useCases.listTasks();
    this.notify();
  },

  async toggleLike(id) {
    await useCases.toggleLike(id);
    this.state.tasks = await useCases.listTasks();
    this.notify();
  },

  async reportPost(id) {
    await useCases.reportPost(id);
    this.state.tasks = await useCases.listTasks();
    this.notify();
  },

  async toggleHidePost(id) {
    await useCases.toggleHidePost(id, this.state.user);
    this.state.tasks = await useCases.listTasks();
    this.notify();
  },

  async sendMessage(id, text) {
    await useCases.addChatMessage(id, this.state.user?.fullName || "Yo", text);
    this.state.tasks = await useCases.listTasks();
    this.notify();
  },

  async deleteTask(id) {
    await useCases.removeTask(id, this.state.user);
    this.state.tasks = await useCases.listTasks();
    this.navigate("feed");
  },
};
