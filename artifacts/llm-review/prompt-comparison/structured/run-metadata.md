# Structured prompt refactoring run

- Scope: 8 REFACTOR calls, one each for AR-P01/P02, CTL-P01/P02, DA-P01/P02, and MN-P01/P02.
- Source: `test-smells/ar-fixture` isolated JUnit 4 fixture; baseline repository commit `a4cd0ee9b6217bad0e4ef29ca04a41f4c481af41`.
- Interface/model family: Codex desktop conversation, GPT-6 family as exposed in this runtime.
- Exact provider model/snapshot, temperature, top-p, token limit, and seed: unavailable in this interface; this is not a controlled API run and no exact snapshot pin is claimed.
- Each case has its resolved structured prompt and corresponding JSON result saved in this directory. Results were produced in this Codex session, not as isolated stateless API requests.
- Ground-truth labels follow `test-smells/ar-fixture/README.md`. Positive03 and negative-control cases were excluded from refactoring per the protocol.
- Verification: Maven compiled the fixture and ran all 16 tests: 0 failures, 0 errors, 0 skipped. Manual review confirmed each target smell was removed while the test intent was retained. TestSmellDetector was not run.

## Refactored source SHA-256

| File | SHA-256 |
|---|---|
| ARPositive01Test.java | `76FEEAFFBE15848F370E0D981FE70C547B70FA9E8B97BC6150A06B973DA3EFB4` |
| ARPositive02Test.java | `9AE042B797CE239ED52B8CC64AC8E33CE69C8D408E30A59A97CD633FE63B0CB1` |
| CTLPositive01Test.java | `61E2AB58708117B2EF04E7B64285928DA6FF561BE6A180A0D271F1791744E571` |
| CTLPositive02Test.java | `1092201C576E9C989DF3FA2F1CAB253A8B88701A9E2DE1F64946203D7304B115` |
| DAPositive01Test.java | `1FEB76B182C7A071CE4C23DB6019630F13CF956BF9FF836CE0828B983EFA0919` |
| DAPositive02Test.java | `CD306B075D457648D144CBECFB965EADBB6D0B2ABDA6E5C91E2C1EFE776637EA` |
| MNPositive01Test.java | `8CFB608729EC5AF937ABEDF25954C113178868EA7C6A9AA9A918C3A337F5E40C` |
| MNPositive02Test.java | `BF638F6A5F526514E4D9B7A45D33A97F82A7379628BBC9FE3595D1EF7FAC6EB2` |
