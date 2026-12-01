"use client";

import type { Locale } from "@varsha/i18n";
import { withBasePath } from "./sheets-db";

interface CompiledDict {
  exact: Map<string, string>;
  lowerExact: Map<string, string>;
  subRegex: RegExp | null;
  subMap: Map<string, string>;
}

const dictCache = new Map<Locale, CompiledDict>();
const inflightCache = new Map<Locale, Promise<CompiledDict | null>>();

// Lossless WeakMaps so switching en -> hi -> ta -> en never loses original English or double-translates
const originalTextMap = new WeakMap<Text, string>();
const lastAppliedTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();
const lastAppliedAttrMap = new WeakMap<Element, Record<string, string>>();

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA"]);
const SKIP_SUBSTRINGS = new Set([
  "all", "in", "or", "as", "is", "to", "of", "by", "on", "at", "no", "ok", "min", "max",
  "mid", "yr", "hrs", "exp", "mm", "cm", "km", "m", "l", "f", "s", "w", "n",
]);
const TRANSLATABLE_ATTRS = ["placeholder", "title"] as const;

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeWs(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function compileDictionary(raw: Record<string, string>): CompiledDict {
  const exact = new Map<string, string>();
  const lowerExact = new Map<string, string>();
  const subMap = new Map<string, string>();
  const subKeys: string[] = [];

  for (const [k, v] of Object.entries(raw)) {
    const nk = normalizeWs(k);
    const nv = normalizeWs(v);
    if (!nk || !nv || nk === nv) continue;
    exact.set(nk, nv);
    const lk = nk.toLowerCase();
    if (!lowerExact.has(lk)) lowerExact.set(lk, nv);

    // Build safe longest-first phrase matcher for dynamic interpolated templates
    if (
      nk.length >= 3 &&
      nk.length <= 58 &&
      !SKIP_SUBSTRINGS.has(lk) &&
      /[A-Za-z]{3,}/.test(nk) &&
      !nk.includes("http") &&
      !nk.includes("onlysanket.in") &&
      !nk.includes("GitHub Pages")
    ) {
      subMap.set(lk, nv);
      subKeys.push(nk);
    }
  }

  // Longest phrases first so "Ring Well Recharge" matches before "Ring Well" or "Recharge"
  subKeys.sort((a, b) => b.length - a.length);
  const capped = subKeys.slice(0, 320);
  const subRegex =
    capped.length > 0
      ? new RegExp(`(?<![A-Za-z])(${capped.map(escapeRegex).join("|")})(?![A-Za-z])`, "gi")
      : null;

  return { exact, lowerExact, subRegex, subMap };
}

export async function loadLocaleDictionary(locale: Locale): Promise<CompiledDict | null> {
  if (locale === "en") return null;
  const cached = dictCache.get(locale);
  if (cached) return cached;
  const pending = inflightCache.get(locale);
  if (pending) return pending;

  const promise = (async () => {
    try {
      const res = await fetch(withBasePath(`/i18n/${locale}.json`), { cache: "force-cache" });
      if (!res.ok) return null;
      const raw = (await res.json()) as Record<string, string>;
      const compiled = compileDictionary(raw);
      dictCache.set(locale, compiled);
      return compiled;
    } catch {
      return null;
    } finally {
      inflightCache.delete(locale);
    }
  })();

  inflightCache.set(locale, promise);
  return promise;
}

function translateSinglePiece(piece: string, dict: CompiledDict): string {
  const norm = normalizeWs(piece);
  if (!norm || !/[A-Za-z]{2,}/.test(norm)) return piece;

  const exactHit = dict.exact.get(norm) ?? dict.lowerExact.get(norm.toLowerCase());
  if (exactHit) return exactHit;

  // Strip common leading/trailing arrows or badges and retry exact lookup
  const arrowMatch = norm.match(/^([←→•✓✕+·—\s]+)?(.+?)([←→…:·—\s]+)?$/);
  if (arrowMatch && arrowMatch[2]) {
    const core = arrowMatch[2].trim();
    const coreHit = dict.exact.get(core) ?? dict.lowerExact.get(core.toLowerCase());
    if (coreHit) {
      return `${arrowMatch[1] ?? ""}${coreHit}${arrowMatch[3] ?? ""}`;
    }
  }

  // Fallback: word-boundary phrase substitution preserving all numbers, units, and standards
  if (dict.subRegex) {
    return norm.replace(dict.subRegex, (match) => {
      return dict.subMap.get(match.toLowerCase()) ?? match;
    });
  }
  return piece;
}

export function translateTextString(original: string, dict: CompiledDict): string {
  if (!original || !/[A-Za-z]{2,}/.test(original)) return original;

  const leadMatch = original.match(/^\s*/);
  const trailMatch = original.match(/\s*$/);
  const lead = leadMatch ? leadMatch[0] : "";
  const trail = trailMatch ? trailMatch[0] : "";
  const norm = normalizeWs(original);
  if (!norm) return original;

  // Tier 1: Exact full-string lookup
  const exactHit = dict.exact.get(norm) ?? dict.lowerExact.get(norm.toLowerCase());
  if (exactHit) return `${lead}${exactHit}${trail}`;

  // Tier 2: Compound separator split ("A · B · C", "A — B", "A | B")
  for (const sep of [" · ", " — ", " | "]) {
    if (norm.includes(sep)) {
      const translated = norm
        .split(sep)
        .map((part) => translateSinglePiece(part, dict))
        .join(sep);
      return `${lead}${translated}${trail}`;
    }
  }

  // Tier 3: Arrow-trimmed exact lookup or longest-first phrase substitution
  return `${lead}${translateSinglePiece(norm, dict)}${trail}`;
}

function shouldSkipElement(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (SKIP_TAGS.has(cur.tagName)) return true;
    if (cur.getAttribute("data-no-translate") === "true") return true;
    cur = cur.parentElement;
  }
  return false;
}

const INDIC_OR_ARABIC_RE = /[\u0900-\u0FFF\u0600-\u06FF\u1C50-\u1C7F\uABC0-\uABFF]/;

function applyTextNode(node: Text, dict: CompiledDict | null): void {
  if (shouldSkipElement(node.parentElement)) return;
  const currentVal = node.nodeValue ?? "";
  const lastApplied = lastAppliedTextMap.get(node);

  if (!dict) {
    // Only restore nodes that our DOM translator actually modified (never clobber React's getMessages)
    if (lastApplied !== undefined && currentVal === lastApplied) {
      const orig = originalTextMap.get(node);
      if (orig !== undefined && orig !== currentVal) {
        node.nodeValue = orig;
      }
    }
    lastAppliedTextMap.delete(node);
    return;
  }

  // If React updated this node with fresh English text (not our last write), capture the new English source
  if (lastApplied === undefined || currentVal !== lastApplied) {
    // If React's own getMessages(locale) already rendered Indic/Arabic script, leave React's text untouched
    if (INDIC_OR_ARABIC_RE.test(currentVal)) return;
    originalTextMap.set(node, currentVal);
  }

  const orig = originalTextMap.get(node) ?? currentVal;
  const nextVal = translateTextString(orig, dict);
  if (nextVal !== currentVal) {
    lastAppliedTextMap.set(node, nextVal);
    node.nodeValue = nextVal;
  } else {
    lastAppliedTextMap.set(node, currentVal);
  }
}

function applyElementAttrs(el: Element, dict: CompiledDict | null): void {
  if (shouldSkipElement(el)) return;
  let origRecord = originalAttrMap.get(el);
  let lastRecord = lastAppliedAttrMap.get(el);

  for (const attr of TRANSLATABLE_ATTRS) {
    const val = el.getAttribute(attr);
    if (val === null) continue;
    if (!origRecord) {
      origRecord = {};
      originalAttrMap.set(el, origRecord);
    }
    if (!lastRecord) {
      lastRecord = {};
      lastAppliedAttrMap.set(el, lastRecord);
    }
    if (!dict) {
      if (lastRecord[attr] !== undefined && val === lastRecord[attr]) {
        const orig = origRecord[attr];
        if (orig !== undefined && orig !== val) {
          el.setAttribute(attr, orig);
        }
      }
      delete lastRecord[attr];
      continue;
    }

    if (lastRecord[attr] === undefined || val !== lastRecord[attr]) {
      if (INDIC_OR_ARABIC_RE.test(val)) continue;
      origRecord[attr] = val;
    }
    const orig = origRecord[attr] ?? val;
    const nextVal = translateTextString(orig, dict);
    if (nextVal !== val) {
      lastRecord[attr] = nextVal;
      el.setAttribute(attr, nextVal);
    } else {
      lastRecord[attr] = val;
    }
  }
}

export function applyDomTranslation(root: Element, dict: CompiledDict | null): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let cur = walker.nextNode();
  while (cur) {
    applyTextNode(cur as Text, dict);
    cur = walker.nextNode();
  }

  const elements = root.querySelectorAll("[placeholder], [title]");
  elements.forEach((el) => applyElementAttrs(el, dict));
}

export function observeAndTranslateDom(root: Element, dict: CompiledDict | null): () => void {
  applyDomTranslation(root, dict);
  if (!dict) return () => {};

  let scheduled = false;
  let observer: MutationObserver | null = null;

  const runPass = () => {
    scheduled = false;
    if (!observer) return;
    observer.disconnect();
    applyDomTranslation(root, dict);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
  };

  observer = new MutationObserver(() => {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(runPass);
    }
  });
  observer.observe(root, { childList: true, subtree: true, characterData: true });

  return () => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };
}
