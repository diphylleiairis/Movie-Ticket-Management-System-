# LLM prompt strategy comparison

This protocol compares zero-shot, few-shot, and structured-reasoning prompts on
the same isolated JUnit fixture. It does not change the application or the
fixture's ground-truth labels. Save generated prompts, raw responses, and
refactored source under the ignored repository `artifacts/` directory.

## 1. Fixed case sets

Use the same source revision and case order for all strategies.

| Activity | Cases | Count | Ground-truth labels shown to model? |
|---|---|---:|---|
| Prompt development only | `ARPositive03Test`, `CTLPositive03Test`, `DAPositive03Test`, `MNPositive03Test` | 4 | Do not score or send as evaluation items |
| Identification evaluation | all `Positive01/02Test` classes plus all four `NegativeControlTest` classes | 12 | No |
| Refactoring evaluation | all `Positive01/02Test` classes | 8 | Provide the same target smell to all strategies |

Identification set by class:

- Assertion Roulette: `ARPositive01Test`, `ARPositive02Test`, `ARNegativeControlTest`.
- Conditional Test Logic: `CTLPositive01Test`, `CTLPositive02Test`, `CTLNegativeControlTest`.
- Duplicate Assert: `DAPositive01Test`, `DAPositive02Test`, `DANegativeControlTest`.
- Magic Number Test: `MNPositive01Test`, `MNPositive02Test`, `MNNegativeControlTest`.

Refactoring maps each positive class to its prefix smell: `AR` → Assertion
Roulette, `CTL` → Conditional Test Logic, `DA` → Duplicate Assert, and `MN` →
Magic Number Test. Do not include any `Positive03Test` in either scored set.

## 2. Controlled run procedure

### Proposed run configuration

The repository contains no LLM client/configuration or prior model-run
metadata. The current Codex runtime identifies its model family as **GPT-6**,
but does not expose the provider snapshot/API model ID or sampling controls.
Use this as the proposed experiment setup, and record the actual provider
values from the run before scoring:

| Setting | Proposed value | Evidence/status |
|---|---|---|
| Model | GPT-6 | Current Codex runtime model family; not recorded by earlier project runs |
| Version / snapshot | Exact snapshot unavailable in this runtime | Must be pinned and recorded from the provider/API before a controlled run |
| Provider/interface | OpenAI API, with a pinned model ID | Proposed so temperature and output limit can be fixed; the project has no existing LLM API client |
| Temperature | `0` | Proposed deterministic setting; verify that the chosen endpoint accepts it |
| Top-p | `1` | Proposed; leave other sampling controls at provider defaults and record them |
| Maximum output tokens | `8192` | Proposed to fit full Java source in refactor JSON; increase identically for all calls if any response is truncated |
| Seed | Omit unless the pinned endpoint supports it | Record the seed if used; apply the same value to every call |
| Conversation state | New stateless API request per case | No history or prior response included |

These are a **proposed configuration**, not settings recovered from project
history. Running through the ChatGPT/Codex UI alone cannot claim temperature,
token limit, or exact model snapshot unless the interface exposes those values.
If the provider cannot pin a version, record the returned model identifier for
every call and report that exact version pinning was unavailable.

Copy the chosen configuration and actual returned identifiers into
`run-metadata.md`. Do not state that GPT-6 snapshot/version was fixed unless
the API confirms a pinned identifier.

1. Record the repository commit, fixture source hashes, model/provider and exact
   model version, run date, temperature, maximum output tokens, and any other
   generation settings. Use one fixed configuration for all 60 calls.
2. Use the four `Positive03` fixtures only to develop/check the few-shot
   strategy. The current [few-shot template](few-shot.txt) uses the fixed
   illustrative snippets written in that template; it does not embed the four
   complete fixture classes. Freeze this design choice before evaluation. If
   the intended method is to use the four complete `Positive03` classes as
   in-prompt exemplars, update the template first, then use the same four
   exemplars unchanged in every few-shot call. Do not tune any prompt after
   seeing an evaluation response. The four `Positive03` cases stay outside
   scored sets either way.
3. For each case and strategy, open a new conversation. Send one complete prompt
   containing the strategy template, the required mode/target values, and the
   Java source. For IDENTIFY, first anonymize the public class and test method
   names (for example, `Case01Test` and `testCase1`): names such as
   `ARPositive01Test` or `testIfStatementInTestMethod` reveal the expected
   smell. Keep a private source-to-anonymous-name mapping and apply exactly the
   same anonymization to all three strategies. Do not include the original
   filename or label. For REFACTOR, use the original class and method names
   because the target smell is given; supply the exact same source to every
   strategy.
4. Make **36 identification calls**: 12 cases × 3 strategies. Set
   `MODE=IDENTIFY`, `TARGET_SMELL=NONE`; request independent decisions for all
   four smells.
5. Make **24 refactoring calls**: 8 cases × 3 strategies. Set
   `MODE=REFACTOR` and the mapped target smell. Use the same original source
   across all three strategies. Do not feed one strategy's output to another.
6. Save the exact submitted prompt and unedited raw response separately. Keep a
   JSON parse/validity status; never silently repair a malformed response.
7. Score identification only after all responses are captured, against the
   fixture labels. Treat `Uncertain` separately and define in advance whether
   it counts as an error or is excluded from binary metrics. Report the rule.
8. For every refactored source, compile and run the corresponding JUnit class
   in its strategy-specific copy. Record compile, test, and human smell-review
   results. Run TestSmellDetector on each copy and record its output. JNose is
   not required on refactored source. Do not overwrite the original fixture.

The totals are 60 model calls. All prompts need the same code and output schema
across strategies. Use the same identification and refactoring metrics for all
three strategies, and report the denominator for every metric. Avoid combining
the existing `artifacts/llm-review/test-smell-review.csv` with this experiment:
it reviews application classes and is not this fixture comparison.

## 3. Output layout

Create this layout under ignored `artifacts/llm-review/prompt-comparison/`:

```text
prompt-comparison/
  run-metadata.md
  manifest.csv
  zero-shot/
    prompts/identify/<case>.txt
    responses/identify/<case>.json
    prompts/refactor/<case>.txt
    responses/refactor/<case>.json
    refactored/src/test/java/fixture/<class>.java
    verification.csv
    detector-output/
  few-shot/                 # same layout
  structured/               # same layout
```

`manifest.csv` should have one row per call (60 rows) with at least:
`strategy,mode,case_id,source_file,target_smell,prompt_path,response_path,
response_valid_json,run_status`. `verification.csv` should have one row per
refactoring result (8 per strategy) with:
`case_id,target_smell,compile_status,junit_status,manual_smell_status,
detector_status,notes`.

## 4. Scoring and review

For identification, make a case × smell table and compare each decision with
the positive label for that case; the other three smell labels are absent.
Report confusion counts and precision, recall, and F1 per smell, plus
macro-average results. State how `Uncertain`, malformed JSON, and missing
responses are handled. Also report raw counts so readers can reproduce the
metrics. Do not use detector output as ground truth.

For refactoring, review whether the requested smell was removed while test
intent, inputs, expected behavior, and meaningful assertions remain intact.
Record compile and JUnit execution separately from the manual review. Detector
output is additional evidence, not proof that a smell is absent. Do not run
JNose on refactored copies.

## 5. Prompt files

- [Zero-shot](zero-shot.txt)
- [Few-shot](few-shot.txt)
- [Structured reasoning](structured.txt)

Replace `{{MODE}}`, `{{TARGET_SMELL_OR_NONE}}`, `{{JAVA_SOURCE}}`, and where
present `{{TASK_INSTRUCTION}}` before each call. The model must receive the
complete resolved prompt, not these placeholder strings.
