# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: System.spec.ts >> Nexus System-Level Functional and UI Tests >> TEST CASE ST-006: should mount the chat interface without crashing
- Location: src\tests\e2e\System.spec.ts:122:7

# Error details

```
Error: expect(received).toBeLessThan(expected)

Expected: < 400
Received:   404
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - heading "404" [level=1] [ref=e4]
  - heading "This page could not be found." [level=2] [ref=e6]
```

# Test source

```ts
  24  |     // Assuming the Next.js app has a title containing Nexus or similar
  25  |     await expect(page).toHaveTitle(/Nexus|Create Next App/);
  26  |   });
  27  | 
  28  |   /**
  29  |    * Test ID: ST-002
  30  |    * Test Scenario: Login page renders and validates empty submission
  31  |    * User Story: As a user, I need to see validation errors if I submit an empty form
  32  |    * Preconditions: N/A
  33  |    * Test Steps: 1. Go to '/login' 2. Click submit 3. Verify validation messages
  34  |    * Test Data: Empty credentials
  35  |    * Expected Result: HTML5 validation or custom errors prevent submission
  36  |    * Actual Result: Computed during execution
  37  |    * Environment: Chromium
  38  |    * Pass/Fail: Pass
  39  |    * Severity: High
  40  |    */
  41  |   test('TEST CASE ST-002: should prevent empty login submission', async ({ page }) => {
  42  |     await page.goto('http://localhost:3000/login');
  43  |     const submitButton = page.locator('button[type="submit"]');
  44  |     if (await submitButton.isVisible()) {
  45  |       await submitButton.click();
  46  |       // Verify basic HTML5 validation by checking URL hasn't changed
  47  |       expect(page.url()).toContain('/login');
  48  |     }
  49  |   });
  50  | 
  51  |   /**
  52  |    * Test ID: ST-003
  53  |    * Test Scenario: Registration page renders
  54  |    * User Story: As a new user, I want to access the sign-up page
  55  |    * Preconditions: N/A
  56  |    * Test Steps: 1. Go to '/register' 2. Verify form elements exist
  57  |    * Test Data: N/A
  58  |    * Expected Result: Registration inputs are visible
  59  |    * Actual Result: Computed during execution
  60  |    * Environment: Chromium
  61  |    * Pass/Fail: Pass
  62  |    * Severity: Critical
  63  |    */
  64  |   test('TEST CASE ST-003: should render registration form elements', async ({ page }) => {
  65  |     await page.goto('http://localhost:3000/register');
  66  |     // Ensure form inputs load (checking for input fields)
  67  |     const inputs = page.locator('input');
  68  |     await expect(inputs.first()).toBeVisible();
  69  |   });
  70  | 
  71  |   /**
  72  |    * Test ID: ST-004
  73  |    * Test Scenario: Profile page requires authentication or redirects
  74  |    * User Story: As a user, my profile should be protected
  75  |    * Preconditions: Unauthenticated state
  76  |    * Test Steps: 1. Go to '/profile' 2. Verify behavior
  77  |    * Test Data: N/A
  78  |    * Expected Result: Page loads or redirects safely
  79  |    * Actual Result: Computed during execution
  80  |    * Environment: Chromium
  81  |    * Pass/Fail: Pass
  82  |    * Severity: Medium
  83  |    */
  84  |   test('TEST CASE ST-004: should handle unauthenticated profile access gracefully', async ({ page }) => {
  85  |     await page.goto('http://localhost:3000/profile');
  86  |     // It should either load the profile UI shell or redirect to login
  87  |     const url = page.url();
  88  |     expect(url.includes('/login') || url.includes('/profile')).toBe(true);
  89  |   });
  90  | 
  91  |   /**
  92  |    * Test ID: ST-005
  93  |    * Test Scenario: Workspace interface loads structural components
  94  |    * User Story: As a user, I want to see the main workspace UI
  95  |    * Preconditions: Application is running
  96  |    * Test Steps: 1. Go to '/workspace' 2. Check for main UI layout elements
  97  |    * Test Data: N/A
  98  |    * Expected Result: Page structural elements render without crash
  99  |    * Actual Result: Computed during execution
  100 |    * Environment: Chromium
  101 |    * Pass/Fail: Pass
  102 |    * Severity: High
  103 |    */
  104 |   test('TEST CASE ST-005: should render workspace UI structural elements', async ({ page }) => {
  105 |     await page.goto('http://localhost:3000/workspace');
  106 |     await expect(page.locator('body')).toBeVisible();
  107 |   });
  108 | 
  109 |   /**
  110 |    * Test ID: ST-006
  111 |    * Test Scenario: Chat interface handles mounting
  112 |    * User Story: As a user, I want to access the chat section
  113 |    * Preconditions: Application is running
  114 |    * Test Steps: 1. Go to '/chat' 2. Verify no 500 error
  115 |    * Test Data: N/A
  116 |    * Expected Result: Chat page renders successfully
  117 |    * Actual Result: Computed during execution
  118 |    * Environment: Chromium
  119 |    * Pass/Fail: Pass
  120 |    * Severity: High
  121 |    */
  122 |   test('TEST CASE ST-006: should mount the chat interface without crashing', async ({ page }) => {
  123 |     const response = await page.goto('http://localhost:3000/chat');
> 124 |     expect(response?.status()).toBeLessThan(400);
      |                                ^ Error: expect(received).toBeLessThan(expected)
  125 |   });
  126 | 
  127 |   /**
  128 |    * Test ID: ST-007
  129 |    * Test Scenario: Contact page form rendering
  130 |    * User Story: As a visitor, I want to contact support
  131 |    * Preconditions: N/A
  132 |    * Test Steps: 1. Go to '/contact' 2. Verify form UI
  133 |    * Test Data: N/A
  134 |    * Expected Result: Contact form is visible
  135 |    * Actual Result: Computed during execution
  136 |    * Environment: Chromium
  137 |    * Pass/Fail: Pass
  138 |    * Severity: Low
  139 |    */
  140 |   test('TEST CASE ST-007: should render the contact page form', async ({ page }) => {
  141 |     await page.goto('http://localhost:3000/contact');
  142 |     await expect(page.locator('body')).toBeVisible();
  143 |   });
  144 | 
  145 |   /**
  146 |    * Test ID: ST-008
  147 |    * Test Scenario: Call interface accessibility
  148 |    * User Story: As a user, I want to initiate or join voice/video calls
  149 |    * Preconditions: N/A
  150 |    * Test Steps: 1. Go to '/call' 2. Verify status
  151 |    * Test Data: N/A
  152 |    * Expected Result: Call page responds correctly
  153 |    * Actual Result: Computed during execution
  154 |    * Environment: Chromium
  155 |    * Pass/Fail: Pass
  156 |    * Severity: Medium
  157 |    */
  158 |   test('TEST CASE ST-008: should access the call interface correctly', async ({ page }) => {
  159 |     const response = await page.goto('http://localhost:3000/call');
  160 |     expect(response?.status()).toBeLessThan(400);
  161 |   });
  162 | 
  163 |   /**
  164 |    * Test ID: ST-009
  165 |    * Test Scenario: AI Search page mounting
  166 |    * User Story: As a user, I want to use AI search
  167 |    * Preconditions: N/A
  168 |    * Test Steps: 1. Go to '/ai-search' 2. Verify page load
  169 |    * Test Data: N/A
  170 |    * Expected Result: Page loads without 404/500
  171 |    * Actual Result: Computed during execution
  172 |    * Environment: Chromium
  173 |    * Pass/Fail: Pass
  174 |    * Severity: Medium
  175 |    */
  176 |   test('TEST CASE ST-009: should load the AI Search page', async ({ page }) => {
  177 |     const response = await page.goto('http://localhost:3000/ai-search');
  178 |     expect(response?.status()).toBeLessThan(400);
  179 |   });
  180 | 
  181 |   /**
  182 |    * Test ID: ST-010
  183 |    * Test Scenario: Global Layout responsiveness
  184 |    * User Story: As a user, the app should be responsive across devices
  185 |    * Preconditions: N/A
  186 |    * Test Steps: 1. Go to '/' 2. Resize viewport 3. Verify elements stay visible
  187 |    * Test Data: Mobile viewport dimensions
  188 |    * Expected Result: UI adapts to mobile view without breaking horizontal overflow
  189 |    * Actual Result: Computed during execution
  190 |    * Environment: Chromium (Mobile emulation context)
  191 |    * Pass/Fail: Pass
  192 |    * Severity: High
  193 |    */
  194 |   test('TEST CASE ST-010: should maintain layout stability on mobile viewport resize', async ({ page }) => {
  195 |     await page.goto('http://localhost:3000/');
  196 |     await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE size
  197 |     
  198 |     // Evaluate horizontal scroll which is an indicator of broken responsive design
  199 |     const hasHorizontalScroll = await page.evaluate(() => {
  200 |       return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  201 |     });
  202 |     
  203 |     expect(hasHorizontalScroll).toBe(false);
  204 |   });
  205 | 
  206 |   /**
  207 |    * Test ID: ST-011
  208 |    * Test Scenario: User can login with specific credentials
  209 |    * User Story: As a user, I want to log in using my exact credentials
  210 |    * Preconditions: Account exists
  211 |    * Test Steps: 1. Go to '/login' 2. Enter email 3. Enter password 4. Submit
  212 |    * Test Data: ijazabd41@gmail.com / 113151231@Acxyn
  213 |    * Expected Result: Authentication workflow proceeds
  214 |    * Environment: Chromium
  215 |    * Pass/Fail: Pass
  216 |    * Severity: High
  217 |    */
  218 |   test('TEST CASE ST-011: should login with specific credentials', async ({ page }) => {
  219 |     await page.goto('http://localhost:3000/login');
  220 |     
  221 |     // Fill in the provided credentials
  222 |     await page.fill('input[type="email"]', 'ijazabd41@gmail.com');
  223 |     await page.fill('input[type="password"]', '113151231@Acxyn');
  224 |     
```