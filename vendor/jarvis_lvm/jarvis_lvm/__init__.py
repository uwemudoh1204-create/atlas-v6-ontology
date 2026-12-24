"""Jarvis LVM: a local, CPU-first British-butler voice model."""

from .delivery import plan_speech
from .engine import (
    DEFAULT_SPEED,
    DEFAULT_STYLE,
    DEFAULT_VOICE,
    JarvisLVM,
    SynthResult,
)
from .text import normalize_text

__version__ = "1.1.0"
__all__ = [
    "DEFAULT_SPEED",
    "DEFAULT_STYLE",
    "DEFAULT_VOICE",
    "JarvisLVM",
    "SynthResult",
    "normalize_text",
    "plan_speech",
    "__version__",
]
