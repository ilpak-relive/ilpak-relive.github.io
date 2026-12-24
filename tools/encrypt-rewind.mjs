// Encrypts the deck for /rewind/ (add-rewind-page D9).
//   node tools/encrypt-rewind.mjs <deck.html> [--out <path>]
// Asks for the password twice in a terminal; otherwise reads it from the first line of standard input.
// The password is never an argument, so it stays out of the shell history and the process list.

import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { fileURLToPath, pathToFileURL } from "node:url";

import { decryptDeck, encryptDeck, normalisePassword, passwordProblem } from "../src/rewind.mjs";

const DEFAULT_OUT = fileURLToPath(new URL("../content/rewind.bin", import.meta.url));
// Does not repeat the arguments: one of them may be a password typed there by mistake.
const USAGE = "usage: node tools/encrypt-rewind.mjs <deck.html> [--out <path>]";

function parseArgs(argv) {
  const decks = [];
  let out = DEFAULT_OUT;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--out" && argv[i + 1] !== undefined) out = resolve(argv[(i += 1)]);
    else if (argv[i].startsWith("--")) throw new Error(USAGE);
    else decks.push(resolve(argv[i]));
  }
  if (decks.length !== 1) throw new Error(USAGE);
  if (relative(decks[0], out) === "") throw new Error("--out would overwrite the deck itself");
  return { deck: decks[0], out };
}

async function readDeck(path) {
  let bytes;
  try {
    bytes = new Uint8Array(await readFile(path));
  } catch (err) {
    throw new Error(`cannot read ${path} (${err.code ?? err.message})`);
  }
  if (!/^\s*<!doctype html/i.test(new TextDecoder().decode(bytes))) {
    throw new Error(`${path} is not an HTML file: it does not start with <!DOCTYPE html>`);
  }
  return bytes;
}

function assertPassword(password) {
  const problem = passwordProblem(password);
  if (problem) throw new Error(problem);
}

/** Asks for a new password twice on a terminal without showing what is typed. */
export async function askNewPassword({ input, output }) {
  // readline echoes into a stream that drops everything; only the prompts reach the real output.
  const silent = new Writable({ write: (chunk, encoding, done) => done() });
  const rl = createInterface({ input, output: silent, terminal: true, historySize: 0 });
  const ask = (prompt) =>
    new Promise((done, fail) => {
      const cancel = () => {
        output.write("\n");
        fail(new Error("cancelled"));
      };
      output.write(prompt);
      rl.once("close", cancel); // Ctrl+C and Ctrl+D close the interface
      rl.question("", (answer) => {
        rl.off("close", cancel);
        output.write("\n");
        done(answer);
      });
    });
  try {
    const password = await ask("Password: ");
    assertPassword(password);
    const repeated = await ask("Repeat password: ");
    if (normalisePassword(repeated) !== normalisePassword(password)) throw new Error("the two passwords do not match");
    return password;
  } finally {
    rl.close();
  }
}

async function firstLine(stream) {
  let text = "";
  for await (const chunk of stream.setEncoding("utf8")) {
    text += chunk;
    if (text.includes("\n")) break;
  }
  return text.split("\n")[0];
}

/** Writes through a temporary file, so a failed write leaves the old file as it was. */
async function replaceFile(path, bytes) {
  const temporary = `${path}.tmp`;
  try {
    await writeFile(temporary, bytes);
    await rename(temporary, path);
  } catch (err) {
    await rm(temporary, { force: true });
    throw new Error(`cannot write ${path} (${err.code ?? err.message})`);
  }
}

async function main() {
  try {
    const { deck, out } = parseArgs(process.argv.slice(2));
    const plain = await readDeck(deck);
    const password = process.stdin.isTTY
      ? await askNewPassword({ input: process.stdin, output: process.stdout })
      : await firstLine(process.stdin);
    assertPassword(password);
    const file = await encryptDeck(plain, password);
    if (Buffer.compare(await decryptDeck(file, password), plain) !== 0) {
      throw new Error("the encrypted file does not decrypt to the deck; nothing was written");
    }
    await replaceFile(out, file);
    process.stdout.write(`wrote ${out} (${file.length} bytes)\n`);
  } catch (err) {
    process.stderr.write(`${err.message}\n`);
    process.exitCode = 1;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
