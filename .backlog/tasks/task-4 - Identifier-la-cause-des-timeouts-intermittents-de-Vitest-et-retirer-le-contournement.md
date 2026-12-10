---
id: TASK-4
title: >-
  Identifier la cause des timeouts intermittents de Vitest et retirer le
  contournement
status: Done
assignee:
  - '@claude'
created_date: '2026-11-07 08:04'
updated_date: '2026-12-10 13:36'
labels:
  - testing
  - tech-debt
dependencies: []
references:
  - vitest.config.mjs
documentation:
  - docs/termines/audits/vitest-timeouts-notes.md
modified_files:
  - vitest.config.mjs
  - tests/js/lab/simulations/flocking.test.js
  - tests/js/lab/simulations/avoidance.test.js
  - tests/js/lab/simulations/shape.test.js
  - docs/termines/audits/vitest-timeouts-notes.md
  - docs/termines/archive-index.md
  - docs/en-cours/current-work-index.md
  - docs/en-cours/boids-evolutions-notes.md
priority: low
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Des tests JS sans lien entre eux (DnD, Simon, boids, y compris des tests synchrones) expirent de façon intermittente à 5 s quand la machine est chargée, ce qui peut bloquer le hook pre-commit. Un contournement a été appliqué le 2026-11-07 (`testTimeout: 20000` dans `vitest.config.mjs`) pour débloquer le travail ; il masque le symptôme sans traiter la cause, qui n’est pas identifiée. Cette tâche évite que ce contournement soit oublié.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La cause du gel du processus de test sous charge est identifiée ou écartée avec des preuves
- [x] #2 Le contournement `testTimeout` de `vitest.config.mjs` est retiré ou réduit, ou son maintien est justifié dans la note
- [x] #3 `docs/en-cours/vitest-timeouts-notes.md` est à jour, ou déplacé vers `docs/termines/` une fois la tâche close
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Confirm the root cause: wall clock jumps inside WSL2. DONE.
2. System-level fix: disable systemd-timesyncd in WSL (Benj ran `sudo systemctl disable --now systemd-timesyncd`, 2026-12-09 16:16). DONE, verified (no jumps, WSL = Windows clock).
3. Remove global `testTimeout: 20000` from vitest.config.mjs. DONE (uncommitted).
4. Give the one genuinely slow test (flocking.test.js, 500 boids case, ~9 s) its own timeout (30000) instead of a global one. DONE (uncommitted), NOT yet verified by a test run.
5. NEXT: run `npx vitest run` 3 times idle + a few times under CPU load (e.g. 16 busy loops), then `make check`.
6. NEXT: update docs/en-cours/vitest-timeouts-notes.md (cause, evidence, fix, the remaining per-test timeout) and move it to docs/termines/; update the task Documentation path; check ACs; commit.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-12-09 observation (during TASK-1.2): one `make check` run failed on 1 Vitest test in tests/js/lab/simulations/flocking.test.js, the parametrized case around line 927 "a flock of %d boids (seed %d) comes close to the trees, goes round them and never needs the ground" (the [500, 1] row was shown in the excerpt). The exact error message was not captured (timeout assumed, not confirmed). Immediate rerun passed. On the next run that case took 8975 ms (500 boids, seed 1), flocking.test.js 23.5 s in total, shape.test.js 11.9 s: these long simulation tests are the first suspects. Next action: capture the actual error (e.g. loop `npx vitest run tests/js/lab/simulations/flocking.test.js` and keep the failing output).

2026-12-09, second occurrence, error captured (pre-commit hook): tests/js/lab/simulations/landscape.test.js:88 "landscape silhouettes > never rise above the tallest allowed element nor sink below the ground" failed with "Test timed out in 20000ms" while Vitest reported its duration as 1146 ms (whole file 2615 ms, whole run 24.9 s). A synchronous test cannot be interrupted by its own timer, and the reported duration is far below 20 s: this points to the timer or clock rather than to slow tests (hypotheses to check: wall-clock jumps under WSL2, worker event loop starvation between tests, fake timers leaking from another test). Not the same test as the first occurrence (flocking.test.js), consistent with the task description (unrelated tests).

2026-12-09, third occurrence (next pre-commit run, a few minutes later): tests/js/games/simon.test.js "Simon game logic > accepts a correct sequence and prepares the next round on round complete" timed out at 20000 ms; a trivial logic test, unrelated to the simulations. 2 failures out of the last 3 make check runs: the problem now reproduces often enough to investigate, and it blocks commits through the pre-commit hook.

2026-12-09, root cause identified. Vitest 3.2.6 (`@vitest/runner` chunk-hooks.js) measures test duration with performance.now (monotonic) but, for a test that returns synchronously, checks the timeout with `Date.now() - startTime >= timeout` (wall clock, line ~1883, see vitest issue #2920). A forward wall-clock jump during a test therefore fails it with 'Test timed out in Nms' while its reported duration stays short: exactly the 1146 ms / 20000 ms observation.

The WSL2 wall clock does jump. A watcher comparing Date.now and performance.now every 50 ms for 4 minutes logged a jump of +25.9 s followed ~5 s later by -26.4 s, repeating every ~10-15 s. `timedatectl timesync-status` shows systemd-timesyncd (ntp.ubuntu.com, poll 32 s) with an offset of -26.37 s, and dmesg shows the Hyper-V `hv_utils` TimeSync driver also active. Two time sources disagree by ~26 s (the Windows host clock seems ~26 s fast compared to NTP) and keep resetting the clock. With testTimeout 5 s any jump hit tests often; with 20 s, the ~26 s jumps still exceed it, which is why failures reappeared. CPU load only made it more likely by lengthening the window (not the cause). During the measurement 1 of 5 full Vitest runs failed with 'Test timed out in 20000ms'.

Raising testTimeout cannot fix this (a 26 s jump beats 20 s). The fix is system-level and needs sudo / Windows admin: see plan step 2.

2026-12-09, session continued (Benj had to leave mid-verification).

Correction of an earlier hypothesis: the Windows host clock is NOT off. `w32tm /stripchart /computer:time.windows.com` showed an offset of about -0.01 s (note: `w32tm /resync` first answered 'no time data available' and `w32tm /query /status` showed 'not synchronized', stratum 0, but the stripchart proves the host clock is right). After stopping systemd-timesyncd, the WSL clock matched Windows within ~20 ms (`cmd.exe /c echo %time%` vs `date`, spawn delay included). So the misbehaving party was systemd-timesyncd inside WSL (it reported a -26.37 s offset against ntp.ubuntu.com and kept stepping the clock while hv_utils stepped it back). Why timesyncd computed a wrong 26 s offset is not established (hypothesis only: NTP over the WSL NAT, or interaction with hv_utils); it does not matter once only hv_utils sets the clock.

Fix applied by Benj (sudo): `systemctl disable --now systemd-timesyncd` (journal: stopped 16:16:38; `systemctl is-enabled` = disabled). Verification: the Date.now vs performance.now watcher (scratch script, 150 s, 50 ms sampling) logged zero jumps > 200 ms, versus a ±26 s jump every ~5 s before.

Then removed `testTimeout: 20000` (and its comment) from vitest.config.mjs. Three full runs: each time exactly 1 failure, always the same and deterministic: flocking.test.js 'a flock of 500 boids (seed 1) comes close to the trees...' -> 'Test timed out in 5000ms'. This test genuinely runs ~9 s (2500 frames, 500 boids); it was added after the workaround, which hid that it needs more than the 5 s default. All other 383 tests passed in all three runs, no spurious timeout anymore.

Change made, NOT yet verified: per-test timeout `30000` as the third argument of that `test.each(...)` in tests/js/lab/simulations/flocking.test.js (with a comment), keeping Vitest's 5 s default everywhere else. The verification run (3 idle + 4 under 16 busy loops) was interrupted before it ran.

Working tree state: uncommitted changes in vitest.config.mjs and tests/js/lab/simulations/flocking.test.js. Doc note not updated yet. Resume at plan step 5.

2026-12-10, verification (plan step 5). timesyncd still disabled. Idle: 3/3 full runs green (384/384). Under load (16 busy loops on 12 cores): 4/4 runs failed, always the same 6 tests, with real durations (~9 s reported for a 5 s limit): avoidance 'flock among obstacles', flocking 'roost in 3D' 500 boids, shape.test.js 4 cases. Not clock jumps: genuinely heavy simulations (2-3.6 s idle) that the global 20 s workaround had also hidden. Decision (Benj): per-test 30 s timeout on these, as for the trees test; option of a dedicated 'slow' Vitest project deferred to TASK-17. After the change: 3/3 idle and 4/4 under load green, make check green. npm run lint:md fails on pre-existing files (AGENTS.md, other docs), none of the files changed here.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Root cause of the intermittent Vitest timeouts: Vitest 3.2.6 checks the timeout of a synchronous test with Date.now() (wall clock), and the WSL2 wall clock jumped by ±26 s every 5-15 s because systemd-timesyncd and Hyper-V hv_utils fought over it. Fix: systemd-timesyncd disabled in WSL (system-level, by Benj); global testTimeout: 20000 removed from vitest.config.mjs; explicit 30 s per-test timeouts on the genuinely slow simulation tests (flocking trees and roost 3D, avoidance among obstacles, shape sheet vs ball), which otherwise fail deterministically under CPU load. Verified: 3 idle + 4 loaded full runs green (384/384), make check green. Note moved to docs/termines/audits/vitest-timeouts-notes.md. Follow-up: TASK-17 (dedicated slow Vitest project). Risk: reinstalling the WSL distribution re-enables timesyncd.
<!-- SECTION:FINAL_SUMMARY:END -->
