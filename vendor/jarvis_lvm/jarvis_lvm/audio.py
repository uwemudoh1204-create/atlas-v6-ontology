"""Audio conversion helpers for the voice sidecar."""

from __future__ import annotations

import io
import wave

import numpy as np

# Fades are short enough to be inaudible but long enough to stop the click a
# hard cut leaves at a segment boundary.
_FADE_SECONDS = 0.005


def pcm16(samples: np.ndarray) -> bytes:
    """Convert float32 samples in [-1, 1] to little-endian signed 16-bit PCM."""
    clipped = np.clip(np.asarray(samples, dtype=np.float32), -1.0, 1.0)
    return (clipped * 32767.0).astype("<i2").tobytes()


def wav_bytes(samples: np.ndarray, sample_rate: int) -> bytes:
    """Encode mono float32 samples as a 16-bit PCM WAV file."""
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(int(sample_rate))
        handle.writeframes(pcm16(samples))
    return buffer.getvalue()


def silence(sample_rate: int, milliseconds: int) -> np.ndarray:
    """Return mono float32 silence of the requested length."""
    if milliseconds <= 0:
        return np.zeros(0, dtype=np.float32)
    return np.zeros(int(sample_rate * milliseconds / 1000), dtype=np.float32)


def trim_silence(
    samples: np.ndarray,
    *,
    sample_rate: int,
    threshold: float = 0.004,
    pad_ms: int = 12,
) -> np.ndarray:
    """Trim leading and trailing near-silence, keeping a short pad.

    Kokoro pads each utterance with silence. Without this, joining clauses adds
    that padding to the pause we insert and the delivery drags.
    """
    audio = np.asarray(samples, dtype=np.float32).reshape(-1)
    if audio.size == 0:
        return audio
    loud = np.flatnonzero(np.abs(audio) > threshold)
    if loud.size == 0:
        return np.zeros(0, dtype=np.float32)
    pad = int(sample_rate * pad_ms / 1000)
    start = max(0, int(loud[0]) - pad)
    end = min(audio.size, int(loud[-1]) + pad + 1)
    return audio[start:end]


def apply_fades(
    samples: np.ndarray, *, sample_rate: int, seconds: float = _FADE_SECONDS
) -> np.ndarray:
    """Apply a short linear fade in and out so joined segments do not click."""
    audio = np.asarray(samples, dtype=np.float32).reshape(-1).copy()
    fade = min(int(sample_rate * seconds), audio.size // 2)
    if fade <= 0:
        return audio
    ramp = np.linspace(0.0, 1.0, fade, dtype=np.float32)
    audio[:fade] *= ramp
    audio[-fade:] *= ramp[::-1]
    return audio


def concat(parts: list[np.ndarray]) -> np.ndarray:
    """Concatenate audio parts, ignoring empty entries."""
    present = [part for part in parts if part.size]
    if not present:
        return np.zeros(0, dtype=np.float32)
    return np.concatenate(present).astype(np.float32, copy=False)
