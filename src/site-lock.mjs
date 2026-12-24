// Encryption and password screen of the event pages (lock-event-site D2-D5).
// tools/build.mjs and the tests import this file, and the build copies it into each locked page as an
// inline module script. So it imports nothing and never contains the closing script tag.
//
// A payload is base64 of: AES-GCM IV (12 bytes), then ciphertext with its 16-byte tag.

// Fixed on purpose: every page and every build must get the same key from the same password, or each
// deploy would ask everyone again. The IV is what changes with every encryption.
const SALT = new TextEncoder().encode("ilpak-event-site");
const ITERATIONS = 600_000;
const IV_LENGTH = 12;
const MIN_PASSWORD_LENGTH = 6;

/** Where the browser keeps the key (never the password) once a page has been opened. */
export const STORAGE_KEY = "ilpak-site-key";

/** Why the site password may not be used, or null. Browsers cannot type Korean into a password field. */
export function sitePasswordProblem(password) {
  const text = (password ?? "").trim();
  if (text === "") return "SITE_PASSWORD: not set (the password that opens the event pages)";
  if (/[^\x20-\x7E]/.test(text)) return "SITE_PASSWORD: use only ASCII letters, digits, symbols and spaces";
  if (text.length < MIN_PASSWORD_LENGTH) return `SITE_PASSWORD: use at least ${MIN_PASSWORD_LENGTH} characters`;
  return null;
}

// One character at a time: spreading a whole page into String.fromCharCode() overflows the stack.
const toBase64 = (bytes) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
const fromBase64 = (text) => Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));

/** The 32-byte key of a password, as base64. Spaces and line breaks around the password are dropped. */
export async function deriveSiteKey(password) {
  const secret = new TextEncoder().encode(password.trim());
  const material = await crypto.subtle.importKey("raw", secret, "PBKDF2", false, ["deriveBits"]);
  const params = { name: "PBKDF2", hash: "SHA-256", salt: SALT, iterations: ITERATIONS };
  return toBase64(new Uint8Array(await crypto.subtle.deriveBits(params, material, 256)));
}

const importKey = (key, usage) => crypto.subtle.importKey("raw", fromBase64(key), "AES-GCM", false, [usage]);

/** Encrypts a page's HTML with a fresh IV. */
export async function encryptPage(html, key) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const plain = new TextEncoder().encode(html);
  const body = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await importKey(key, "encrypt"), plain);
  const payload = new Uint8Array(IV_LENGTH + body.byteLength);
  payload.set(iv);
  payload.set(new Uint8Array(body), IV_LENGTH);
  return toBase64(payload);
}

/** The page's HTML. Rejects when the key is wrong or broken, or the payload was changed. */
export async function decryptPage(payload, key) {
  const bytes = fromBase64(payload);
  const params = { name: "AES-GCM", iv: bytes.subarray(0, IV_LENGTH) };
  const plain = await crypto.subtle.decrypt(params, await importKey(key, "decrypt"), bytes.subarray(IV_LENGTH));
  return new TextDecoder().decode(plain);
}

/**
 * Runs the password screen (D5). The form's data-page is the payload. The gate starts hidden and is
 * shown only when a password is needed, so it does not flash in a browser that remembers the key.
 * storage() returns localStorage; where the browser blocks it, the page still opens but is not remembered.
 */
export async function startSiteLock({ gate, form, input, button, status, subtle, storage, open }) {
  if (!subtle) {
    status.textContent = "UNSUPPORTED BROWSER";
    button.disabled = true;
    gate.hidden = false;
    return;
  }

  let remembered = null;
  try {
    const key = storage().getItem(STORAGE_KEY);
    if (key !== null) remembered = await decryptPage(form.dataset.page, key);
  } catch {
    // Storage is blocked, the password has changed, or the value is broken: ask for the password.
  }
  if (remembered !== null) {
    open(remembered);
    return;
  }

  let busy = false;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    const password = input.value;
    if (password.trim() === "") {
      input.focus();
      return;
    }
    busy = true;
    button.disabled = true;
    input.readOnly = true;
    status.textContent = "DECRYPTING...";

    let key;
    let html;
    try {
      key = await deriveSiteKey(password);
      html = await decryptPage(form.dataset.page, key);
    } catch {
      status.textContent = "ACCESS DENIED";
      button.disabled = false;
      input.readOnly = false;
      busy = false;
      input.focus();
      input.select();
      return;
    }
    try {
      storage().setItem(STORAGE_KEY, key);
    } catch {
      // Not remembered: the next page asks again.
    }
    open(html);
  });
  gate.hidden = false;
}

if (typeof document !== "undefined") {
  const gate = document.querySelector("main");
  const form = gate.querySelector("form");
  startSiteLock({
    gate,
    form,
    input: form.querySelector("input"),
    button: form.querySelector("button"),
    status: form.querySelector('[role="status"]'),
    subtle: globalThis.crypto?.subtle,
    storage: () => localStorage,
    // Replaces this page at the same address; the opened page's relative links and animations work as usual.
    open: (html) => {
      document.open();
      document.write(html);
      document.close();
    },
  });
}
