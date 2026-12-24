"""CPU-first Kokoro engine for the Jarvis LVM package."""

from __future__ import annotations

import os
import threading
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import onnxruntime as ort
import psutil
from kokoro_onnx import Kokoro

from .audio import apply_fades, concat, silence, trim_silence, wav_bytes
from .delivery import LEAD_IN_MS, STYLE_JARVIS, STYLE_OFF, plan_speech

DEFAULT_VOICE = "jarvis-prime"
DEFAULT_SPEED = 0.95
DEFAULT_LANG = "en-gb"
DEFAULT_STYLE = STYLE_JARVIS
STYLE_DIM = 256


def default_root() -> Path:
    """Return the package root containing models/, voices/, and samples/."""
    configured = os.environ.get("JARVIS_LVM_ROOT")
    if configured:
        return Path(configured).expanduser().resolve()
    return Path(__file__).resolve().parent.parent


def physical_cores() -> int:
    try:
        count = psutil.cpu_count(logical=False)
    except Exception:
        count = None
    return max(1, count or os.cpu_count() or 1)


def load_styles(directory: str | Path) -> dict[str, np.ndarray]:
    """Load and validate Kokoro style vectors from *directory*."""
    root = Path(directory)
    styles: dict[str, np.ndarray] = {}
    if not root.is_dir():
        return styles
    for path in sorted(root.glob("*.npy")):
        try:
            style = np.load(path, allow_pickle=False)
        except Exception as exc:
            raise ValueError(f"could not read {path.name}: {exc}") from exc
        if style.ndim == 2 and style.shape[-1] == STYLE_DIM:
            style = style[:, None, :]
        if (
            style.ndim != 3
            or style.shape[1] != 1
            or style.shape[2] != STYLE_DIM
            or style.shape[0] < 1
        ):
            raise ValueError(
                f"{path.name}: expected (frames, 1, {STYLE_DIM}) or "
                f"(frames, {STYLE_DIM}), got {style.shape}"
            )
        style = np.asarray(style, dtype=np.float32)
        if not np.isfinite(style).all():
            raise ValueError(f"{path.name}: contains non-finite values")
        styles[path.stem] = style
    return styles


@dataclass(frozen=True)
class SynthResult:
    wav: bytes
    sample_rate: int
    voice: str
    seconds: float
    style: str = DEFAULT_STYLE
    segments: int = 1


class JarvisLVM:
    """Load Kokoro once and synthesize with the packaged Jarvis style vectors."""

    def __init__(
        self,
        root: str | Path | None = None,
        *,
        model_path: str | Path | None = None,
        voices_path: str | Path | None = None,
        voices_dir: str | Path | None = None,
        intra_threads: int = 0,
    ) -> None:
        self.root = Path(root).resolve() if root else default_root()
        self.model_path = Path(
            model_path or self.root / "models" / "kokoro-v1.0.int8.onnx"
        )
        self.voices_path = Path(
            voices_path or self.root / "voices" / "voices-v1.0.bin"
        )
        self.voices_dir = Path(voices_dir or self.root / "voices")
        for label, path in (
            ("model", self.model_path),
            ("voices", self.voices_path),
        ):
            if not path.is_file():
                raise FileNotFoundError(
                    f"{label} not found: {path}. Set JARVIS_LVM_ROOT to the "
                    "directory containing models/ and voices/."
                )

        count = physical_cores() if intra_threads <= 0 else intra_threads
        options = ort.SessionOptions()
        options.intra_op_num_threads = count
        options.inter_op_num_threads = 1
        options.graph_optimization_level = (
            ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        )
        session = ort.InferenceSession(
            str(self.model_path),
            sess_options=options,
            providers=["CPUExecutionProvider"],
        )

        # kokoro-onnx constructs its own session. Inject the tuned session only
        # for construction, then restore the module factory.
        import kokoro_onnx

        original = kokoro_onnx.create_session
        kokoro_onnx.create_session = lambda _path: session
        try:
            self._kokoro = Kokoro(str(self.model_path), str(self.voices_path))
        finally:
            kokoro_onnx.create_session = original

        self._styles = load_styles(self.voices_dir)
        self._voices = sorted(set(self._kokoro.get_voices()) | set(self._styles))
        self._lock = threading.Lock()
        self._intra_threads = count

    @property
    def voices(self) -> list[str]:
        return list(self._voices)

    @property
    def custom_voices(self) -> list[str]:
        return sorted(self._styles)

    @property
    def intra_threads(self) -> int:
        return self._intra_threads

    def synthesize(
        self,
        text: str,
        *,
        voice: str = DEFAULT_VOICE,
        speed: float = DEFAULT_SPEED,
        lang: str = DEFAULT_LANG,
        style: str = DEFAULT_STYLE,
    ) -> SynthResult:
        text = text.strip()
        if not text:
            raise ValueError("text is empty")
        if len(text) > 5000:
            raise ValueError("text exceeds 5000 characters")
        if voice not in self._voices:
            raise ValueError(
                f"unknown voice {voice!r}; available: {', '.join(self._voices)}"
            )
        if not 0.5 <= speed <= 2.0:
            raise ValueError("speed must be between 0.5 and 2.0")
        selected: str | np.ndarray = self._styles.get(voice, voice)
        plan = plan_speech(text, style=style, pace=speed)
        if not plan:
            raise ValueError("text is empty after normalization")

        rendered: list[tuple[np.ndarray, int]] = []
        sample_rate = 24000
        with self._lock:
            for segment in plan:
                samples, rate = self._kokoro.create(
                    segment.text,
                    voice=selected,
                    speed=segment.speed,
                    lang=lang,
                )
                sample_rate = int(rate)
                audio = apply_fades(
                    trim_silence(samples, sample_rate=sample_rate),
                    sample_rate=sample_rate,
                )
                rendered.append((audio, segment.gap_after_ms))

        parts = [silence(sample_rate, LEAD_IN_MS)]
        for audio, gap_after_ms in rendered:
            parts.append(audio)
            if gap_after_ms:
                parts.append(silence(sample_rate, gap_after_ms))
        joined = concat(parts)
        return SynthResult(
            wav=wav_bytes(joined, sample_rate),
            sample_rate=sample_rate,
            voice=voice,
            seconds=round(len(joined) / sample_rate, 3),
            style=style,
            segments=len(plan),
        )
