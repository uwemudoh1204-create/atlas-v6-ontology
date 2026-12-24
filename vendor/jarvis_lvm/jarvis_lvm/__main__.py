"""Command-line interface for the Jarvis local voice model."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from .engine import DEFAULT_SPEED, DEFAULT_STYLE, DEFAULT_VOICE, JarvisLVM
from .text import normalize_text


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="jarvis-lvm",
        description=(
            "Synthesize speech locally with the Jarvis LVM Kokoro voice. "
            "No API key and no network access are used."
        ),
    )
    parser.add_argument("--text", help="text to speak")
    parser.add_argument(
        "--text-file",
        type=Path,
        help="read text from a UTF-8 file instead of --text",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=Path("jarvis.wav"),
        help="output WAV path (default: jarvis.wav)",
    )
    parser.add_argument(
        "--voice",
        default=DEFAULT_VOICE,
        help=f"voice preset (default: {DEFAULT_VOICE})",
    )
    parser.add_argument(
        "--speed",
        type=float,
        default=DEFAULT_SPEED,
        help=f"speech speed, 0.5-2.0 (default: {DEFAULT_SPEED})",
    )
    parser.add_argument(
        "--lang",
        default="en-gb",
        help="Kokoro language code (default: en-gb)",
    )
    parser.add_argument(
        "--style",
        default=DEFAULT_STYLE,
        choices=("jarvis", "off"),
        help=(
            "delivery: 'jarvis' adds measured clause pauses and a slower "
            f"terminal clause; 'off' speaks each sentence plainly (default: "
            f"{DEFAULT_STYLE})"
        ),
    )
    parser.add_argument(
        "--model-dir",
        type=Path,
        help=(
            "directory containing models/ and voices/ "
            "(default: package root or JARVIS_LVM_ROOT)"
        ),
    )
    parser.add_argument(
        "--intra-threads",
        type=int,
        default=0,
        help="ONNX CPU threads (0 = one per physical core)",
    )
    parser.add_argument(
        "--raw",
        action="store_true",
        help="skip Markdown/acronym normalization",
    )
    parser.add_argument(
        "--list-voices",
        action="store_true",
        help="list packaged and Kokoro voices, then exit",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        model = JarvisLVM(
            root=args.model_dir,
            intra_threads=args.intra_threads,
        )
    except Exception as exc:
        parser.error(str(exc))

    if args.list_voices:
        for voice in model.voices:
            marker = "*" if voice == DEFAULT_VOICE else " "
            print(f"{marker} {voice}")
        return 0

    if bool(args.text) == bool(args.text_file):
        parser.error("provide exactly one of --text or --text-file")
    text = args.text
    if args.text_file:
        try:
            text = args.text_file.read_text(encoding="utf-8")
        except OSError as exc:
            parser.error(f"could not read {args.text_file}: {exc}")
    if not args.raw:
        text = normalize_text(text)
    if not text:
        parser.error("text is empty after normalization")

    try:
        result = model.synthesize(
            text,
            voice=args.voice,
            speed=args.speed,
            lang=args.lang,
            style=args.style,
        )
    except Exception as exc:
        parser.error(str(exc))

    try:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_bytes(result.wav)
    except OSError as exc:
        parser.error(f"could not write {args.out}: {exc}")

    print(
        f"wrote {args.out}  voice={result.voice}  "
        f"rate={result.sample_rate}Hz  duration={result.seconds}s  "
        f"style={result.style}  segments={result.segments}  "
        f"threads={model.intra_threads}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
