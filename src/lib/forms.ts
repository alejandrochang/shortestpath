import { isWebAddress } from "./lead-import";

/** Readers for submitted admin forms. They throw when a value could only come from a tampered form. */
export function text(form: FormData, name: string, max = 200) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function required(form: FormData, name: string) {
  const value = text(form, name);
  if (!value) throw new Error(`${name} is required`);
  return value;
}

export function email(form: FormData, name: string) {
  const value = required(form, name);
  if (!/^\S+@\S+\.\S+$/.test(value)) throw new Error(`${name} is not valid`);
  return value;
}

export function choice<T extends string>(form: FormData, name: string, options: readonly T[]) {
  const value = options.find((option) => option === form.get(name));
  if (!value) throw new Error(`${name} is not valid`);
  return value;
}

export function day(form: FormData, name: string) {
  const value = text(form, name);
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) throw new Error(`${name} is not valid`);
  return value;
}

export function wholeNumber(form: FormData, name: string) {
  const value = text(form, name);
  if (!value) return null;
  if (!/^\d{1,9}$/.test(value)) throw new Error(`${name} is not valid`);
  return Number(value);
}

export function webAddress(form: FormData, name: string) {
  const value = text(form, name, 2000);
  if (!value) return null;
  if (!isWebAddress(value)) throw new Error(`${name} is not valid`);
  return value;
}
