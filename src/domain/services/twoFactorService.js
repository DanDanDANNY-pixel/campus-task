/**
 * Servicio de Verificación en Dos Pasos (2FA - OTP) conectado a EmailJS
 */
const EMAILJS_CONFIG = {
  serviceId: "service_8o8p7m7",
  templateId: "template_j74qwjo",
  publicKey: "sOAx9DNinptA9dNH2",
};

let activeChallenge = null;

export const twoFactorService = {
  async sendChallengeEmail(user) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    activeChallenge = {
      email: user.email,
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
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
      const errText = await res.text();
      throw new Error("No se pudo enviar el código al correo: " + errText);
    }

    return { sent: true };
  },

  verifyCode(inputCode) {
    const clean = String(inputCode || "").trim();
    if (!/^\d{6}$/.test(clean)) {
      throw new Error("El código debe tener exactamente 6 dígitos numéricos.");
    }
    if (!activeChallenge) {
      throw new Error("No hay un código 2FA activo. Inicia sesión de nuevo.");
    }
    if (Date.now() > activeChallenge.expiresAt) {
      activeChallenge = null;
      throw new Error("El código 2FA expiró. Solicita uno nuevo.");
    }
    if (clean !== activeChallenge.code) {
      throw new Error("Código 2FA incorrecto. Revisa tu correo e intenta de nuevo.");
    }
    activeChallenge = null;
    return { verified: true, token: `2fa_${crypto.randomUUID()}` };
  },

  clear() {
    activeChallenge = null;
  },
};
