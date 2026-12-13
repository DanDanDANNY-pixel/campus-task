import test from "node:test";
import assert from "node:assert/strict";

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
};

import { securityLogService } from "../src/domain/services/securityLogService.js";

test("Bitácora registra eventos con fecha/hora, severidad y permite limpiar", () => {
  securityLogService.clear();
  assert.equal(securityLogService.getAll().length, 0);

  securityLogService.record("2FA_FAILED_ATTEMPT", {
    email: "prueba@my.uvm.edu.mx",
    detail: "Intento fallido 1/5",
    severity: "WARN",
  });
  securityLogService.record("ROUTE_BYPASS_ATTEMPT", {
    email: "prueba@my.uvm.edu.mx",
    detail: "Salto directo a #feed",
    severity: "CRITICAL",
  });

  const logs = securityLogService.getAll();
  assert.equal(logs.length, 2);
  assert.equal(logs[0].event, "ROUTE_BYPASS_ATTEMPT");
  assert.equal(logs[0].severity, "CRITICAL");
  assert.ok(logs[0].timestamp);

  securityLogService.clear();
  assert.equal(securityLogService.getAll().length, 0);
});

import { canViewSecurityLogs } from "../src/domain/models/Task.js";

test("Solo roles administrativos pueden ver la bitácora de seguridad", () => {
  assert.equal(canViewSecurityLogs({ role: "Estudiante" }), false);
  assert.equal(canViewSecurityLogs({ role: "Docente" }), false);
  assert.equal(canViewSecurityLogs({ role: "Administrador" }), true);
  assert.equal(canViewSecurityLogs({ role: "Soporte TI" }), true);
  assert.equal(canViewSecurityLogs({ role: "Coordinador" }), false);
  assert.equal(canViewSecurityLogs(null), false);
});

import { canDeletePost, canHidePost, ROLE_AUTH_CODES } from "../src/domain/models/Task.js";

test("Permisos de borrado y ocultamiento de publicaciones por rol", () => {
  const otherPost = { requesterEmail: "otro@my.uvm.edu.mx" };
  assert.equal(canDeletePost(otherPost, { role: "Coordinador", email: "c@my.uvm.edu.mx" }), false);
  assert.equal(canHidePost({ role: "Coordinador" }), true);
  assert.equal(canDeletePost(otherPost, { role: "Administrador", email: "a@my.uvm.edu.mx" }), true);
  assert.equal(canDeletePost(otherPost, { role: "Soporte TI", email: "ti@my.uvm.edu.mx" }), true);
  assert.equal(canHidePost({ role: "Estudiante" }), false);
  assert.notEqual(ROLE_AUTH_CODES["Administrador"], ROLE_AUTH_CODES["Docente"]);
});
