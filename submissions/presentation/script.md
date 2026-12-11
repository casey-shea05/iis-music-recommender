# Presentation Script

**Purpose:** the spoken script for the Assignment 3 video, one section per slide, with what each slide shows. The voiceover is recorded separately and laid over the slides and screen recordings in the edit.

**Audience:** someone who has read neither the literature review nor the report and wants the whole project in three minutes. Each section gives the context needed to follow the next one: section 3 explains how a reason works, which the evaluation results in sections 5 and 6 then rely on.

**Timing:** the limit is 3:00, including the title and references. This draft is written for completeness first; word counts are at the end, and cuts are decided after a timed read. Every evaluation number traces to `evaluation/findings.md`, which cites the run in `evaluation/2026-12-08-ea08cf9/`.

**Spoken style:** the narration uses contractions ("I'm", "don't") because it is spoken. The slide text follows the written style of the report.

---

## 1. Title

**Slide:** title, name, module (Intelligent Interactive Systems), "Assignment 3: Final Project Presentation".

> Hi, I'm Casey, and today I'll briefly go through my intelligent interactive system: a music recommender that lets listeners say why they disliked a track.

## 2. The problem and the literature

**Slide:** the problem in one line, "A dislike tells the system that a track was wrong, but not why", then three findings, each with its citation:

1. Listeners rarely see why a track was recommended, and a skip does not necessarily mean a dislike (Gratzer, 2026; Anderson et al., 2019, as cited in Gratzer, 2026).
2. Control and explanation work best together (Tsai & Brusilovsky, 2021; Millecamp et al., 2020).
3. Studies let listeners remove or dislike tracks, but none captured why (Jin et al., 2020; Millecamp et al., 2020).

The gap underneath: "Does answering a track's explanation with your own reason affect perceived control?"

> Apps like Spotify recommend tracks to help people discover music, but when a listener dislikes one, the system only learns that it got it wrong, not why, so it has to guess. My literature review found that control and explanation work best together, yet no study captured why a listener rejected a track, or whether saying why affects their perceived control.

## 3. What I built and how it works

**Slide:** one line saying what the system is, "A discovery player that ranks tracks by closeness to your taste profile and lets you say why a track is wrong", beside the taste profile screenshot. Underneath, the status of each part:

- **Implemented:** taste profile and scoring, explanations, reason chips, swapping conflicting tracks, the Dislikes panel and removing a dislike.
- **Simulated:** playback (no audio without Spotify Premium).
- **Unfinished or planned:** typed reasons are saved but do not steer (interpreting them with a language model is planned); labels on swapped-in tracks that still conflict.

**Then the screen recording:** `media/clips/demo.mov` (26 s, one take): seven tracks already heard, a Too mellow dislike that swaps two tracks and keeps three, then the Dislikes panel and removing the dislike. Click times are in `media/clips/demo-cues.txt`, and `media/stills/` holds a frame from each step. Citation on screen during shot 1: "lowers the score, does not remove" (Chen & Pu, 2012).

> So I built a discovery player. It ranks about 300 tracks by how close they are to a taste profile made from your top Spotify tracks. Playback is simulated, and typed reasons don't steer yet.
>
> Here I've already listened to a few tracks, and each one explains why it was picked. This one feels too mellow, so I tap Too mellow and submit. A reason is measured from the disliked track, so less intense tracks lose points rather than being removed. Up next then swaps in more intense tracks, and keeps the ones that already fit. Any dislike can then be removed in the Dislikes panel.

## 4. Evaluation: question and method

**Slide:** the two-part question at the top. Below it, two boxes:

- **Single reasons (80 runs):** each of the first 10 tracks of a fresh session, disliked with each of the 8 chips. Baseline: the same track disliked with no reason. Measured: how many swapped-in tracks fit, and how many of the next 10 tracks played fit.
- **Stacked reasons (4 stacks):** three reasons in a row, on intensity, acoustic sound and tempo, all pushing towards or all pushing away from the taste profile, on consecutive or spaced tracks. Measured: conflicting tracks left in Up next after each reason, and whether removing a dislike replaces them.

Underneath: "Checked by a script, not listeners: the script calls the app's own dislike function, 'fits' is judged by each track's audio features, and each of the six checks had a pass mark fixed before the run. Perceived control needs listeners: planned study (slide 9)."

> My evaluation asked whether Up next moves the way a reason asks, and whether removing a dislike recovers it when reasons push too far. Steering doesn't depend on who's listening, so a script drove the app's own dislike function. It gave each of the first ten tracks each of the eight reasons, compared with a dislike with no reason, then stacked three reasons and removed each dislike in turn.

## 5. Results: single reasons

**Slide:** the verdict strip (six checks, all passed); the bar chart of the next ten tracks that fit, per chip, after a reason against after a dislike with no reason. Two callouts: "158 of 160 swapped-in tracks fit" and "756 of 800 against 400 of 800".

> All six checks passed. Of 160 tracks swapped in, 158 fit the reason. And over the next ten tracks played, 756 of 800 fit, against about half after a dislike with no reason, so the effect lasted.

## 6. Results: stacking and recovery

**Slide:** the towards/away diagram, using the first track as the example; the stacks table (conflicting tracks left after 1, 2 and 3 reasons, Away against Toward); "Recovery: passed, 2 of 2".

> Stacking showed that, because a reason is measured from the disliked track, it can push towards your usual taste or away from it. Only stacks pushing away went too far, since fitting tracks then score lower, and even then just one of five upcoming tracks still broke a reason. Removing another dislike replaced it both times, though that's only two cases.

## 7. What I learned

**Slide:** two lessons side by side. Development: "Explanations expose bad data" (the first catalogue source suggested genres the listener never plays). Evaluation: "Check each test against how the system computes its result", with the first and corrected stack definitions.

> Development taught me that explanations expose bad data: my first catalogue source suggested genres I never listen to, so every explanation looked wrong. Evaluation taught me to check each test against how the system computes: my first stacks assumed a chip always pushes the same way, but a reason is measured from the disliked track, so I redefined them by direction and reran.

## 8. Limitations from the evaluation

**Slide:** the end frame of the demo (the dislike removed, Pink Pony Club and make you mine still in Up next) beside two rows, each a limitation and its next step:

1. **Leftover tracks:** removing a dislike leaves the tracks its reason brought in (Amershi et al., 2019, G9: support efficient correction) → re-score those tracks when a reason is removed, and say in the message what changed.
2. **Hidden reach:** the same chip can ask for almost nothing (12 of 80 runs swapped nothing) or for the most extreme fifth of the catalogue (Amershi et al., 2019, G2) → the message shows the line, such as "faster than this track (120 BPM)".

> The main limitation is leftover tracks. Here, after removing Too mellow, Pink Pony Club and make you mine are still coming up, because removal only re-checks the reasons that remain. So correction is easy but incomplete, and next, removing a reason should re-score the tracks it brought in.

## 9. Limitations of the system

**Slide:** four rows, each a limitation and its next step:

1. **Catalogue:** a one-off sample of about 300 tracks, where a streaming service has millions → draw candidates from a full, live catalogue.
2. **Starting point:** every session starts from the same taste profile, which the listener cannot see or edit, and reasons last only for the session → show the profile and let the listener adjust it, and start discovery sessions from a mood.
3. **Scoring:** a fixed formula, distance from one average taste with hand-set penalties, chosen because there was no training data (Week 1, Lecture 2) → learn from the reasons listeners give where tracks sit relative to their taste and how strongly each reason should count.
4. **Evidence:** one taste profile, judged by a script → a within-subjects study of perceived control, with and without reasons (Tsai & Brusilovsky, 2021).

> More broadly, this isn't a fully fledged recommender. It samples 300 tracks, starts from a taste profile listeners can't see or edit, and uses a hand-set formula where a model learned from listeners' reasons could be more precise. Most importantly, a script judged it, not listeners, so next I'd run the planned study of whether giving reasons increases perceived control.

## 10. References and acknowledgements

**Slide:** full references (below), the generative AI acknowledgement and reused material. Hold for the full 6 seconds so it can be paused and read.

> The full references and how I used AI are on screen. Thanks for watching.

---

## Timing

| Section | Words | At 150 wpm | At 165 wpm |
| --- | --- | --- | --- |
| 1. Title | 25 | 10 s | 9 s |
| 2. The problem and the literature | 61 | 24 s | 22 s |
| 3. What I built and how it works | 105 | 42 s | 38 s |
| 4. Evaluation: question and method | 69 | 28 s | 25 s |
| 5. Results: single reasons | 37 | 15 s | 13 s |
| 6. Results: stacking and recovery | 61 | 24 s | 22 s |
| 7. What I learned | 63 | 25 s | 23 s |
| 8. Limitations from the evaluation | 48 | 19 s | 17 s |
| 9. Limitations of the system | 60 | 24 s | 22 s |
| 10. References and acknowledgements | 14 | 6 s | 5 s |
| **Total** | **543** | **3:37** | **3:17** |

At 180 words a minute (a brisk read, or the audio sped up by about 20%) the total is 3:01.

## On-screen references (slide 10)

- Amershi, S., Weld, D., Vorvoreanu, M., Fourney, A., Nushi, B., Collisson, P., Suh, J., Iqbal, S., Bennett, P. N., Inkpen, K., Teevan, J., Kikin-Gil, R., & Horvitz, E. (2019). Guidelines for human-AI interaction. In *Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems* (pp. 1–13). ACM. https://doi.org/10.1145/3290605.3300233
- Chen, L., & Pu, P. (2012). Critiquing-based recommenders: Survey and emerging trends. *User Modeling and User-Adapted Interaction, 22*(1–2), 125–150. https://doi.org/10.1007/s11257-011-9108-6
- Giunchi, D., & Ofek, E. (2026). *Intelligent Interactive Systems, Weeks 1–4* [Lecture slides]. School of Computer Science, University of Birmingham. Cited by week and lecture number, e.g. (Week 1, Lecture 2).
- Gratzer, P. (2026). Music recommendation systems … and how they want to be used. *International Journal of Human–Computer Interaction, 42*(15), 11798–11817. https://doi.org/10.1080/10447318.2025.2594154
- Jin, Y., Tintarev, N., Htun, N. N., & Verbert, K. (2020). Effects of personal characteristics in control-oriented user interfaces for music recommender systems. *User Modeling and User-Adapted Interaction, 30*, 199–249. https://doi.org/10.1007/s11257-019-09247-2
- Millecamp, M., Htun, N. N., Conati, C., & Verbert, K. (2020). What's in a user? Towards personalising transparency for music recommender interfaces. In *Proceedings of the 28th ACM Conference on User Modeling, Adaptation and Personalization* (pp. 173–182). ACM. https://doi.org/10.1145/3340631.3394844
- Tsai, C.-H., & Brusilovsky, P. (2021). The effects of controllability and explainability in a social recommender system. *User Modeling and User-Adapted Interaction, 31*, 591–627. https://doi.org/10.1007/s11257-020-09281-5

## On-screen acknowledgements (slide 10)

- **Generative AI:** I used Claude Code as an assistant and directed it throughout. We planned the evaluation together, and under my direction it wrote the evaluation script, drafted the narration from my points and built the slides, chart and diagram. The ideas and arguments are my own. I double-checked every output and every number against the evaluation run, and recorded the narration myself.
- **Reused material:** album artwork in the screen recordings is served by Spotify and belongs to its rights holders. Audio features come from ReccoBeats, and similar artists from Last.fm.

## Notes for review

- **Spoken numbers:** "158 of 160" and "756 of 800" are the only figures read out. Everything else on the results slides is on screen only.
- **"About 300 tracks":** the catalogue holds 341 tracks, of which 301 can be recommended (`findings.md`, Conditions of this run).
- **"The gloomiest tracks" (section 5):** the track sits at the 3rd percentile for mood, so Too upbeat asks for tracks gloomier than all but about 3% of the catalogue (`findings.md`, Steering).
- **"Hand-set penalties" (section 9):** a conflict costs a flat 0.1 plus the distance past the line (`src/recommender/scoring.ts`, `SCORE`). These weights were chosen, not learned.
- **Determinism (section 9):** fixed scoring is also what made the evaluation reproducible (two passes gave identical output), so a learned model would trade some of that away. Not in the narration, but worth having ready for the exam.
- **Anderson et al. (2019):** cited on slide 2 as a secondary citation through Gratzer (2026), as in the report, so it needs no entry of its own in the references.
- **Interaction wording (sections 3 and 8):** matches `media/clips/demo.mov`, which reproduces the evaluation's run for "girls like me don't cry" with Too mellow (`run.json`, `results.s1.runs`, track 9): Have Mercy and 7 rings are swapped for Pink Pony Club and make you mine, and the message reads "Noted: more intense." The take was set up by blocking StarBoi3 (so the explicit "Dick (feat. Doja Cat)" never enters the queue, which makes this track the 8th rather than the 9th, with the same result), reloading for a fresh session and pressing Next 7 times, with no Spotify login so the simulated player shows. It was recorded in headless Chrome at 1512 × 900 (rendered at 2×), with scripted clicks and a drawn pointer. The clip runs 26 s against about 20 s of narration, so trim the holds in the edit.
