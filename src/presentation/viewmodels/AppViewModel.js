import { TaskRepositoryImpl } from "../../data/repositories/TaskRepositoryImpl.js";
import { makeTaskUseCases } from "../../domain/usecases/taskUseCases.js";
import { moderationService } from "../../domain/services/moderationService.js";
import { twoFactorService } from "../../domain/services/twoFactorService.js";
import { cacheStorage } from "../../data/local/cacheStorage.js";
import { firebaseAuthApi } from "../../data/remote/firebaseConfig.js";
import { taskApi } from "../../data/remote/taskApi.js";

const repository = new TaskRepositoryImpl();
const useCases = makeTaskUseCases(repository);

export const AppViewModel = {
  state: {
    route: cacheStorage.getUser() ? "feed" : "login",
    authMode: "register",
    pending2FA: null,
    feedFilter: "Todas",
    draftPostType: "Tarea",
    dmTab: "accepted",
    selectedDmId: null,
    profileTab: "wallet",
    historyFilter: "Todas",
    user: cacheStorage.getUser(),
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
    this.notify();
  },

  navigate(route, selectedTaskId = null) {
    this.state.route = route;
    if (selectedTaskId !== null) this.state.selectedTaskId = selectedTaskId;
    this.state.selectedDmId = null;
    this.notify();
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
    this.state.selectedDmId = dmId;
    this.state.route = "messages";
    this.notify();
  },

  closeDm() {
    this.state.selectedDmId = null;
    this.state.route = "messages";
    this.notify();
  },

  openOrRequestDm({ peerName, peerRole, peerEmail }) {
    let existing = this.state.dms.find((d) => d.peerEmail === peerEmail);
    if (!existing) {
      existing = {
        id: `dm-${Date.now()}`,
        peerName,
        peerRole,
        peerEmail,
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
    const sender = this.state.user?.fullName || "Yo";
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    this.state.dms = this.state.dms.map((d) =>
      d.id === dmId
        ? { ...d, messages: [...(d.messages || []), { sender, text: check.cleanText, time }] }
        : d
    );
    cacheStorage.saveDms(this.state.dms);
    this.notify();
  },

  setProfileTab(tab) {
    this.state.profileTab = tab;
    this.notify();
  },

  setHistoryFilter(filter) {
    this.state.historyFilter = filter;
    this.notify();
  },

  async login({ email, password, firstName, lastNameP, lastNameM, role, roleCode }) {
    if (!email || !email.includes("@")) {
      throw new Error("Ingresa un correo institucional válido.");
    }
    if (!password || password.length < 6) {
      throw new Error("La contraseña debe tener al menos 6 caracteres.");
    }
    if (this.state.authMode === "register" && role !== "Estudiante") {
      if (roleCode !== "CAMPUS-2026") {
        throw new Error("Código de autorización inválido para ese rol (usa CAMPUS-2026 en modo demo).");
      }
    }

    let user = null;
    if (navigator.onLine) {
      if (this.state.authMode === "register") {
        await firebaseAuthApi.register(email, password);
        user = cacheStorage.createUserProfile({ email, firstName, lastNameP, lastNameM, role });
        await taskApi.saveUserProfile(user);
      } else {
        await firebaseAuthApi.login(email, password);
        const cloudUser = await taskApi.fetchUserProfile(email);
        user = cloudUser || cacheStorage.createUserProfile({ email, firstName, lastNameP, lastNameM, role });
      }
    } else {
      user = cacheStorage.createUserProfile({ email, firstName, lastNameP, lastNameM, role });
    }

    await twoFactorService.sendChallengeEmail(user);
    this.state.pending2FA = { user };
    this.notify();
  },

  async updateProfile(updates) {
    const updated = { ...this.state.user, ...updates };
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
