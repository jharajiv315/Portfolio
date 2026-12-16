/**
 * Algorithmic bilingual (English + Hindi/Hinglish) profanity & obfuscation detector.
 * Shared with backend messageController to enforce respectful communication server-side.
 */

const LEET_MAP = {
  "@": "a",
  "4": "a",
  "3": "e",
  "1": "i",
  "!": "i",
  "|": "i",
  "0": "o",
  "$": "s",
  "5": "s",
  "7": "t",
  "8": "b",
  "9": "g",
};

const SAFE_ALLOWLIST = new Set([
  "classic", "class", "classes", "assistant", "assist", "pass", "passed", "passing",
  "password", "passport", "compass", "bypass", "glasses", "glass", "grass", "mass",
  "massive", "asset", "assets", "assess", "assessment", "assume", "assuming",
  "document", "documentation", "analysis", "analytics", "analyze", "button",
  "butter", "hello", "shell", "scrap", "scrape", "scraper", "therapist",
  "cockpit", "hancock", "dickens", "scunthorpe", "mishit", "shirt", "shift", "shot",
]);

const SHORT_EXACT_ROOTS = new Set([
  "bsdk", "bkl", "mc", "bc", "mkc", "bkc", "fuck", "fuk", "fck", "shit", "sh1t",
  "cunt", "dick", "cock", "slut", "twat", "lodu", "laudu", "lund", "lnd", "chut",
  "chod", "gand", "gaand", "rand", "suar", "tatte", "tatti",
]);

const STEM_ROOTS = [
  "lavda", "lavde", "lauda", "laude", "lawda", "lawde", "bhosdike", "bhosdi",
  "bhosda", "bhosad", "madarchod", "madarchodd", "behenchod", "bhenchod",
  "bhenchodh", "chutiya", "chutiye", "chutiyapa", "chodu", "chodna", "gandu",
  "gaandu", "harami", "haramzada", "haramkhor", "kamina", "kamine", "kaminey",
  "randi", "chinal", "bhadwa", "bhadwe", "kutta", "kutte", "kutiya", "kuttiya",
  "jhant", "jhatu", "chakka", "hijra", "motherfucker", "motherfuker", "fucker",
  "fucking", "fucked", "fuckoff", "bullshit", "asshole", "bastard", "bitch",
  "bitches", "whore", "dumbass", "jackass", "dickhead", "dipshit", "retard", "retarded",
];

const DEVANAGARI_ROOTS = [
  "लवड़े", "लवडे", "लौड़े", "लौडे", "भोसड़ी", "भोसडी", "मादरचोद", "बहनचोद",
  "चूतिया", "गांडू", "हरामी", "कमीना", "रंडी", "भड़वा", "कुत्ता", "झाँट", "झांट",
];

const decodeLeetspeak = (str) => {
  let out = "";
  for (let i = 0; i < str.length; i++) out += LEET_MAP[str[i]] ?? str[i];
  return out;
};

const collapseRepeats = (str) => str.replace(/(.)\1+/g, "$1");
const normalizePhoneticHinglish = (str) =>
  str.replace(/w/g, "v").replace(/au/g, "av").replace(/ph/g, "f");

function damerauLevenshtein(a, b, maxDist = 1) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;
  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[la][lb];
}

function isTokenAbusive(rawToken) {
  const decoded = decodeLeetspeak(rawToken).replace(/[^a-z0-9]/g, "");
  if (!decoded || SAFE_ALLOWLIST.has(decoded)) return false;
  const collapsed = collapseRepeats(decoded);
  if (SAFE_ALLOWLIST.has(collapsed)) return false;
  const phonetic = normalizePhoneticHinglish(collapsed);

  if (
    SHORT_EXACT_ROOTS.has(decoded) ||
    SHORT_EXACT_ROOTS.has(collapsed) ||
    SHORT_EXACT_ROOTS.has(phonetic)
  ) {
    return true;
  }

  for (const root of STEM_ROOTS) {
    const normRoot = collapseRepeats(root);
    const phonRoot = normalizePhoneticHinglish(normRoot);
    if (decoded.includes(root) || collapsed.includes(normRoot) || phonetic.includes(phonRoot)) {
      return true;
    }
    if (normRoot.length >= 5 && collapsed.length >= 5) {
      if (
        damerauLevenshtein(collapsed, normRoot, 1) <= 1 ||
        damerauLevenshtein(phonetic, phonRoot, 1) <= 1
      ) {
        return true;
      }
    }
  }
  return false;
}

export function detectAbusiveContent(text) {
  if (!text || typeof text !== "string") return { flagged: false, reason: "" };
  const normalized = String(text).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  for (const dRoot of DEVANAGARI_ROOTS) {
    if (normalized.includes(dRoot)) {
      return {
        flagged: true,
        reason: "Be humble — please keep your message respectful and avoid abusive words.",
      };
    }
  }

  const tokens = normalized.split(/[\s,.;:!?/\\()[\]{}"'`~+-]+/).filter(Boolean);
  for (const token of tokens) {
    if (isTokenAbusive(token)) {
      return {
        flagged: true,
        reason: "Be humble — please keep your message respectful and avoid abusive words.",
      };
    }
  }

  let buffer = "";
  for (let i = 0; i < tokens.length; i++) {
    const clean = decodeLeetspeak(tokens[i]).replace(/[^a-z0-9]/g, "");
    if (clean.length <= 2) {
      buffer += clean;
      if (buffer.length >= 2 && isTokenAbusive(buffer)) {
        return {
          flagged: true,
          reason: "Be humble — please keep your message respectful and avoid abusive words.",
        };
      }
    } else {
      buffer = "";
    }
  }

  return { flagged: false, reason: "" };
}
