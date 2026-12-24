// Encryption and password screen of the /rewind/ deck (add-rewind-page D2-D6).
// tools/encrypt-rewind.mjs and the tests import this file, and tools/build.mjs copies it into the
// page as an inline module script. So it imports nothing and never contains the closing script tag.
//
// File format, version 1: magic (8 bytes), salt (16), AES-GCM IV (12), ciphertext with its 16-byte tag.
// The first 36 bytes are authenticated too. The magic's last digit is the version; it fixes ITERATIONS.

const MAGIC = new TextEncoder().encode("ILPAKRW1");
const SALT_END = 24;
const TAG_LENGTH = 16;
const ITERATIONS = 600_000;

export const HEADER_LENGTH = 36;
export const MIN_PASSWORD_LENGTH = 16;

/** Drops spaces and line breaks that came along when the password was pasted. */
export function normalisePassword(text) {
  return text.trim();
}

/** Why a new password may not be used, or null. Browsers cannot type Korean into a password field. */
export function passwordProblem(password) {
  const text = normalisePassword(password);
  if (/[^\x20-\x7E]/.test(text)) return "password: use only ASCII letters, digits, symbols and spaces";
  if (text.length < MIN_PASSWORD_LENGTH) {
    return `password: use at least ${MIN_PASSWORD_LENGTH} characters, such as four or more unrelated English words`;
  }
  return null;
}

/** Whether bytes look like a file made by encryptDeck. */
export function isDeckFile(bytes) {
  return bytes.length > HEADER_LENGTH + TAG_LENGTH && MAGIC.every((byte, i) => bytes[i] === byte);
}

async function cipherFor(header, password) {
  const secret = new TextEncoder().encode(normalisePassword(password));
  const material = await crypto.subtle.importKey("raw", secret, "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: header.subarray(MAGIC.length, SALT_END), iterations: ITERATIONS },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  return { key, params: { name: "AES-GCM", iv: header.subarray(SALT_END), additionalData: header } };
}

/** Encrypts the deck's bytes with a fresh salt and IV. */
export async function encryptDeck(plain, password) {
  const header = new Uint8Array(HEADER_LENGTH);
  header.set(MAGIC);
  crypto.getRandomValues(header.subarray(MAGIC.length));
  const { key, params } = await cipherFor(header, password);
  const body = new Uint8Array(await crypto.subtle.encrypt(params, key, plain));
  const file = new Uint8Array(HEADER_LENGTH + body.length);
  file.set(header);
  file.set(body, HEADER_LENGTH);
  return file;
}

/** The deck's bytes. Rejects with WebCrypto's OperationError when the password or the file is wrong. */
export async function decryptDeck(file, password) {
  const { key, params } = await cipherFor(file.subarray(0, HEADER_LENGTH), password);
  return new Uint8Array(await crypto.subtle.decrypt(params, key, file.subarray(HEADER_LENGTH)));
}

const hex = (buffer) => Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * Runs the password screen (D5). The form's data-deck is the file's address and data-sha256 its
 * SHA-256, so a file that is missing, cut short or changed is told apart from a wrong password.
 */
export function startGate({ form, input, button, status, fetch, subtle, open }) {
  if (!subtle) {
    status.textContent = "UNSUPPORTED BROWSER";
    button.disabled = true;
    return;
  }

  let deck = null; // the checked file, kept so that another password does not fetch it again
  let busy = false;

  async function loadDeck() {
    const response = await fetch(form.dataset.deck);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (hex(await subtle.digest("SHA-256", bytes)) !== form.dataset.sha256) throw new Error("damaged file");
    return bytes;
  }

  function finish(message) {
    status.textContent = message;
    button.disabled = false;
    input.readOnly = false;
    busy = false;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    const password = input.value;
    if (normalisePassword(password) === "") {
      input.focus();
      return;
    }
    busy = true;
    button.disabled = true;
    input.readOnly = true;
    status.textContent = "DECRYPTING...";

    try {
      deck ??= await loadDeck();
    } catch {
      finish("LOAD FAILED // CHECK CONNECTION OR RELOAD");
      return;
    }
    let plain;
    try {
      plain = await decryptDeck(deck, password);
    } catch {
      finish("ACCESS DENIED");
      input.focus();
      input.select();
      return;
    }
    open(new TextDecoder().decode(plain));
  });
}

/**
 * Adds the site theme at the end of the deck's <head>, after its own styles (theme-rewind-deck).
 * A deck without a closing head tag still opens, without the theme.
 */
export function withTheme(html, theme) {
  const at = html.search(/<\/head>/i);
  return at === -1 ? html : html.slice(0, at) + theme + html.slice(at);
}

/** Replaces this page with the deck at the same address, so the deck still reads its #<slide> (D6). */
export function openDocument(html) {
  document.open();
  document.write(html);
  document.close();
}

if (typeof document !== "undefined") {
  const form = document.querySelector("form");
  const theme = document.querySelector("template").innerHTML;
  startGate({
    form,
    input: form.querySelector("input"),
    button: form.querySelector("button"),
    status: form.querySelector('[role="status"]'),
    fetch: globalThis.fetch.bind(globalThis),
    subtle: globalThis.crypto?.subtle,
    open: (html) => openDocument(withTheme(html, theme)),
  });
}
