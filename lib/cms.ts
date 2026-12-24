export const SKIP_UPDATE = "SKIP_UPDATE";

/** True when the form value should replace the stored value. */
export function shouldUpdate(value: FormDataEntryValue | null): value is string {
  return (
    typeof value === "string" &&
    value.trim() !== "" &&
    value.trim() !== SKIP_UPDATE
  );
}

/**
 * Resolve an editable text field: a submitted value (including an empty string)
 * replaces the stored one, while a missing field or the SKIP_UPDATE sentinel
 * keeps the existing value.
 */
export function resolveEditableText(
  form: FormData,
  key: string,
  existingValue: unknown,
  fallback: string
): string {
  const raw = form.get(key);
  if (typeof raw === "string" && raw.trim() !== SKIP_UPDATE) return raw;
  if (typeof existingValue === "string") return existingValue;
  return fallback;
}

/** Resolve a text field using the SKIP_UPDATE / empty-means-keep convention. */
export function resolveText(
  form: FormData,
  key: string,
  existingValue: unknown,
  fallback: string
): string {
  const raw = form.get(key);
  if (shouldUpdate(raw)) return raw;
  if (typeof existingValue === "string" && existingValue.length > 0) {
    return existingValue;
  }
  return fallback;
}

/**
 * Sentinel values sent by the CMS "Skip" buttons, e.g. ["SKIP_UPDATE"] or
 * [{ title: "SKIP_UPDATE", ... }]. These mean "keep the existing value".
 */
export function isSkipSentinel(value: unknown): boolean {
  if (value === SKIP_UPDATE) return true;
  if (!Array.isArray(value) || value.length === 0) return false;
  return value.every((item) => {
    if (item === SKIP_UPDATE) return true;
    if (item && typeof item === "object") {
      return Object.values(item as Record<string, unknown>).some(
        (v) => v === SKIP_UPDATE
      );
    }
    return false;
  });
}

/** Resolve a JSON-encoded field, keeping the existing value when skipped. */
export function resolveJson<T>(
  form: FormData,
  key: string,
  existingValue: unknown,
  fallback: T
): T {
  const raw = form.get(key);

  if (!shouldUpdate(raw)) {
    return (existingValue as T | undefined) ?? fallback;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BadRequestError(`Invalid JSON in field "${key}"`);
  }

  if (isSkipSentinel(parsed)) {
    return (existingValue as T | undefined) ?? fallback;
  }

  return parsed as T;
}

export class BadRequestError extends Error {}

/** Return an uploaded file from the form when one was provided. */
export function getFile(form: FormData, key: string): File | null {
  const value = form.get(key);
  if (
    value &&
    typeof value === "object" &&
    "arrayBuffer" in value &&
    "name" in value &&
    (value as File).size > 0
  ) {
    return value as File;
  }
  return null;
}
