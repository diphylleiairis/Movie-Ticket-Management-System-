# Cross-Tool Test-Smell Fixture

An isolated JUnit 4 Maven project for checking four target test smells with
JNose, tsDetect, and TestSmellDetector. Give all tools the same source tree. This
fixture is separate from the movie-ticket application.

## Test cases and expected labels

Each case is a separate public JUnit 4 test class/file so file-level tool output
can be mapped to an individual case. Each target smell has three positive cases
and one negative control.

| Case IDs | Target smell | Test classes |
|---|---|---|
| AR-P01–AR-P03 | Assertion Roulette | `ARPositive01Test`, `ARPositive02Test`, `ARPositive03Test` |
| AR-N01 | Assertion Roulette negative control | `ARNegativeControlTest` |
| CTL-P01–CTL-P03 | Conditional Test Logic | `CTLPositive01Test`, `CTLPositive02Test`, `CTLPositive03Test` |
| CTL-N01 | Conditional Test Logic negative control | `CTLNegativeControlTest` |
| DA-P01–DA-P03 | Duplicate Assert | `DAPositive01Test`, `DAPositive02Test`, `DAPositive03Test` |
| DA-N01 | Duplicate Assert negative control | `DANegativeControlTest` |
| MN-P01–MN-P03 | Magic Number Test | `MNPositive01Test`, `MNPositive02Test`, `MNPositive03Test` |
| MN-N01 | Magic Number Test negative control | `MNNegativeControlTest` |

The labels describe the intended ground truth; they are not detector results.
Record each tool's actual output and review false positives/negatives. Some tools
report at file/class level, while JNose can report method locations.

## Compatibility notes

- Test sources are under `src/test/java/fixture/` and each filename ends with
  `Test.java`; all test methods are public and use JUnit 4 `@Test`.
- `src/main/java/fixture/Calculator.java` contains the small production fixture.
- Named constants are used except in the Magic Number positive cases, reducing
  overlap between smell categories.
- JNose's documented workflow clones a Git repository. Make this fixture
  available to the running instance through a repository it can access or a
  supported local-project workflow. Do not publish private application source.
