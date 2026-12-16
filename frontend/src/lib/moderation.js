/**
 * Algorithmic bilingual (English + Hindi/Hinglish) profanity & obfuscation detector.
 * Combines:
 * 1. Unicode NFKD + diacritic stripping + Devanagari/Romanized normalization
 * 2. Leetspeak & homoglyph decoding (@->a, 0->o, 3->e, $->s, etc.)
 * 3. Elongation collapse (fuuuuck -> fuck) & separator-stripped sliding check (b.s.d.k -> bsdk)
 * 4. Phonetic Hinglish equivalence (lawda/laude -> lavda/lavde)
 * 5. Bounded Damerau-Levenshtein edit distance (<= 1 for >=5-char roots) + safe allowlist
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

// Safe technical / conversational words that must never trigger false positives
const SAFE_ALLOWLIST = new Set([
  "classic",
  "class",
  "classes",
  "assistant",
  "assist",
  "pass",
  "passed",
  "passing",
  "password",
  "passport",
  "compass",
  "bypass",
  "glasses",
  "glass",
  "grass",
  "mass",
  "massive",
  "asset",
  "assets",
  "assess",
  "assessment",
  "assume",
  "assuming",
  "document",
  "documentation",
  "analysis",
  "analytics",
  "analyze",
  "button",
  "butter",
  "hello",
  "shell",
  "scrap",
  "scrape",
  "scraper",
  "therapist",
  "cockpit",
  "hancock",
  "dickens",
  "scunthorpe",
  "mishit",
  "shirt",
  "shift",
  "shot",
]);

// Short exact-token roots (matched only as whole normalized tokens to avoid false positives)
const SHORT_EXACT_ROOTS = new Set([
  "bsdk",
  "bkl",
  "mc",
  "bc",
  "mkc",
  "bkc",
  "fuck",
  "fuk",
  "fck",
  "shit",
  "sh1t",
  "cunt",
  "dick",
  "cock",
  "slut",
  "twat",
  "lodu",
  "laudu",
  "lund",
  "lnd",
  "chut",
  "chod",
  "gand",
  "gaand",
  "rand",
  "suar",
  "tatte",
  "tatti",
]);

// Longer roots & stems (>= 5 chars): matched via substring stem + phonetic + edit-distance <= 1
const STEM_ROOTS = [
  "lavda",
  "lavde",
  "lauda",
  "laude",
  "lawda",
  "lawde",
  "bhosdike",
  "bhosdi",
  "bhosda",
  "bhosad",
  "madarchod",
  "madarchodd",
  "behenchod",
  "bhenchod",
  "bhenchodh",
  "chutiya",
  "chutiye",
  "chutiyapa",
  "chodu",
  "chodna",
  "gandu",
  "gaandu",
  "harami",
  "haramzada",
  "haramkhor",
  "kamina",
  "kamine",
  "kaminey",
  "randi",
  "chinal",
  "bhadwa",
  "bhadwe",
  "kutta",
  "kutte",
  "kutiya",
  "kuttiya",
  "jhant",
  "jhatu",
  "chakka",
  "hijra",
  "motherfucker",
  "motherfuker",
  "fucker",
  "fucking",
  "fucked",
  "fuckoff",
  "bullshit",
  "asshole",
  "bastard",
  "bitch",
  "bitches",
  "whore",
  "dumbass",
  "jackass",
  "dickhead",
  "dipshit",
  "retard",
  "retarded",
];

// Devanagari abusive roots (matched directly after NFKD normalization)
const DEVANAGARI_ROOTS = [
  "लवड़े",
  "लवडे",
  "लौड़े",
  "लौडे",
  "भोसड़ी",
  "भोसडी",
  "मादरचोद",
  "बहनचोद",
  "चूतिया",
  "गांडू",
  "हरामी",
  "कमीना",
  "रंडी",
  "भड़वा",
  "कुत्ता",
  "झाँट",
  "झांट",
];

function decodeLeetspeak(str) {
  let out = "";
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    out += LEET_MAP[ch] ?? ch;
  }
  return out;
}

function collapseRepeats(str) {
  return str.replace(/(.)\1+/g, "$1");
}

function normalizePhoneticHinglish(str) {
  return str
    .replace(/w/g, "v")
    .replace(/au/g, "av")
    .replace(/ph/g, "f");
}

function normalizeText(input) {
  return String(input || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Damerau-Levenshtein distance with early exit if length diff > maxDist
 */
function damerauLevenshtein(a, b, maxDist = 1) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;

  const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist && i < la) {
      // Cannot recover if every cell in row already exceeds maxDist? Actually deletions can't reduce below rowMin - (la - i), so check conservatively.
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

    if (
      decoded.includes(root) ||
      collapsed.includes(normRoot) ||
      phonetic.includes(phonRoot)
    ) {
      return true;
    }

    // Bounded fuzzy match for obfuscated/typo variants of >=5-char roots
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

/**
 * Checks text for abusive words (English, Hinglish, Hindi Devanagari, leetspeak, spaced obfuscation).
 * @param {string} text
 * @returns {{ flagged: boolean, reason: string }}
 */
export function detectAbusiveContent(text) {
  if (!text || typeof text !== "string") {
    return { flagged: false, reason: "" };
  }

  const normalized = normalizeText(text);

  // 1. Check Devanagari script roots
  for (const dRoot of DEVANAGARI_ROOTS) {
    if (normalized.includes(dRoot)) {
      return {
        flagged: true,
        reason: "Be humble — please keep your message respectful and avoid abusive words.",
      };
    }
  }

  // 2. Token-by-token inspection (handles punctuation, leetspeak, repeats, typos)
  const tokens = normalized.split(/[\s,.;:!?/\\()[\]{}"'`~+-]+/).filter(Boolean);
  for (const token of tokens) {
    if (isTokenAbusive(token)) {
      return {
        flagged: true,
        reason: "Be humble — please keep your message respectful and avoid abusive words.",
      };
    }
  }

  // 3. Spaced-out / dot-separated obfuscation check across adjacent short tokens (e.g. "b s d k", "l a v d e", "f u c k")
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
