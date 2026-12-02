const key = "eloquent-chapter-one";
export function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}
export function writeProgress(value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Progress stays available in the current session. */
  }
}
