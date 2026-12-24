"""Small, predictable text cleanup for spoken assistant output.

The implementation lives in :mod:`jarvis_lvm.delivery` so the CLI, the engine,
and the delivery planner cannot drift apart.
"""

from __future__ import annotations

from .delivery import normalize_text

__all__ = ["normalize_text"]
