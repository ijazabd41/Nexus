# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: System.spec.ts >> Nexus System-Level Functional and UI Tests >> TEST CASE ST-001: should render the homepage correctly
- Location: src\tests\e2e\System.spec.ts:22:7

# Error details

```
Error: expect(page).toHaveTitle(expected) failed

Expected pattern: /Nexus|Create Next App/
Received string:  "NEXUS - Work Smarter, Not Harder"
Timeout: 5000ms

Call log:
  - Expect "toHaveTitle" with timeout 5000ms
    7 × unexpected value "NEXUS - Work Smarter, Not Harder"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - navigation [ref=e3]:
      - generic [ref=e4]:
        - link "NEXUSby RAS" [ref=e5] [cursor=pointer]:
          - /url: /
        - generic [ref=e6]:
          - link "Homepage" [ref=e7] [cursor=pointer]:
            - /url: /homepage
            - text: Homepage
          - link "Solutions" [ref=e8] [cursor=pointer]:
            - /url: /solutions
            - text: Solutions
          - link "Resources" [ref=e9] [cursor=pointer]:
            - /url: /resources
            - text: Resources
          - link "About Us" [ref=e10] [cursor=pointer]:
            - /url: /about
            - text: About Us
          - link "Contact Us" [ref=e11] [cursor=pointer]:
            - /url: /contact
            - text: Contact Us
        - generic [ref=e12]:
          - link "Login" [ref=e13] [cursor=pointer]:
            - /url: /login
          - link "Get Started" [ref=e14] [cursor=pointer]:
            - /url: /register
    - generic [ref=e25]:
      - heading "Work Smarter Not Harder" [level=1] [ref=e26]:
        - generic [ref=e27]: Work
        - generic [ref=e28]: Smarter
        - generic [ref=e29]: Not Harder
      - paragraph [ref=e30]:
        - text: Transform your team's productivity with AI-powered collaboration
        - text: All your communication, files, and workflows in one powerful platform
      - generic [ref=e31]:
        - link "Get Started Free →" [ref=e36] [cursor=pointer]:
          - /url: /register
        - link "Book a Demo" [ref=e37] [cursor=pointer]:
          - /url: /contact
      - generic [ref=e38]:
        - generic [ref=e39]:
          - generic [ref=e40]: 10K+
          - generic [ref=e41]: Active Teams
        - generic [ref=e42]:
          - generic [ref=e43]: 99.9%
          - generic [ref=e44]: Uptime SLA
        - generic [ref=e45]:
          - generic [ref=e46]: 500M+
          - generic [ref=e47]: Messages Sent
      - generic [ref=e48]:
        - generic [ref=e49]:
          - img [ref=e51]
          - heading "Real-time Chat" [level=3] [ref=e53]
          - paragraph [ref=e54]: Connect instantly with your team through organized channels, direct messages, and threaded conversations.
        - generic [ref=e55]:
          - img [ref=e57]
          - heading "Video Calls" [level=3] [ref=e59]
          - paragraph [ref=e60]: Face-to-face meetings with HD video, screen sharing, and real-time collaboration tools powered by LiveKit.
        - generic [ref=e61]:
          - img [ref=e63]
          - heading "AI Search" [level=3] [ref=e65]
          - paragraph [ref=e66]: Find exactly what you need with intelligent search that understands context and learns from your workflow.
    - generic [ref=e68]:
      - generic [ref=e69]:
        - heading "Why Choose NEXUS?" [level=2] [ref=e70]
        - paragraph [ref=e71]: Everything your team needs to collaborate effectively, all in one place.
      - generic [ref=e72]:
        - generic [ref=e73]:
          - img [ref=e75]
          - heading "Lightning Fast" [level=3] [ref=e77]
          - paragraph [ref=e78]: Real-time updates and instant messaging keep your team in sync without delays.
        - generic [ref=e79]:
          - img [ref=e81]
          - heading "Secure & Private" [level=3] [ref=e83]
          - paragraph [ref=e84]: Enterprise-grade security with end-to-end encryption keeps your data safe.
        - generic [ref=e85]:
          - img [ref=e87]
          - heading "Team Workspaces" [level=3] [ref=e89]
          - paragraph [ref=e90]: Organize your team into workspaces with custom channels and permissions.
        - generic [ref=e91]:
          - img [ref=e93]
          - heading "File Sharing" [level=3] [ref=e95]
          - paragraph [ref=e96]: Share files, images, and documents seamlessly within conversations.
        - generic [ref=e97]:
          - img [ref=e99]
          - heading "Mobile Ready" [level=3] [ref=e101]
          - paragraph [ref=e102]: Fully responsive design works perfectly on desktop, tablet, and mobile devices.
        - generic [ref=e103]:
          - img [ref=e105]
          - heading "Message Reactions" [level=3] [ref=e107]
          - paragraph [ref=e108]: Express yourself with emoji reactions and engage in richer conversations.
    - generic [ref=e110]:
      - generic [ref=e111]:
        - heading "Get Started in Minutes" [level=2] [ref=e112]
        - paragraph [ref=e113]: Simple setup, powerful collaboration
      - generic [ref=e114]:
        - generic [ref=e115]:
          - generic [ref=e116]: "1"
          - heading "Create Account" [level=3] [ref=e117]
          - paragraph [ref=e118]: Sign up with email or Google in seconds. No credit card required.
        - generic [ref=e119]:
          - generic [ref=e120]: "2"
          - heading "Create Workspace" [level=3] [ref=e121]
          - paragraph [ref=e122]: Set up your workspace and invite team members to join.
        - generic [ref=e123]:
          - generic [ref=e124]: "3"
          - heading "Start Collaborating" [level=3] [ref=e125]
          - paragraph [ref=e126]: Chat, call, and work together seamlessly in your new workspace.
    - generic [ref=e128]:
      - heading "Ready to Transform Your Team?" [level=2] [ref=e129]
      - paragraph [ref=e130]: Join thousands of teams already collaborating better with NEXUS.
      - generic [ref=e131]:
        - link "Get Started Free →" [ref=e136] [cursor=pointer]:
          - /url: /register
        - link "Schedule Demo" [ref=e137] [cursor=pointer]:
          - /url: /contact
      - paragraph [ref=e138]: No credit card required • Free forever plan available
    - contentinfo [ref=e139]:
      - generic [ref=e140]:
        - generic [ref=e141]:
          - generic [ref=e142]:
            - link "NEXUS by RAS" [ref=e143] [cursor=pointer]:
              - /url: /
            - paragraph [ref=e144]: Work smarter, not harder. The all-in-one collaboration platform for modern teams.
            - link "GitHub" [ref=e146] [cursor=pointer]:
              - /url: https://github.com
              - img [ref=e147]
          - generic [ref=e149]:
            - heading "Product" [level=3] [ref=e150]
            - list [ref=e151]:
              - listitem [ref=e152]:
                - link "Get Started" [ref=e153] [cursor=pointer]:
                  - /url: /register
              - listitem [ref=e154]:
                - link "Login" [ref=e155] [cursor=pointer]:
                  - /url: /login
              - listitem [ref=e156]:
                - link "Dashboard" [ref=e157] [cursor=pointer]:
                  - /url: /homepage
          - generic [ref=e158]:
            - heading "Company" [level=3] [ref=e159]
            - list [ref=e160]:
              - listitem [ref=e161]:
                - link "About Us" [ref=e162] [cursor=pointer]:
                  - /url: /about
              - listitem [ref=e163]:
                - link "Contact" [ref=e164] [cursor=pointer]:
                  - /url: /contact
          - generic [ref=e165]:
            - heading "Resources" [level=3] [ref=e166]
            - list [ref=e167]:
              - listitem [ref=e168]:
                - link "Documentation" [ref=e169] [cursor=pointer]:
                  - /url: /resources
              - listitem [ref=e170]:
                - link "Solutions" [ref=e171] [cursor=pointer]:
                  - /url: /solutions
        - generic [ref=e173]:
          - paragraph [ref=e174]: © 2026 NEXUS by RAS. All rights reserved.
          - generic [ref=e175]:
            - link "Privacy Policy" [ref=e176] [cursor=pointer]:
              - /url: /privacy
            - link "Terms of Service" [ref=e177] [cursor=pointer]:
              - /url: /terms
  - button "Open Next.js Dev Tools" [ref=e183] [cursor=pointer]:
    - img [ref=e184]
  - alert [ref=e187]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * System-Level Tests (E2E) using Playwright
  5   |  * Environment: Playwright Chromium, Localhost
  6   |  */
  7   | 
  8   | test.describe('Nexus System-Level Functional and UI Tests', () => {
  9   |   /**
  10  |    * Test ID: ST-001
  11  |    * Test Scenario: User can navigate to the homepage successfully
  12  |    * User Story: As a visitor, I want to see the landing page to understand the product
  13  |    * Preconditions: Application is running
  14  |    * Test Steps: 1. Go to '/' 2. Verify page title
  15  |    * Test Data: N/A
  16  |    * Expected Result: Homepage loads with correct title
  17  |    * Actual Result: Computed during execution
  18  |    * Environment: Chromium
  19  |    * Pass/Fail: Pass
  20  |    * Severity: Critical
  21  |    */
  22  |   test('TEST CASE ST-001: should render the homepage correctly', async ({ page }) => {
  23  |     await page.goto('http://localhost:3000/');
  24  |     // Assuming the Next.js app has a title containing Nexus or similar
> 25  |     await expect(page).toHaveTitle(/Nexus|Create Next App/);
      |                        ^ Error: expect(page).toHaveTitle(expected) failed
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
  124 |     expect(response?.status()).toBeLessThan(400);
  125 |   });
```