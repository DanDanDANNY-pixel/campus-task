import { securityLogService } from "./securityLogService.js";

/**
 * Servicio de Verificación en Dos Pasos (2FA - OTP) conectado a EmailJS
 */
const EMAILJS_CONFIG = {
  serviceId: "service_8o8p7m7",
  templateId: "template_j74qwjo",
  publicKey: "sOAx9DNinptA9dNH2",
};

export const MAX_2FA_ATTEMPTS = 5;
export const OTP_TTL_MS = 5 * 60 * 1000;

let activeChallenge = null;

export const twoFactorService = {
  async sendChallengeEmail(user) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    activeChallenge = {
      email: user.email,
      code,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    };

    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: EMAILJS_CONFIG.serviceId,
        template_id: EMAILJS_CONFIG.templateId,
        user_id: EMAILJS_CONFIG.publicKey,
        template_params: {
          email: user.email,
          name: user.fullName || user.email,
          code,
        },
      }),
    });

    if (!res.ok) {
      activeChallenge = null;
      const errText = await res.text();
      throw new Error("No se pudo enviar el código al correo: " + errText);
    }

    securityLogService.record("2FA_SENT", { email: user.email, detail: "Código OTP de 6 dígitos enviado por correo", severity: "INFO" });
    return { sent: true, expiresInSeconds: OTP_TTL_MS / 1000 };
  },

  verifyCode(inputCode) {
    const clean = String(inputCode || "").trim();
    if (!/^\d{6}$/.test(clean)) {
      securityLogService.record("2FA_INVALID_FORMAT", { email: activeChallenge?.email || "desconocido", detail: "Formato inválido en código 2FA", severity: "WARN" });
      throw new Error("El código debe tener exactamente 6 dígitos numéricos.");
    }
    if (!activeChallenge) {
      throw new Error("No hay un código 2FA activo. Inicia sesión de nuevo.");
    }
    if (Date.now() > activeChallenge.expiresAt) {
      securityLogService.record("2FA_EXPIRED", { email: activeChallenge.email, detail: "Intento con código 2FA expirado (> 5 min)", severity: "WARN" });
      activeChallenge = null;
      throw new Error("El código 2FA expiró. Solicita uno nuevo.");
    }
    if (clean !== activeChallenge.code) {
      activeChallenge.attempts += 1;
      const remaining = MAX_2FA_ATTEMPTS - activeChallenge.attempts;
      if (remaining <= 0) {
        securityLogService.record("2FA_LOCKOUT", { email: activeChallenge.email, detail: "Bloqueo por superar 5 intentos fallidos consecutivos", severity: "CRITICAL" });
        activeChallenge = null;
        throw new Error("Demasiados intentos fallidos (5/5). Solicita un nuevo código 2FA.");
      }
      securityLogService.record("2FA_FAILED_ATTEMPT", { email: activeChallenge.email, detail: `Código incorrecto (intento ${activeChallenge.attempts}/${MAX_2FA_ATTEMPTS})`, severity: "WARN" });
      throw new Error(
        `Código 2FA incorrecto. Te quedan ${remaining} ${remaining === 1 ? "intento" : "intentos"}.`
      );
    }
    const verifiedEmail = activeChallenge.email;
    activeChallenge = null;
    securityLogService.record("2FA_VERIFIED", { email: verifiedEmail, detail: "Segundo factor verificado correctamente", severity: "INFO" });
    return { verified: true, token: `2fa_${crypto.randomUUID()}` };
  },

  getRemainingAttempts() {
    if (!activeChallenge) return 0;
    return Math.max(0, MAX_2FA_ATTEMPTS - activeChallenge.attempts);
  },

  clear() {
    activeChallenge = null;
  },
};
