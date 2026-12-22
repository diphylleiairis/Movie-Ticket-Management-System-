package fixture;

import org.junit.Test;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

public class ARPositive02Test {
    private static final int FIRST = 2;
    private static final int SECOND = 3;
    private static final int EXPECTED_DIFFERENCE = -1;
    private static final int ZERO = 0;

    @Test
    public void testSubtractionHasTwoUndocumentedAssertions() {
        int result = new Calculator().subtract(FIRST, SECOND);

        assertEquals("The difference should equal the expected value", EXPECTED_DIFFERENCE, result);
        assertTrue("The difference should be less than zero", result < ZERO);
    }
}