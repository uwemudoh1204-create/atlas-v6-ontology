ATLAS V24 — DIRECT ANSWER PATCH

1. Stop ULTRON's current reply. Stop the ATLAS black terminal with Ctrl+C.
2. Extract the contents of this patch ZIP into your existing extracted
   ATLAS_V24_LIVE_LOCAL_AI folder (the folder containing server.py).
3. Select Replace the files in the destination.
4. Double-click START_ATLAS_LOCAL_AI_WINDOWS.bat again. Your downloaded
   Qwen3 model stays installed. No new download or API key is needed.
5. In ULTRON CHAT use QUICK or BALANCED for normal questions.

The patch requests non-thinking output using Ollama's think flag and Qwen's
/no_think instruction, uses a structured final answer, and displays only a
validated completed answer. It rejects drafts rather than showing self-talk.
It also answers ATLAS-specific architecture questions from the actual product
configuration. Replies can take longer before appearing because draft text is
not streamed to the UI.

The patch passed 27 Python and 26 JavaScript tests, including simulated local
provider output through the actual chat route, malformed responses, and
architecture questions. Generation with the patched model on your PC has
not yet been verified.
