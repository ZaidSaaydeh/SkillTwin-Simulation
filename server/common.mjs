import { randomUUID } from "node:crypto";
export const units = {
  it_u4: ["NET1", "NET2", "NET3", "NET4", "NET5"],
  bus_u3: ["CF", "BE", "RISK"],
};
export const devices = ["Router", "Switch", "Server", "PC1", "PC2", "Printer"];
export const freshId = () => randomUUID();
export const now = () => new Date().toISOString();
export class Fault extends Error {
  constructor(code, status = 422) {
    super(code);
    this.status = status;
  }
}
export function check(condition, code = "invalid_input", status = 422) {
  if (!condition) throw new Fault(code, status);
}
export function fields(obj, allowed) {
  check(
    obj &&
      typeof obj === "object" &&
      !Array.isArray(obj) &&
      Object.keys(obj).every((k) => allowed.includes(k)),
  );
}
export function choice(value, allowed) {
  check(allowed.includes(value));
  return value;
}
export function numeric(value) {
  check(
    typeof value === "number" &&
      Number.isFinite(value) &&
      Math.abs(value) <= 1e8,
  );
  return value;
}
export function written(value) {
  check(
    typeof value === "string" &&
      value.trim().length > 0 &&
      value.length <= 2000,
    "write_text",
  );
  return value;
}
export const action = (task, name) => ({ type: "action", task, name });
export const record = (task, name, value) => ({
  type: "record",
  task,
  name,
  value: structuredClone(value),
});
export const claim = (task, text) => ({
  type: "claim",
  task,
  text: written(text),
});
export const result = (code, detail = {}, log = [], tone = "saved") => ({
  code,
  detail,
  log,
  tone,
});
