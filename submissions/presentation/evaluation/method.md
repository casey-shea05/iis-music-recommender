# Evaluation Method

<aside>
🌷

**Purpose:** the evaluation question, the method, the conditions, the fixed scenarios and what counts as a result, all written before any run. The results and their interpretation go in `findings.md` beside this file, and every number there cites a file in the repo-root `evaluation/` folder.

**Regenerate with** `npm run evaluate` (the tool is `scripts/evaluate.ts`). It writes a new folder `evaluation/<date>-<commit>/` and prints its path.

</aside>

## Question

> **When a listener rejects a track with a reason, does Up next move the way the reason asks, and when stacked reasons go too far, does removing a dislike bring fitting tracks back?**

Shorter, for narration: *does a reason steer what comes next as claimed, and can the listener undo it when it overshoots?*

The question tests two of the success criteria in the design brief (`docs/PRD.md`): steering works (scenario S1, a single reason) and over-steering can be recovered (scenario S3, stacked reasons). It covers both the path where steering succeeds and the path where it fails, because a test whose only outcome is success "describes the demo, not the system" (Week 5, Lecture 15).

### Why this question rather than perceived control

The project began with the question "does giving a reason give listeners more perceived control than disliking with no reason?". That question is kept as a **planned evaluation** (below) and was not carried out, for three reasons:

1. **Steering must be shown to work before perceived control can be measured.** Perceived control assumes the control does what it says. If a reason did not change Up next, a perceived-control study would be measuring a broken system, so the question carried out here is a precondition of the original one.
2. **Perceived control is a perception, so it needs people other than the builder.** The developer cannot judge their own system without bias, which is the difference between reflection and verification from outside (Week 5, Lecture 14).
3. **Each participant would need Spotify Premium for audio** (without it the app runs a fake player that plays nothing), plus a within-subjects session per person. That does not fit before the deadline of 11 December.

## Method: a scripted scenario test over fixed cases

A script drives the app's own recommender logic through scenarios written down in advance, and reads the results from the queue state the code produced, not from what the interface reports (Week 4, Lecture 12). It follows the testing loop of Week 3, Lecture 9: criteria first, fixed cases, one thing changed at a time, and every run logged with its version and settings. It also borrows the controlled comparison from Lab 7: the same starting state, with one setting changed per run.

A script was chosen over an in-browser walkthrough because steering is a property of the queue, not of what is heard: whether a swapped-in track is faster than a threshold does not depend on listening to it, and the fake player plays no audio anyway. What a walkthrough would add is whether the chosen reason matches what the listener felt, which is perceived control and belongs to the planned evaluation. Fixing the scenarios before any run, and testing reasons in both directions relative to the taste profile, keeps the script from being tuned to its own output.

**The script runs the app's own dislike sequence.** Removing the track, topping up the queue and swapping conflicting tracks is one plain function in the recommender, called both by the app and by the script, so the script tests the real behaviour rather than a copy of it. One scenario is also recorded in the browser as an illustration and cross-checked against the script's row for it; the recording also shows that a chip reason takes two taps (a chip, then Submit), which is an observation rather than a measurement.

### Terms

These are evaluation terms, defined here rather than in the project glossary. The app's own terms (Up next, Dislike, Effect, Closest fit and others) are defined in `GLOSSARY.md`.

- **Threshold:** a reason asks for a feature to move one way from the disliked track's own value. "Too slow" on a 95 BPM track asks for tracks faster than 95 BPM.
- **Fits:** a track sits on the side of the threshold the reason asked for. This is judged by the catalogue's feature values, not by a listener.
- **Baseline:** a dislike with no reason, given on the same track from the same starting state. The track leaves and the queue advances exactly as in the reason run, so any difference between the two comes from the reason alone. In the baseline, "fits" applies the same threshold to a run in which the reason was not given.
- **Outcome of a conflicting track:** each Up next track that goes against the reason just before the swap ends in one of three ways:
  - **fitting swap:** replaced by a track that fits;
  - **compromise swap:** replaced by a track that still conflicts;
  - **kept:** not replaced, because no candidate scored higher.

  A compromise swap and a kept track both leave a Closest fit in Up next.
- **Closest fits:** the number of unheard Up next tracks (out of 5) that go against at least one current effect.
- **Leftover tracks:** after a dislike is removed, the Up next tracks that a swap brought in while the removed reason was in effect and that are still there.

## Conditions

- **Catalogue:** the committed `data/catalogue.json` (generated 25 November 2026): 341 tracks, of which 301 can be recommended (the user's own top tracks are never recommended). Feature values are ReccoBeats estimates.
- **Taste profile:** the average features of the user's top tracks. Among the 301 recommendable tracks it sits at about the 58th percentile for tempo, 31st for intensity, 41st for mood and 73rd for acoustic, so it leans mellow and acoustic.
- **Code and settings:** the commit and the scoring settings (`SCORE`, Up next size 5) at the time of the run, recorded in each run file.
- **Player:** none. The script drives the queue directly; audio is irrelevant to the measures.
- **Starting state:** every scenario starts from a fresh session (Start new queue). Scoring has no randomness, so a fresh session always begins with the same tracks.

## Scenarios

Every scenario below was fixed before any run. S1 and S3 answer the question. S3-spaced and Override are supplementary checks: their results are kept in `evaluation/` and `findings.md`, and the presentation mentions them without discussing their outcomes.

### S1: a single reason (80 reason runs and 10 baselines)

For each of the first 10 tracks of a fresh session: play forward to that track with no dislikes, then dislike it with **one** of the 8 feature chips (Too slow, Too fast, Too mellow, Too intense, Too gloomy, Too upbeat, Too acoustic, Too electronic). That gives 10 × 8 = 80 reason runs. Each track also has one baseline run, which is compared against all 8 chips' thresholds. Each run records:

- the outcome of every Up next track that conflicted just before the swap (fitting swap, compromise swap or kept);
- the mean of the reason's feature across Up next, reason run minus baseline, signed so that a positive value means "moved the way the reason asked";
- **persistence:** of the 10 tracks that play after the dislike, how many fit the threshold, reason run against baseline. The first of these was already Now playing when the swap ran, so it is never swapped in either run;
- the disliked track's percentile on the feature, so that a run with little to swap can be explained (Too slow on a track that is already among the slowest leaves few tracks that conflict).

### S3: stacked reasons and recovery (2 stacks)

Three dislikes in one session, each on the track Now playing at that moment, with the three reasons on three different features (intensity, then acoustic, then tempo) so that all of them stay in effect together.

A reason asks for one side of the disliked track's own value, so whether it pushes away from the taste profile or towards it depends on the disliked track, not on the chip. For example, if a track is more mellow than the profile, Too mellow on it ("more intense than this track") pushes towards the profile, and Too intense ("even more mellow than this track") pushes away from it. Each stack therefore fixes the direction, and the script picks the chip for each feature from the track being disliked.

| Stack | On each feature, the chip that | Prediction |
| --- | --- | --- |
| **Away** | pushes away from the profile | Closest fits appear and rise with each reason. Every track that fits is further from the profile than the disliked track, so the recommender ranks it lower, and a track close to the profile that only slightly breaks a reason can still rank above it |
| **Toward** | pushes towards the profile | Few or no Closest fits, because the tracks closest to the profile, which the recommender ranks highest, already fit |

In the consecutive version the dislikes fall on tracks 1, 2 and 3 (each dislike starts the next track). Closest fits are recorded after the first, second and third reason, which shows when over-steering begins (Lab 7: change one setting at a time). Then, in three separate runs from the state after the third reason, dislike 1, 2 or 3 is removed, as the Dislikes panel does, and the following are recorded:

- Closest fits before and after the removal. Removing a reason leaves fewer effects to conflict with, so this count **cannot rise by construction**; it is reported, not judged;
- **replaced:** how many remaining Closest fits the removal swaps for a track that fits all the remaining reasons;
- **leftover tracks:** reported, not judged.

The run file records the chip given at each step and its threshold's percentile, so how far each reason reaches can be checked.

> **Amendment (8 December 2026, after a first run).** The first version of this scenario fixed the chips for each stack (Away: Too mellow, Too acoustic, Too slow; Toward: Too intense, Too electronic, Too fast) and assumed that a chip always pushes the same way relative to the profile. That does not match how the system works, because a reason is measured from the disliked track. Tracks 1 and 2 of a fresh session are more mellow and more acoustic than the profile, so in that version Too mellow and Too acoustic pushed towards the profile, and the "Away" stack mostly pushed towards it. The stacks were redefined as above and the evaluation was rerun; the first run was discarded. The pass marks did not change.

### S3-spaced: the same stacks, spread out (supplementary)

The same two stacks with one change: dislikes fall on tracks 1, 4 and 7, with two plain plays between them, and each chip is chosen from the track disliked there. Spacing is the only difference from S3, so any difference in the results comes from Up next moving on between reasons. This is a fixed stand-in for a natural session. Measures and prediction as in S3, with counts expected to differ somewhat.

### Override: two reasons on the same feature (supplementary, 8 runs)

Dislike track 1 with one side of a chip pair and the next track with the other side (for example Too slow, then Too fast), for all 4 features in both orders. The app keeps only the latest reason on a feature, so after the second dislike everything is measured against the latest reason alone. A unit test already checks this rule; this scenario checks it in the real queue.

## What counts as a result

The pass marks were written before any run. A result that misses its pass mark, or a count that does not change, is still a result to report and discuss (Lab 7).

| Check | Scenario | Pass mark |
| --- | --- | --- |
| **Steering** | S1 | Summed over the 80 runs, more than half of swapped-in tracks fit: fitting swaps / (fitting + compromise swaps) > 0.5 |
| **Persistence** | S1 | Summed over the 80 runs, more of the next 10 tracks fit after the reason than after the baseline |
| **Recovery** | S3 | In at least one stack, a removal replaces at least one remaining Closest fit with a track that fits |
| **Recovery when spaced** | S3-spaced | As for S3 |
| **Override** | Override | Summed over the 8 runs, more than half of swapped-in tracks fit the latest reason, and in every run the effects hold a single effect on that feature, in the latest reason's direction |
| **Determinism** | all | Two passes give identical output |

Reported without a pass mark: the three outcomes per chip, the shift in each feature's mean, Closest fits after each reason, Closest fits before and after each removal, and leftover tracks.

### Leftover tracks: found while writing this method

Tracing the code to define the recovery measures showed that removing a dislike only partly updates Up next. Giving a reason swaps out every conflicting Up next track at once. Removing one re-checks only the tracks that still conflict with the remaining reasons, so tracks the removed reason brought in stay in Up next (the tracks they replaced are not lost: they return to the pool and come back as the queue tops up). The design brief did not consider this case. The system is evaluated as built, and leftover tracks are measured so that the finding rests on evidence; the improvement (removing a reason should update Up next as visibly as giving one) is a next step, not a change made before the evaluation.

## Output

Each run writes `evaluation/<date>-<commit>/`, committed and never edited by hand:

- **`run.json`:** the date, commit, catalogue generation date and track count, the scoring settings and Up next size, the scenario list, every run's Up next (track ids, titles, feature values and outcomes), and the determinism check.
- **`summary.md`**, generated, in this order:
  1. **Verdicts:** one line per pass mark, saying PASS or FAIL with the numbers behind it.
  2. **S1 table:** one row per chip plus a totals row, with fitting swaps, compromise swaps, kept, the shift in the feature's mean against the baseline, and fits in the next 10 tracks (reason against baseline). Results for each starting track stay in `run.json`.
  3. **S3 table:** four rows (away and toward, consecutive and spaced), with the reasons given, Closest fits after 1, 2 and 3 reasons, then for each removal Closest fits after it, tracks replaced and leftover tracks.
  4. **Override table:** eight rows, with swapped-in tracks that fit the latest reason and the effects on that feature.

Charts are not part of the evaluation output. Any charts for the presentation are made later from `run.json` and kept in `submissions/presentation/`.

## Outside the evaluation

- **Self-audit against Amershi et al. (2019):** guidelines G1 (make clear what the system can do), G2 (make clear how well it can do it), G9 (support efficient correction) and G11 (make clear why the system did what it did), rated on the paper's scale from "clearly violated" to "clearly applied", each with a screenshot. It is labelled as a self-audit by the builder, kept in `findings.md` under strengths and limitations, and not counted as evaluation evidence: the paper used two or three evaluators per product, and a checklist prompts a review rather than proving that a system works (Week 11 finalisation guidance).
- **Low effort (two taps):** observed in the browser recording, not measured.

## Not tested

- **Typed reasons:** free text is saved but does not steer yet, so there is nothing to test.
- **Not a fan of this artist:** a hard filter, already covered by unit tests.
- **Whether a listener agrees that a track fits:** "fits" means fits by the catalogue's feature values. Without independent labels these are counts, not accuracy (Lab 7).
- **Other listeners, catalogues or profiles:** results hold for one taste profile, one catalogue snapshot and ReccoBeats' estimates. Rerunning `npm run catalogue` would change them.
- **Natural sessions:** dislikes in S3 and S3-spaced follow fixed patterns; free-form sessions with plays, replays and dislikes mixed are not covered.
- **Perceived control:** see the planned evaluation.

## Planned evaluation: perceived control

> Does giving a reason make listeners feel more in control of what comes next than disliking with no reason?

- **Design:** within-subjects, following Tsai & Brusilovsky (2021): each participant uses both conditions, chips with reasons and dislike with no reason, in counterbalanced order. The no-reason condition is the same baseline as in the carried-out evaluation, so the planned study extends it from queue behaviour to perception.
- **Task:** listen to a session and steer it towards an activity, adapted from the playlist task of Millecamp et al. (2020). Participants need Spotify Premium so that they hear the tracks.
- **Measures:** a perceived-control questionnaire after each condition, plus interaction logs (dislikes, reasons, removals), since perceptions may differ from behaviour (Jin et al., 2020). Tsai & Brusilovsky's own perceived-control construct failed validity, so the items would need checking before use.
- **Expected result:** higher perceived control with reasons, provided the carried-out evaluation shows that steering works; if it does not, the study would measure a broken control.
- **Why it matters:** it answers the project's original question, which the developer alone cannot.
