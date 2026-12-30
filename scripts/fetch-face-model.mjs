import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const FILES = [
  {
    url: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
    dest: "dist/models/face_landmarker.task",
    sha256: "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff",
  },
  {
    url: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm/vision_wasm_internal.wasm",
    dest: "dist/mediapipe/wasm/vision_wasm_internal.wasm",
    sha256: "19a52123f13011bc106556d5c40f5deda922e01220ebb9acca9b2c7292bd0122",
  },
  {
    url: "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm/vision_wasm_internal.js",
    dest: "dist/mediapipe/wasm/vision_wasm_internal.js",
    sha256: "67b4ad679449712b3711f2979a580f893980e05e6ccec74c89149094387ed8b4",
  },
];

async function fetchPinned(file) {
  const res = await fetch(file.url);
  if (!res.ok) throw new Error(`${file.url} -> ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const got = createHash("sha256").update(buf).digest("hex");
  if (got !== file.sha256) {
    throw new Error(`sha256 mismatch for ${file.dest}: expected ${file.sha256} got ${got}`);
  }
  mkdirSync(dirname(file.dest), { recursive: true });
  writeFileSync(file.dest, buf);
  console.log("wrote", file.dest, buf.length, got);
}

for (const file of FILES) {
  await fetchPinned(file);
}
