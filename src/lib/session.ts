const KEY = "besmora-session";

/** A random id for this browser tab, used to keep one lead per visitor. Call from event handlers only. */
export function getSessionId(): string {
  let id = window.sessionStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.sessionStorage.setItem(KEY, id);
  }
  return id;
}
