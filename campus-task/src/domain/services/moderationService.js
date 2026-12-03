const BLOCKED_TERMS = [
  "gore",
  "pornografia",
  "desnudo",
  "extremismo",
  "idiota",
  "estupido",
  "pendejo",
  "mierda",
];

export const moderationService = {
  sanitizePlainText(rawText) {
    return String(rawText || "")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .trim();
  },

  validateText(rawText) {
    const clean = this.sanitizePlainText(rawText);
    if (!clean) {
      return { allowed: false, reason: "El texto no puede estar vacío." };
    }
    const lower = clean.toLowerCase();
    const hit = BLOCKED_TERMS.find((word) => lower.includes(word));
    if (hit) {
      return {
        allowed: false,
        reason: "Contenido bloqueado por moderación automática (lenguaje o tema inapropiado).",
      };
    }
    if (/https?:\/\//i.test(clean)) {
      return {
        allowed: false,
        reason: "Por seguridad, no se permiten enlaces externos en comentarios.",
      };
    }
    return { allowed: true, cleanText: clean };
  },

  async moderateImageWithCloudAI(_imageDataUrl) {
    return { safe: true, provider: "local-precheck" };
  },
};
