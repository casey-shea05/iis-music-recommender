# Evaluation Findings

**Purpose:** the results of the evaluation in `method.md` and what they mean for the question. Every number cites the run in `evaluation/2026-12-08-ea08cf9/`: `summary.md` for the generated tables, and `run.json` (with the path to the entry) for anything counted from the individual runs.

**Run:** `npm run evaluate` on commit `ea08cf9`, 8 December 2026, with no uncommitted changes (`run.json`, `commit` and `uncommittedChanges`). This is the second run: the first exposed a mistake in how the S3 stacks were defined, which was fixed before this run (see the amendment in `method.md` and "Correcting S3" below).

## Question

> **When a listener rejects a track with a reason, does Up next move the way the reason asks, and when stacked reasons go too far, does removing a dislike bring fitting tracks back?**

## Verdicts

All six checks passed.

| Check | Scenario | Result | Evidence |
| --- | --- | --- | --- |
| **Steering** | S1 | **PASS** | 158 of 160 swapped-in tracks fit the reason (0.99, against a pass mark of more than 0.5) |
| **Persistence** | S1 | **PASS** | 756 of the 800 tracks played after a reason fit it, against 400 of 800 after a dislike with no reason |
| **Recovery** | S3 | **PASS** | In the Away stack, removing the second or the third dislike replaced the one Closest fit with a track that fits |
| **Recovery when spaced** | S3-spaced | **PASS** | In the Away stack, removing the first or the third dislike replaced the one Closest fit with a track that fits |
| **Override** | Override | **PASS** | 25 of 25 swapped-in tracks fit the latest reason, and all 8 runs held a single effect on the feature, in the latest reason's direction |
| **Determinism** | all | **PASS** | Two passes gave identical output |

*Source: `summary.md`, Verdicts.*

In short, a single reason steers Up next strongly, and the effect lasts for the following ten tracks. Stacked reasons went too far only when every reason pushed away from the listener's usual taste, and even then only after the third reason. When they did, removing a dislike brought a fitting track back. Removing a dislike does not, however, undo the swaps that the removed reason caused. These "leftover tracks" are the main limitation the evaluation found.

## Conditions of this run

- **Catalogue:** generated 25 November 2026, 341 tracks, of which 301 can be recommended (`summary.md`, header).
- **Scoring settings:** the `SCORE` values and an Up next size of 5 are recorded in `summary.md` (header) and `run.json` (`settings`).
- **Taste profile:** among the recommendable tracks it sits at the 58th percentile for tempo, 31st for intensity, 41st for mood and 73rd for acoustic (`summary.md`, header), so it leans mellow and acoustic.
- **Player:** none. The script drives the queue directly through the same dislike function the app calls.

## How a reason pushes: towards or away from the taste profile

One idea explains most of the results below. A reason is measured from the track that was disliked, not from the taste profile: "Too slow" on a 120 BPM track asks for tracks faster than 120 BPM. Whether a reason pushes the queue towards the listener's usual taste or away from it therefore depends on that track. For example, the first track of a fresh session is more mellow than the taste profile. "Too mellow" on it asks for tracks more intense than that track, which tracks close to the profile already are, so it pushes **towards** the profile. "Too intense" on the same track asks for tracks even more mellow, so it pushes **away** from it.

This matters because the recommender ranks every track by how close it is to the taste profile, and a reason only lowers a conflicting track's rank rather than excluding it (the soft critiquing chosen in the design brief). When a reason pushes towards the profile, the tracks the recommender already ranks highest obey it, so little needs to change. When it pushes away, every track that obeys it is further from the profile, so it ranks lower, and a track close to the profile that only slightly breaks the reason can still outrank it. That track then stays in Up next as a Closest fit. Ranking lower here describes the recommender's ordering, not the quality of the music.

## S1: a single reason

### Steering

Across 80 runs (10 starting tracks × 8 chips), a reason swapped out 160 tracks that conflicted with it. 158 of them were replaced by a track that fits, two were replaced by a track that still conflicts (a compromise swap), and no conflicting track was kept (`summary.md`, S1 table, Total row). For every chip, the mean of the reason's feature across Up next moved the way the reason asked compared with the baseline, from +6.1 BPM for Too slow to +0.195 on the acoustic scale for Too electronic (`summary.md`, S1 table). No single run moved the wrong way (`run.json`, `results.s1.runs`, every `shift` is zero or positive).

Both compromise swaps came from the same run: Too upbeat on track 6, a track at the 3rd percentile for mood (`run.json`, `results.s1.runs`, track 6, Too upbeat). That reason asks for tracks gloomier than all but about 3% of the catalogue, far from the profile, so few candidates fit and those that do rank low. This is the designed behaviour, and it is why the design brief introduced the term Closest fit.

Splitting the 80 runs by direction, counted after the run from each reason's threshold and the profile, supports the explanation above. The 40 reasons that pushed away from the profile swapped out 115 tracks and produced both compromise swaps, while the 40 that pushed towards it swapped out 45 and produced none (`run.json`, `results.s1.runs`, `threshold` and `outcomes`, compared with the profile in `data/catalogue.json`).

### Persistence

Of the 10 tracks that played after each dislike, 756 of 800 fit the reason, against 400 of 800 after a dislike with no reason on the same track (`summary.md`, Verdicts and S1 table). The first of these ten was already Now playing when the swap ran, so neither run could change it. The reason run therefore had little room left: 40 runs reached 10 of 10, 39 reached 9 of 10, and the Too upbeat run on track 6 reached 5 of 10 (`run.json`, `results.s1.runs`, `nextTenFit.reason`). The reason run fit more tracks than the baseline in 75 of the 80 runs and tied in the other five, where both runs fit all ten (`run.json`, `results.s1.runs`, `nextTenFit`). It never fit fewer.

The baseline's 400 of 800 is close to an even split. This is expected, because the threshold is the disliked track's own value, and the tracks that follow fall on either side of it in roughly equal numbers.

### Runs with little to swap

In 12 of the 80 runs, nothing in Up next conflicted with the reason, so nothing was swapped (`run.json`, `results.s1.runs`, runs with no `outcomes`). Each one is explained by where the disliked track sits on the feature. For example, Too mellow on track 1 asks for tracks more intense than a track at the 20th percentile, which almost everything already is, and Too acoustic on track 2 asks for tracks less acoustic than a track at the 83rd percentile (`run.json`, `results.s1.runs`, `threshold.percentile`). The same chip can therefore ask for almost nothing or for the most extreme fifth of the catalogue, depending on the track it is given on.

### Browser cross-check

The run "Too slow on track 1 of a fresh session" was repeated in the app in Google Chrome. Up next before the dislike, the track that became Now playing (My Universe – Acoustic Version) and Up next after it (Dick, Good Days, Into It, Swim, You Right) all matched the script's row (`run.json`, `results.s1.runs`, track 1, Too slow), and the toast read "Noted: faster tempo." A dislike with no reason on the same track also matched the script's baseline (`run.json`, `results.s1.baselines`, track 1). Giving a chip reason took two taps: tapping a chip turns the panel's button from "Dislike without a reason" into "Submit", and tapping Submit records the dislike. This meets the brief's criterion of at most two taps, but it is an observation of one walkthrough by the builder, not a measurement. The check was made against the first run; S1 did not change between the runs, and the new run's row is identical.

## S3: stacked reasons and recovery

S3 checks the design brief's promise that if stacked reasons go too far, removing one brings fitting tracks back. Each stack gives three reasons, on intensity, acoustic and tempo, choosing each chip from the disliked track so that every reason pushes away from the taste profile (Away) or towards it (Toward).

### Going too far needed three reasons, all pushing away

| Stack | Dislikes on | Reasons given | Closest fits after 1, 2 and 3 reasons |
| --- | --- | --- | --- |
| Away | tracks 1, 2, 3 | Too intense, Too electronic, Too fast | 0, 0, 1 |
| Toward | tracks 1, 2, 3 | Too mellow, Too acoustic, Too fast | 0, 0, 0 |
| Away | tracks 1, 4, 7 | Too intense, Too electronic, Too slow | 0, 0, 1 |
| Toward | tracks 1, 4, 7 | Too mellow, Too electronic, Too slow | 0, 0, 0 |

*Source: `summary.md`, S3 table.*

As the method predicted, Closest fits appeared in the Away stacks and not in the Toward stacks. The prediction that they would "rise with each reason" held only weakly: no Closest fit appeared after one or two reasons, and one appeared after the third in each Away stack. In the Toward stacks, each reason swapped at most one track and most swapped none, because Up next already obeyed them (`run.json`, `results.s3`, toward, `steps[].outcomes`). The brief's scenario, where stacked reasons fill Up next with compromises, did not occur on this catalogue with three reasons: at most one of the five Up next tracks became a Closest fit.

The two Closest fits differ in how far they miss. In the consecutive Away stack, "Best Thing" has an intensity of 0.469 against a threshold of 0.465, a near miss. In the spaced Away stack, "Defying Gravity" has an acoustic value of 0.527 against a threshold of 0.587 (`run.json`, `results.s3`, away, consecutive and spaced, `steps[2].upNextAfter`, against each step's `threshold`).

### Recovery

Each Closest fit was replaced by a track that fits every remaining reason when one of the *other* two dislikes was removed. In the consecutive Away stack, removing Too electronic or Too fast replaced "Best Thing", which conflicted with Too intense, with "Streets" or "7 rings". In the spaced Away stack, removing Too intense or Too slow replaced "Defying Gravity", which conflicted with Too electronic, with "In Ha Mood" or "7 rings" (`summary.md`, S3 table; `run.json`, `results.s3`, away, `removals`). With one reason fewer, more candidates fit, so the conflicting track could be swapped. Removing the reason the track itself conflicted with also cleared the Closest fit, but only because that reason was gone, so the method does not count it as a replacement.

Both Recovery checks therefore pass. The evidence rests on two Closest fits, one in each Away stack, so it shows that the mechanism works rather than how well it works.

### Leftover tracks

Removing a dislike left tracks in Up next that a swap had brought in while the removed reason was in effect: 4, 2 and 2 in the consecutive Away stack, 3, 4 and 3 in the spaced Away stack, 1 after each removal in the consecutive Toward stack, and none in the spaced Toward stack (`summary.md`, S3 table). The clearest case is the spaced Away stack. After Too slow is removed, three of the faster tracks it brought in ("drivers license", "WYD Now?" and "Reckless", at 143 to 181 BPM) remain in Up next (`run.json`, `results.s3`, away, spaced, `removals[2].leftover`). Up next still reflects a reason that the listener has withdrawn.

This happens because giving a reason swaps every conflicting track, but removing one re-checks only tracks that still conflict with the reasons left. Week 7, Lecture 18 asks for adaptation to be both reversible and stable. Removing a dislike is reversible in what it records, since the reason is gone and the effects summary updates, but not in what the listener hears next. Amershi et al.'s (2019) guideline G9, "Support efficient correction", asks that it be easy to "recover when the AI system is wrong". Here the correction is easy to make, but its effect is incomplete, and the removal toast ("[track] can come up again") gives no sign that Up next still carries the removed reason's tracks.

**Next step:** removing a reason should update Up next as visibly as giving one. For example, it could re-score the tracks that the removed reason brought in and say in the toast what changed. This was not fixed before the evaluation, so that the system was evaluated as built.

### Correcting S3

The first run of the evaluation used a version of S3 that fixed the chips for each stack: Too mellow, Too acoustic and Too slow for Away, and their opposites for Toward. That version assumed a chip always pushes the same way relative to the taste profile, which does not match how the system works, since a reason is measured from the disliked track. The first two tracks of a fresh session are more mellow and more acoustic than the profile, so the "Away" stack mostly pushed towards it. The first run's S3 results therefore did not test what the method intended. The stacks were redefined so that each one fixes only the direction, away from or towards the taste profile. At each dislike, the script checks whether the track is above or below the profile on that feature and gives whichever chip pushes the stack's way, so the label holds for any track, with or without earlier reasons in effect. The method records the change in a dated amendment, the pass marks stayed the same, and the evaluation was rerun. The first run was not kept.

## Override (supplementary)

All 25 tracks swapped in by the second reason fit it, and in all 8 runs the effects held exactly one effect on the feature, in the latest reason's direction (`summary.md`, Override table). Two runs swapped only one track each (Too fast then Too slow, and Too electronic then Too acoustic), because after the first reason little in Up next conflicted with the second. The rule that the latest reason on a feature wins, already covered by a unit test, therefore also holds in the real queue.

## Determinism

Two passes of every scenario gave identical output (`summary.md`, Verdicts; `run.json`, `determinism`). Scoring has no randomness, so the results above can be reproduced from commit `ea08cf9` and the committed catalogue.

## What was implemented, simulated and not tested

- **Implemented and tested:** steering with the eight feature chips, the dislike sequence (removing the track, topping up Up next and swapping conflicting tracks), removing a dislike, and the rule that the latest reason on a feature wins. The script calls the same dislike function as the app, and the browser cross-check confirmed one run end to end.
- **Simulated:** the listener, whose taps the script stands in for. Also the player, since the queue is driven directly and no audio plays. And the sessions themselves: dislikes follow fixed patterns (consecutive and spaced), not natural listening. "Fits" is judged by ReccoBeats' feature estimates, so the counts are counts, not accuracy (Lab 7).
- **Not tested:** typed reasons, which are saved but do not steer yet. Also not tested: Not a fan of this artist, which is a hard filter covered by unit tests; whether a listener agrees that a track fits; other listeners, catalogues or taste profiles; other starting points than a fresh session; natural sessions; and perceived control, which is the planned evaluation in `method.md`.

## Strengths and limitations: a self-audit against Amershi et al. (2019)

This audit was carried out **by the builder** and is **not evaluation evidence**. Amershi et al. assigned two or three evaluators to each product, and the Week 11 finalisation guidance notes that a checklist prompts a review rather than proving that a system works. Ratings use the paper's 5-point scale, which runs from 1 ("clearly violated") to 5 ("clearly applied"). Screenshots for each rating are chosen with the presentation content.

| Guideline | Rating | Why |
| --- | --- | --- |
| **G1** Make clear what the system can do | 4 | The reason panel shows the eight things a chip reason can say, plus Not a fan of this artist, so the listener can recognise rather than recall them. The toast then confirms how a chip was understood. The free-text box, however, suggests an understanding that the system does not yet have. The listener learns that typed reasons do not steer only after submitting one, when the toast says so |
| **G2** Make clear how well the system can do what it can do | 2 | Nothing tells the listener how well a reason is likely to work. A compromise swap looks the same in Up next as a fitting one, because tagging Closest fits was deferred. The toast does not show the threshold either, so the listener cannot tell whether a reason asks for a little or a lot, or whether it pushes towards or away from their usual taste (see How a reason pushes) |
| **G9** Support efficient correction | 3 | Each dislike has its own Remove button in the Dislikes panel, and Start new queue resets every effect. Reasons cannot be removed one at a time, though, and removing a dislike leaves the tracks its reason brought in (see Leftover tracks), so the correction is easy to make but incomplete |
| **G11** Make clear why the system did what it did | 4 | Every track shows an explanation ("Because you listen to [artist]. Closest to your taste in [feature] and [feature]"), the toast names the effect of each reason, and the Dislikes panel summarises what is steering the session. A swapped-in track, however, does not say which reason brought it in, so the reason for a change appears in the toast and the panel rather than on the track itself |

The strengths lie in making reasons easy to give and their effect easy to see (G1, G11). The weaknesses lie in showing how far a reason reaches (G2) and in undoing it fully (G9). The evaluation's evidence points the same way: steering works, but how far a reason reaches is hidden from the listener, and removing one leaves its tracks behind.

## What worked, where difficulties arose and what to improve

- **What worked:** a single reason steers Up next almost every time (158 of 160 swaps fit), the effect lasts across the following ten tracks (756 against 400 of 800), the latest reason on a feature reliably wins, and removing a dislike recovered both Closest fits that stacked reasons produced (`summary.md`, Verdicts). The script and the browser agree on the run that was checked.
- **Difficulty: the first version of S3 did not match how the system works.** It labelled stacks by their chips, although a reason is measured from the disliked track, and the mistake was only noticed when the first run's results contradicted the prediction. The scenario was corrected and rerun with unchanged pass marks. **Lesson:** check each scenario against how the system computes its result before running it; because a fresh session always starts with the same tracks, this could have been done on paper.
- **Difficulty: a reason's reach is hidden from the listener.** The same chip can ask for almost nothing or for the most extreme fifth of the catalogue, and can push towards or away from the listener's usual taste, depending on the disliked track. The toast reports only the direction ("Noted: faster tempo."). **Next step:** show how much a reason asks for, for example "faster than this track (120 BPM)".
- **Limitation: over-steering was hard to reach.** Three reasons, all pushing away from the profile, produced only one Closest fit per stack, so the recovery evidence rests on two cases. **Next step:** test longer stacks and other starting points than a fresh session.
- **Limitation: leftover tracks.** Removing a reason does not undo its swaps (see above). **Next step:** removing a reason should update Up next as visibly as giving one.
- **Limitation: the scope of the evidence.** The results hold for one taste profile, one catalogue snapshot and ReccoBeats' feature estimates, judged by the builder's script rather than by listeners. This is verification against fixed criteria rather than an outside judgement of whether the system helps (Week 5, Lecture 14). **Next step:** the planned within-subjects study of perceived control in `method.md`, which this evaluation is a precondition for: steering has now been shown to work, so the study would not be measuring a broken control.

## References

- Amershi, S., Weld, D., Vorvoreanu, M., Fourney, A., Nushi, B., Collisson, P., Suh, J., Iqbal, S., Bennett, P. N., Inkpen, K., Teevan, J., Kikin-Gil, R. and Horvitz, E. (2019) 'Guidelines for Human-AI Interaction', *Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems*. doi:10.1145/3290605.3300233.
