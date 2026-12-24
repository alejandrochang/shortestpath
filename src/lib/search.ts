export type SearchParams = Record<string, string | string[] | undefined>;

export function readParam(params: SearchParams, key: string) {
  const value = params[key];
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

/** A LIKE pattern that finds the text anywhere, treating % and _ as ordinary characters. */
export function containing(text: string) {
  return `%${text.replace(/[\\%_]/g, "\\$&")}%`;
}
