import { chromium } from 'playwright';

const baseUrl = 'http://127.0.0.1:5173';
const username = `autobot_${Date.now()}`;
const password = 'Test1234!';

const moduleResults = [];
const consoleErrors = [];
const pageErrors = [];
const requestFailures = [];
const websocketConnections = [];

function recordResult(name, passed, details = {}) {
  moduleResults.push({ name, passed, details });
}

function hasFailures() {
  return moduleResults.some((item) => item.passed === false);
}

try {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  page.on('requestfailed', (request) => {
    requestFailures.push({ url: request.url(), error: request.failure()?.errorText });
  });

  page.on('websocket', (ws) => {
    websocketConnections.push({ url: ws.url(), state: 'open' });
    ws.on('close', () => {
      websocketConnections.push({ url: ws.url(), state: 'closed' });
    });
  });

  // Step 1: Load home page to ensure app bootstraps without errors
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  recordResult('App Load', consoleErrors.length === 0 && pageErrors.length === 0, {
    consoleErrors,
    pageErrors,
  });

  // Step 2: Registration flow
  try {
    await page.goto(`${baseUrl}/register`, { waitUntil: 'networkidle' });
    await page.getByTestId('input-username').fill(username);
    await page.getByTestId('input-password').fill(password);

    const [response] = await Promise.all([
      page.waitForNavigation({ url: `${baseUrl}/` }),
      page.getByTestId('button-register').click(),
    ]);

    const token = await page.evaluate(() => window.localStorage.getItem('token'));
    recordResult('Register', Boolean(response) && Boolean(token), {
      responseUrl: response?.url(),
      tokenPresent: Boolean(token),
    });
  } catch (error) {
    recordResult('Register', false, { error: error.message });
  }

  // Step 3: Dashboard checks
  try {
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });

    const dashboardVisible = await page.getByTestId('title-dashboard').isVisible({ timeout: 10000 });

    const statsResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/api/portfolio/stats') && resp.status() === 200,
      { timeout: 10000 }
    ).catch(() => null);

    const marketsResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/api/markets/okx') && resp.status() === 200,
      { timeout: 10000 }
    ).catch(() => null);

    recordResult('Dashboard', dashboardVisible && Boolean(statsResponse) && Boolean(marketsResponse), {
      dashboardVisible,
      statsStatus: statsResponse?.status(),
      marketsStatus: marketsResponse?.status(),
    });
  } catch (error) {
    recordResult('Dashboard', false, { error: error.message });
  }

  // Step 4: Markets page
  try {
    await page.goto(`${baseUrl}/markets`, { waitUntil: 'networkidle' });

    const marketsApi = await page.waitForResponse(
      (resp) => resp.url().includes('/api/markets/okx') && resp.status() === 200,
      { timeout: 10000 }
    ).catch(() => null);

    const firstCardVisible = await page.locator('[data-testid^="card-symbol-"]').first().isVisible({ timeout: 10000 }).catch(() => false);

    recordResult('Markets', Boolean(marketsApi) && firstCardVisible, {
      marketsStatus: marketsApi?.status(),
      firstCardVisible,
    });
  } catch (error) {
    recordResult('Markets', false, { error: error.message });
  }

  // Step 5: Analysis page (may be gated for FREE users)
  try {
    await page.goto(`${baseUrl}/analysis`, { waitUntil: 'networkidle' });

    const button = page.getByTestId('button-start-analysis');
    const buttonVisible = await button.isVisible({ timeout: 10000 });

    let analyzeResponse = null;
    if (buttonVisible) {
      analyzeResponse = await Promise.race([
        page.waitForResponse((resp) => resp.url().includes('/api/analyze'), { timeout: 7000 }),
        (async () => {
          await button.click();
          await page.waitForTimeout(1000);
          return null;
        })(),
      ]);
    }

    const membershipWall = await page.locator('text=/会员墙|Membership/i').first().isVisible().catch(() => false);

    recordResult('Analysis', Boolean(analyzeResponse) || membershipWall, {
      analyzeStatus: analyzeResponse?.status(),
      membershipWall,
    });
  } catch (error) {
    recordResult('Analysis', false, { error: error.message });
  }

  // Step 6: History page (may require PRO membership)
  try {
    await page.goto(`${baseUrl}/history`, { waitUntil: 'networkidle' });
    const membershipWall = await page.locator('text=/会员墙|Membership/i').first().isVisible().catch(() => false);
    const recordsVisible = await page.locator('[data-testid^="record-row-"]').first().isVisible().catch(() => false);

    recordResult('History', membershipWall || recordsVisible, {
      membershipWall,
      recordsVisible,
    });
  } catch (error) {
    recordResult('History', false, { error: error.message });
  }

  // Step 7: Settings page & status endpoint
  try {
    await page.goto(`${baseUrl}/settings`, { waitUntil: 'networkidle' });
    const statusResponse = await page.waitForResponse(
      (resp) => resp.url().includes('/api/status'),
      { timeout: 10000 }
    ).catch(() => null);

    const statusLabel = await page.locator('text=服务状态').isVisible().catch(() => false);
    recordResult('Settings', Boolean(statusResponse) && statusLabel, {
      status: statusResponse?.status(),
      statusLabel,
    });
  } catch (error) {
    recordResult('Settings', false, { error: error.message });
  }

  // Step 8: WebSocket verification (Ticker)
  const wsConnected = websocketConnections.some((ws) => ws.url === 'wss://site-coinpilot-houduan-sbswblkr6mj8.code.run/ws');
  recordResult('WebSocket', wsConnected, { websocketConnections });

  // Step 9: New context to validate login flow
  try {
    const context2 = await browser.newContext();
    const page2 = await context2.newPage();

    const context2ConsoleErrors = [];
    page2.on('console', (msg) => {
      if (msg.type() === 'error') {
        context2ConsoleErrors.push(msg.text());
      }
    });

    await page2.goto(`${baseUrl}/login`, { waitUntil: 'networkidle' });
    await page2.getByTestId('input-username').fill(username);
    await page2.getByTestId('input-password').fill(password);

    const [loginResponse] = await Promise.all([
      page2.waitForNavigation({ url: `${baseUrl}/` }),
      page2.getByTestId('button-login').click(),
    ]);

    const token2 = await page2.evaluate(() => window.localStorage.getItem('token'));
    recordResult('Login', Boolean(loginResponse) && Boolean(token2) && context2ConsoleErrors.length === 0, {
      loginUrl: loginResponse?.url(),
      tokenPresent: Boolean(token2),
      consoleErrors: context2ConsoleErrors,
    });

    await context2.close();
  } catch (error) {
    recordResult('Login', false, { error: error.message });
  }

  await browser.close();

  const summary = {
    username,
    moduleResults,
    consoleErrors,
    pageErrors,
    requestFailures,
    websocketConnections,
  };

  console.log(JSON.stringify(summary, null, 2));
  if (hasFailures()) {
    process.exitCode = 1;
  }
} catch (error) {
  console.error(JSON.stringify({ fatal: error.message }, null, 2));
  process.exitCode = 1;
}
