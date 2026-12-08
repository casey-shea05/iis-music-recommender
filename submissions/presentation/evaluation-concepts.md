# Evaluation Concepts Shortlist

<aside>
🌷

**Purpose:** the context for choosing an evaluation for Assignment 3: IIS Week 1–7 concepts, the Amershi et al. guidelines, Lab 7, and how the reviewed papers evaluated their systems. Each entry gives a source and why it might fit. Grouped into six themes, each with one **anchor** to lead with. **No method is chosen here**; that is the next task.

</aside>

**Decisions that shaped this list**

- **Developer-only:** no other people take part. Steering (does a reason change Up next as claimed, and can the user recover?) doesn't depend on the listener's taste, but recommendation quality and perceived control do. The PRD already lists "tested by the developer only, so perceived control isn't measured" as a known limitation
- **Deadline:** Friday 11 Dec (aiming to finish 8 Dec), so the evaluation has to be small enough to run and interpret in about a day
- **The app runs on the committed catalogue** (`data/catalogue.json`): a small snapshot of hundreds to a few thousand tracks, with ReccoBeats feature estimates. Results hold for this catalogue and this taste profile, and a rerun of `npm run catalogue` would change them
- **What is built limits what can be tested:** chips steer, but free text doesn't (R8 deferred), so the PRD's "typed reasons are understood" criterion can't be checked. Without Spotify Premium the fake player runs: the queue works, but no audio plays
- **The brief rewards carrying something out:** "presents a plan without carrying it out" only reaches *Partly demonstrated* on the 30-mark Evaluation criterion. A planned evaluation is allowed, but must be labelled as planned, and the 30-mark Learning criterion is drawn from what the evaluation shows
- **Three minutes in total:** the evaluation gets perhaps 45–60 seconds, so one question and one or two key results, not a battery of tests
- **Where things live (from the Evaluation story):** generated runs go in `evaluation/` with their date, commit, catalogue and settings; the method and findings go in `submissions/presentation/evaluation/`. Every number in the findings must trace to a file in `evaluation/`

---

## What the brief and module ask an evaluation to do

- ⭐ **Question, method, conditions, evidence, interpretation** (Assignment 3 brief and rubric): "Choose a question that matters to your project and a method that can answer it". The brief's own examples: response times across tasks, how the system handles different inputs, or a task-based walkthrough. Report what was tested, under what conditions, and what was implemented, simulated or not tested
- **Judge what changed for a person, not how clever the system is** (Week 1, L1): the module's stance on evaluating an IIS. Fits a question about steering and recovery rather than about the scoring model's accuracy
- **A checklist is a prompt for review, not proof that a system works** (Week 11 finalisation guidance): a guideline audit on its own wouldn't answer "does it work?"; it would need evidence beside it
- **Check that project claims match the evidence** (Week 11 finalisation guidance): useful framing for the limitations: each claim in the video should point to something measured or observed
- **Planned evaluation must be labelled** (brief): if part of the question needs other people (perceived control), say what would be measured, what the expected result is and why it matters

---

## Testing the system against fixed cases (no participants needed)

- ⭐ **Criteria first, fixed cases, change one thing** (Week 3, L9, the testing loop): write success criteria before seeing any output, rerun the same fixed cases so the result isn't tuned to one input, change one thing at a time, and log the version, change and result. Maps directly onto the Evaluation story's `evaluation/` runs (date, commit, catalogue, settings). The PRD's "steering works" criterion is already checked by "trace, then manual test"
- **The PRD success criteria as ready-made questions** (PRD): steering works (most swapped tracks in Up next fit the reason); giving a reason takes at most 2 taps; over-steering can be recovered by removing a dislike. Each is checkable without participants
- **Controlled comparison on one recording** (Lab 7, Phase 3): one capture, then one setting changed at a time, reporting counts for each. Lab 7 notes that "counts that do not change are valid results to discuss" and that without independent labels these are counts, not accuracy. Transfers to, for example, steering from the same starting queue with 1, 2 and 3 stacked reasons
- **Baseline or counterfactual** (Week 7, L18, "run a week with the feature disabled"; Jin et al. and Tsai & Brusilovsky both had a no-control condition): compare Up next after a reason with Up next after a dislike with no reason, from the same starting state. Shows what the reason itself adds
- **Test the failure edges, not only the happy path** (Week 5, L15: "a graph whose only exit is success describes the demo, not the system"; Week 3, L7: specify repair before the happy path): scenario S3 (stacked reasons leave few fitting tracks) is the failure path the PRD designed for; the small catalogue makes it reachable
- **Response time** (Week 2, L4, feedback timing: 0.1 s feels instant, 1 s keeps the train of thought, 10 s is the limit of focus; one of the brief's examples): time from Submit to the toast and the updated Up next. Cheap to measure, but likely to show "instant" for local scoring, so it may say little
- **Report from what actually happened** (Week 4, L12, return value vs claim; Week 5, L13, log vs report): the evaluation output should come from the queue state the code produced, not from what the UI says happened. Fits a script or trace over the real recommender modules

---

## Inspecting the interface against guidelines

- ⭐ **Amershi et al. (2019) as a heuristic evaluation** (sources: the paper's Phase 3; Week 1, L3; Lab 7; Week 11): the paper's own method was a modified heuristic evaluation, in which 49 HCI practitioners rated each guideline as "does not apply" or on a 5-point scale from "clearly violated" to "clearly applied", with an example and screenshot. Week 11 points to G1 (what it can do), G2 (how well), G9 (efficient correction) and G11 (why it did what it did); G11 had one of the highest violation counts, including a music recommender with "no explanation for why this particular song was recommended". Borrowing the method gives a direct literature link. Limits: the paper assigned 2–3 evaluators per product, and participants found G10 and G14 hard to judge in a single session
- **Lab 7's green and amber highlights** (Lab 7, Phase 1 and 4): one guideline already followed, with the screen as evidence, and one to improve, with a specific change. If the Lab 7 results for this project were kept, its notes could be reused as the "what I would improve" half
- **Five properties of acceptable adaptation** (Week 7, L18): visible, explainable, reversible, stable, aligned with the goal (four from Amershi et al., "stable" added in the lecture). A ready checklist for the steering behaviour; "stable" connects to the sequence measures below
- **Reading frame** (Week 1, L1): initiative, inference, visibility, reversibility. A lens for describing the dislike flow in the video
- **Thermostat problem, judged per frame** (Week 2, L6): mark each step of the steering flow with who acts, which gulf is involved and which signifier is shown; a frame where the system acts with no visible cause fails. Reuses the storyboard method

---

## Judging behaviour over a sequence

- ⭐ **Judge the sequence, not the single guess** (Week 7, L18): accuracy on single decisions hides behaviour users live through over time; the lecture's measures are oscillations, time to first correct action, overrides, and how long until users switch a feature off. Fits steering, which is a sequence of reasons and swaps rather than one recommendation
- **Stability** (Week 7, L18, one threshold flickers): does one reason cause a single settled change to Up next, or several? Measurable from the queue after each reason
- **Hit, miss, false alarm** (Week 2, L4, signal detection; Week 4, L11, retrieval as detection): a swapped track that fits the reason is a hit; one that still conflicts (a closest fit) is a forced compromise. Useful vocabulary, but Lab 7's warning applies: without independent labels, "fits" means fits by the system's own features, not that the listener agrees
- **Fewer, best first** (Week 4, L11): Up next is 5 tracks, so how many of the 5 change after a reason is a natural unit to report

---

## How the reviewed papers evaluated their systems

Methods from the Assignment 1 literature review; the borrowed method can be named in the video. All four tested with real users, so the developer-only evaluation can borrow their measures or tasks, but not their samples.

- ⭐ **Tsai & Brusilovsky (2021):** 2×2 within-subjects (control × explanation), Latin square, N = 50 graduate students, two scenario tasks per interface ("follow four scholars" as a mentor, then as a guest speaker). Seven questionnaire constructs, including perceived control and transparency, plus objective ranking metrics and click logs. The closest model for a planned evaluation of the research question. Its perceived-control construct failed validity (AVE 0.37) and was dropped from the structural model, which is itself a lesson for planning
- **Millecamp et al. (2020):** within-subjects lab study, N = 30, about 60 minutes. Task: build a playlist of five songs for a sport, fun or relaxing activity. Measures: 17 five-point Likert items across eight aspects (including "I understood why the songs were recommended to me"), plus eye tracking. A music task that could be reused for a walkthrough
- **Jin et al. (2020):** three between-subjects crowdsourced experiments (N = 271, 120, 180). Participants used the recommender for at least 10 minutes, then rated the top 20 songs; acceptance was the percentage of songs liked. Also logged interactions (removes, likes, dislikes, slider changes) "since user perceptions may differ from behavior". Shows that behaviour logs and ratings are both used, and that a no-control baseline helps
- **Gratzer (2025):** qualitative, 3 focus groups plus two-week diaries, N = 19. Perceived controllability emerged as a theme rather than a measured construct. Supports the next-step argument that control needs vary by situation, which a single developer session can't capture
- **Abel & Goddard (2023):** no user evaluation; a worked example and interface mock-up, with evaluation left as future work. The closest design precedent (reasons for negative choices), so its lack of evaluation is a gap this project can partly fill
- **Kulesza et al. (2013)** (Week 2, L5, not in the literature review): varied the soundness and completeness of a music recommender's explanations and measured users' mental models. Only known here from the lecture; the paper hasn't been read
- **Chen & Pu (2011)** (cited in the PRD rationale for soft critiquing, not in the literature review): not read for this list, so its evaluation method isn't known here

---

## Limits on what the evidence can show

- ⭐ **The builder marking their own work** (Week 5, L14, reflection vs verify after: "who judges: the model itself, or something outside it that cannot be argued with"): a developer walkthrough is closer to reflection; a scripted check against fixed criteria is closer to verify after. A useful sentence for the limitations
- **Lab ≠ real life** (Week 7, L16): results hold for one taste profile, one catalogue snapshot and ReccoBeats' feature estimates, not for listeners in general
- **Liking ≠ using** (Week 7, L17, Oviatt): "users liked it" isn't evidence, and neither would the developer liking it be
- **What the recording can't establish** (Lab 7): flag counts aren't attention, and assessing it "would require independent evidence". Transfers to: a fitting swap isn't proof the listener feels in control
- **Evidence that a mental model formed** (Week 2, L5, project link: "what users can predict or do without asking (this can become an evaluation measure)"): needs other people, so it belongs in the planned part or next steps

---

## Maybe (could join a theme if needed)

- **Cry wolf** (Week 2, L4): judge a feature by how people respond weeks later; a next-step argument for a longer study
- **Expectation gulf** (Week 1, L3; Week 3, L7): the free-text box hints at an understanding the prototype doesn't have (R8 deferred); an observation the audit might record under G1
- **Slips vs mistakes** (Week 2, L6): whether removing a dislike recovers from both an accidental dislike and a wrong reason
- **Calibration** (Week 7, L16): of claims made at a given confidence, how many are right; only relevant if a score threshold were evaluated
- **Non-determinism** (Week 3, L8: "one successful demo is not evidence"): matters only if free text were tested; scoring is deterministic, so repeated runs should match, which could itself be checked
- **Privacy of an interaction log** (Lab 7, Phase 5; Week 7, L16): if a log is kept, say what it records and what it doesn't

---

## Ruled out

- **Perceived-control questionnaires, SEM, ANOVA** (Tsai & Brusilovsky; Jin et al.): need participants; usable only as a planned evaluation
- **Eye tracking** (Millecamp et al.): no equipment or participants
- **Focus groups and diaries** (Gratzer): no participants
- **Typed-reason test set** (PRD criterion 3): free text is deferred (R8), so there is nothing to test
- **Lab 7's attention signals** (mouse and typing activity): about attention while reading, not about steering
- **Retrieval and fusion metrics** (Week 4, L11; Week 7, L17): no retrieval or multimodal input in the system

---

## Questions for choosing the method

- One question or two? For example, "does a reason steer Up next as claimed, and can the user recover?" carried out, with "does it improve perceived control?" as the planned part
- Script or in-browser panel? The Evaluation story allows either `scripts/evaluate.ts` (`npm run evaluate`) or a dev-only component in `src/app/`; a script fits "generated runs, committed, never edited by hand" more easily
- Which PRD success criteria to carry out, and what counts as passing ("most swapped tracks fit" needs a number)?
- Is a baseline needed (a dislike with no reason, from the same starting state), and does it fit in the time?
- Which scenarios: a single chip, stacked reasons (S3), recovery by removing a dislike, an artist block?
- Is the Amershi audit part of the evaluation, or only support for the "what I'd improve" section?
- What fits in under a minute of video: a before/after of Up next, a small table, or one chart?
