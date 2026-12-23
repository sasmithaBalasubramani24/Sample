# MathLens Code Review & Bug Audit (Prompt 24)

## Potential Bugs Reviewed Across the App

1. **Incorrect OCR recognition** — Blurry, low-resolution, or dimly lit photos produce empty text, garbled digits (`o`/`O` vs `0`), or low-confidence expressions.
2. **Handwritten mathematical expression errors** — Handwritten symbols arrive as Unicode variants (`×`, `÷`, `−`, `²`, `＝`, or `6 X 7`), which break solvers and topic classifiers if left raw.
3. **API failures & timeouts** — Remote OCR or AI solving endpoints can return 4xx/5xx responses, malformed JSON, or hang indefinitely on slow mobile networks.
4. **Inaccurate solution generation** — Naive `eval()` fails on fractions, quadratics, or word problems and introduces security risk; order-of-operations (`BODMAS`) mistakes happen when evaluated left to right.
5. **Image upload issues** — Missing camera/gallery permissions, unsupported file formats (`.pdf`), oversized images (>15 MB), or canceled pickers can crash the screen if unchecked.
6. **Repeated submissions** — Rapidly double-tapping **Solve Problem** creates duplicate problem entries in history and triggers unnecessary solver calls.
7. **Storage errors** — Corrupted JSON in `AsyncStorage`, quota errors, or unexpected schema types can crash startup hydration or wipe student data silently.

---

## Top 3 Issues Fixed (with Root Cause)

### 1. Handwritten & Unicode OCR Expression Errors (`src/utils/mathUtils.js` & `src/services/ocrService.js`)
- **Cause**: Camera OCR often returns non-ASCII math symbols (`×`, `÷`, `−`, `²`, `＝`), handwritten `X` between numbers, or `O` instead of `0`, which breaks downstream equation parsing and topic classification.
- **Fix**: Added `formatMathExpression()` to normalise Unicode symbols, fix `digit X digit` and `o`/`O` digit confusions, keep fractions tight, and preserve negative signs. `ScanProblemScreen` also exposes the recognised expression in an editable input with confidence warnings so students can correct mistakes before solving.

### 2. Rapid Repeated Submissions & Race Conditions (`src/context/ProblemContext.js` & `src/screens/ScanProblemScreen.js`)
- **Cause**: On mobile touchscreens, students frequently double-tap **Solve Problem** while waiting for an async solver, and React state updates have not flushed yet on the second tap—inserting duplicate history items.
- **Fix**: Guarded `handleSolve` with a `solving` lock flag, added a synchronous `lastSubmissionRef` timestamp window (3 s) in `ProblemProvider.addProblem`, and added reducer-level deduplication (10 s window on normalised question text and `id`). `addProblem` now returns `{ added, problem }` using a live `problemsRef`, so a deduplicated tap navigates to the existing saved problem instead of creating an unsaved phantom problem object.

### 3. Storage Corruption & API Failure Handling (`src/context/AuthContext.js`, `src/context/ProblemContext.js`, `src/services/solverService.js`, `src/services/ocrService.js`)
- **Cause**: Unwrapped `JSON.parse(await AsyncStorage.getItem(...))` and un-timed `fetch()` calls can leave the app stuck on a loading spinner or throw unhandled exceptions when offline, returning 500s, or reading corrupted data.
- **Fix**: Added safe JSON read/write wrappers with fallback recovery and user-visible storage error banners, replaced `eval()` with a safe shunting-yard arithmetic parser plus dedicated linear/quadratic/fraction/geometry solvers, and added `AbortController` timeouts and clean HTTP/empty-response errors for both OCR and solver APIs.
