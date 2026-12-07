import { createHash } from "node:crypto";

const legacyMarker = "(function(_0xc59469,_0x1be38e)";
const legacyDigest =
  "9ba0d97e8a03a9d0c3e79dbc010382fca52952869ae82d31e5f00e82eae57d48";

// Match only the known injected block. Keep every other byte, including line endings.
export function stripKnownArchiveInjection(bytes, file) {
  const original = bytes.toString("latin1");
  if (!original.includes(legacyMarker)) return bytes;
  const cleaned = original.replace(/<script\b[^>]*>\s*\(function\(_0xc59469,_0x1be38e\)[\s\S]*?<\/script\s*>/gi, (block) => {
    const digest = createHash("sha256")
      .update(Buffer.from(block.replace(/\r\n/g, "\n"), "latin1"))
      .digest("hex");
    if (digest !== legacyDigest) throw Error("Unexpected archive script variant: " + file);
    return "";
  });
  if (cleaned.includes(legacyMarker)) throw Error("Unremoved archive script: " + file);
  return Buffer.from(cleaned, "latin1");
}
