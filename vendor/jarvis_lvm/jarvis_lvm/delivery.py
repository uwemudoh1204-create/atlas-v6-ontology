"""JARVIS delivery: speech normalisation and a prosody-aware segment plan.

Kokoro has a fixed voice per style vector, so identity comes from the vector and
most of the *character* comes from pacing. This module turns a reply into short
clause segments with their own speaking rate and pause, which is what makes a
neutral British voice read as the measured, deliberate JARVIS cadence: a calm
opening, a small lift in the middle, and a slower, falling final clause.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

STYLE_JARVIS = "jarvis"
STYLE_OFF = "off"
STYLES = (STYLE_JARVIS, STYLE_OFF)

# One long reply would become dozens of model calls; past this we stop
# splitting and let the remaining text speak as one segment.
MAX_SEGMENTS = 12
# A breath before the first word. Small, but it stops replies from starting
# abruptly after the UI stops showing the spinner.
LEAD_IN_MS = 60
# Pause after a clause and after a full stop (milliseconds).
CLAUSE_GAP_MS = 130
SENTENCE_GAP_MS = 240

_FENCED_CODE = re.compile(r"```.*?```", re.DOTALL)
_INLINE_CODE = re.compile(r"`([^`]+)`")
_MARKDOWN_LINK = re.compile(r"\[([^\]]+)\]\([^)]+\)")
_EMPHASIS = re.compile(r"[*_]{1,3}([^*_\n]+)[*_]{1,3}")
_HEADING = re.compile(r"^[ \t]{0,3}#{1,6}[ \t]*", re.MULTILINE)
_BULLET = re.compile(r"^[ \t]{0,3}[-*+][ \t]+", re.MULTILINE)
_WHITESPACE = re.compile(r"\s+")

# Symbols and abbreviations that a phonemiser reads badly or not at all.
_SYMBOLS = (
    (re.compile(r"\u2192"), " to "),
    (re.compile(r"\u2190"), " from "),
    (re.compile(r"\u2248"), " approximately "),
    (re.compile(r"\betc\."), "et cetera"),
    (re.compile(r"\be\.g\."), "for example"),
    (re.compile(r"\bi\.e\."), "that is"),
    (re.compile(r"\bvs\.?(?=\s)"), " versus"),
    (re.compile(r"&"), " and "),
    (re.compile(r"%"), " percent"),
)

_UNITS = (
    (re.compile(r"\b(k|K)Hz\b"), "kilohertz"),
    (re.compile(r"\b(M|m)Hz\b"), "megahertz"),
    (re.compile(r"\bGB\b"), "gigabytes"),
    (re.compile(r"\bMB\b"), "megabytes"),
    (re.compile(r"\bKB\b"), "kilobytes"),
    (re.compile(r"\bTB\b"), "terabytes"),
    (re.compile(r"\bms\b"), "milliseconds"),
    (re.compile(r"\bkW\b"), "kilowatts"),
)

# Spoken as letters. Values are written with dots so espeak-ng pauses between
# them the way a person saying "A P I" does.
_ACRONYMS = {
    "AI": "A.I.",
    "API": "A.P.I.",
    "APIs": "A.P.I.s",
    "BIOS": "BIOS",
    "CLI": "C.L.I.",
    "CPU": "C.P.U.",
    "CSS": "C.S.S.",
    "DNS": "D.N.S.",
    "GPU": "G.P.U.",
    "GUI": "G.U.I.",
    "HTML": "H.T.M.L.",
    "HTTP": "H.T.T.P.",
    "HTTPS": "H.T.T.P.S.",
    "ID": "I.D.",
    "IDs": "I.D.s",
    "IP": "I.P.",
    "JSON": "J.S.O.N.",
    "LLM": "L.L.M.",
    "LLMs": "L.L.M.s",
    "ML": "M.L.",
    "NLP": "N.L.P.",
    "OS": "O.S.",
    "PDF": "P.D.F.",
    "RAM": "RAM",
    "SDK": "S.D.K.",
    "SQL": "sequel",
    "SSH": "S.S.H.",
    "SSD": "S.S.D.",
    "TCP": "T.C.P.",
    "UDP": "U.D.P.",
    "UI": "U.I.",
    "URI": "U.R.I.",
    "URL": "U.R.L.",
    "USB": "U.S.B.",
    "VPN": "V.P.N.",
    "YAML": "YAML",
}
_ACRONYM_RE = re.compile(
    r"\b(" + "|".join(sorted(_ACRONYMS, key=len, reverse=True)) + r")\b"
)

# Never break after these, even though they end in a full stop.
_ABBREVIATIONS = {
    "mr",
    "mrs",
    "ms",
    "dr",
    "prof",
    "sr",
    "jr",
    "st",
    "no",
    "vs",
    "e.g",
    "i.e",
}

_SENTENCE_END = ".!?\u2026"
_CLAUSE_END = ",;:\u2014"


def normalize_text(text: str) -> str:
    """Strip markup and expand the tokens a phonemiser mangles."""
    text = _FENCED_CODE.sub(" ", text)
    text = _INLINE_CODE.sub(r"\1", text)
    text = _MARKDOWN_LINK.sub(r"\1", text)
    text = _EMPHASIS.sub(r"\1", text)
    text = _HEADING.sub("", text)
    text = _BULLET.sub("", text)
    text = _ACRONYM_RE.sub(lambda match: _ACRONYMS[match.group(1)], text)
    for pattern, replacement in _UNITS:
        text = pattern.sub(replacement, text)
    for pattern, replacement in _SYMBOLS:
        text = pattern.sub(replacement, text)
    return _WHITESPACE.sub(" ", text).strip()


@dataclass(frozen=True)
class Segment:
    """One utterance rendered at its own rate, followed by a pause."""

    text: str
    speed: float
    gap_after_ms: int


def _is_decimal(text: str, index: int) -> bool:
    """True when the full stop at *index* is inside a number or abbreviation."""
    if text[index] != ".":
        return False
    before = text[:index].rstrip()
    if not before:
        return True
    word = before.rsplit(" ", 1)[-1].lower()
    if word in _ABBREVIATIONS:
        return True
    if len(word) == 1 and word.isalpha():
        return True  # an initial: "J. R. Smith"
    return before[-1].isdigit() and index + 1 < len(text) and (
        text[index + 1].isdigit()
    )


def _split_units(text: str) -> list[str]:
    """Split into sentence and clause units, keeping the punctuation."""
    units: list[str] = []
    start = 0
    index = 0
    length = len(text)
    while index < length:
        char = text[index]
        if char in _SENTENCE_END and not _is_decimal(text, index):
            end = index + 1
            while end < length and text[end] in _SENTENCE_END:
                end += 1
            if end >= length or text[end] == " ":
                units.append(text[start:end].strip())
                start = end
                index = end
                continue
        elif char in _CLAUSE_END:
            if index + 1 >= length or text[index + 1] == " ":
                units.append(text[start : index + 1].strip())
                start = index + 1
                index += 1
                continue
        index += 1
    tail = text[start:].strip()
    if tail:
        units.append(tail)
    return [unit for unit in units if unit]


def _merge_overflow(units: list[str]) -> list[str]:
    """Keep the plan small by folding the tail into the last kept unit."""
    if len(units) <= MAX_SEGMENTS:
        return units
    kept = units[: MAX_SEGMENTS - 1]
    kept.append(" ".join(units[MAX_SEGMENTS - 1 :]))
    return kept


def _gap_after(unit: str) -> int:
    return SENTENCE_GAP_MS if unit[-1] in _SENTENCE_END else CLAUSE_GAP_MS


def _segment_speed(index: int, count: int, style: str) -> float:
    """Rate multiplier: calm open, steady middle, slower terminal clause."""
    if count == 1:
        return 0.98 if style == STYLE_JARVIS else 1.0
    if style != STYLE_JARVIS:
        return 1.0
    if index == 0:
        return 0.99
    if index == count - 1:
        return 0.96
    return 1.0


def plan_speech(
    text: str, *, style: str = STYLE_JARVIS, pace: float = 1.0
) -> list[Segment]:
    """Build the segment plan for *text*.

    ``style="off"`` returns a single segment at ``pace`` with no inserted
    pause, which is the pre-delivery behaviour.
    """
    if style not in STYLES:
        raise ValueError(f"unknown style {style!r}; expected one of {STYLES}")
    cleaned = normalize_text(text)
    if not cleaned:
        return []
    if style == STYLE_OFF:
        return [Segment(text=cleaned, speed=_clamp(pace), gap_after_ms=0)]

    units = _merge_overflow(_split_units(cleaned))
    segments: list[Segment] = []
    for index, unit in enumerate(units):
        speed = _clamp(pace * _segment_speed(index, len(units), style))
        gap = 0 if index == len(units) - 1 else _gap_after(unit)
        segments.append(Segment(text=unit, speed=speed, gap_after_ms=gap))
    return segments


def _clamp(speed: float) -> float:
    return max(0.5, min(2.0, float(speed)))
