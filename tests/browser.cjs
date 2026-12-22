'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { setTimeout: pause } = require('node:timers/promises');
const { createServer } = require('../demo-backend/server.cjs');

const executable = process.env.CAMPUS_BROWSER || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium'
].find((candidate) => fs.existsSync(candidate));
const screenshotDir = path.resolve(__dirname, '../docs/images');

async function until(action, description) {
  for (let attempt = 0; attempt < 120; attempt++) {
    const value = await action();
    if (value) return value;
    await pause(50);
  }
  throw new Error('Timed out: ' + description);
}

async function main() {
  assert(executable, 'Set CAMPUS_BROWSER to a Chromium-family executable.');
  const temporaryRoot = fs.realpathSync(os.tmpdir());
  const profile = fs.realpathSync(fs.mkdtempSync(path.join(temporaryRoot, 'campus-browser-')));
  assert.equal(path.dirname(profile), temporaryRoot, 'Browser profile must stay in the temporary directory');
  const server = createServer();
  let browser;
  let socket;
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    browser = spawn(executable, [
      '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-gpu',
      '--disable-background-networking', '--disable-component-update', '--disable-sync',
      '--disable-extensions', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
      '--window-size=1360,1040',
      '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'
    ], { stdio: 'ignore', windowsHide: true });
    let launchError;
    browser.on('error', (error) => { launchError = error; });
    const portFile = path.join(profile, 'DevToolsActivePort');
    const port = await until(() => {
      if (launchError) throw launchError;
      if (browser.exitCode !== null) throw new Error('Chromium exited: ' + browser.exitCode);
      if (fs.existsSync(portFile)) return fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0];
    }, 'Chromium DevTools');
    const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });

    const pending = new Map();
    const requests = [];
    const pageErrors = [];
    let serial = 0;
    socket.addEventListener('message', ({ data: message }) => {
      const event = JSON.parse(message);
      if (event.id) {
        const current = pending.get(event.id);
        if (!current) return;
        pending.delete(event.id);
        clearTimeout(current.timer);
        if (event.error) current.reject(new Error(event.error.message));
        else current.resolve(event.result);
      }
      if (event.method === 'Network.requestWillBeSent') requests.push(event.params.request.url);
      if (event.method === 'Runtime.exceptionThrown') pageErrors.push(event.params.exceptionDetails.text);
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++serial;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error('Browser command timed out: ' + method));
      }, 8000);
      pending.set(id, { resolve, reject, timer });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const response = await call('Runtime.evaluate', { expression, returnByValue: true });
      if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
      return response.result.value;
    };
    const ready = (title) => until(() => evaluate(
      `document.querySelector('h1')?.textContent === ${JSON.stringify(title)} &&
      document.querySelector('main')?.getAttribute('aria-busy') === 'false'`
    ), title).catch(async (error) => {
      const state = await evaluate("({url: location.href, text: document.body?.innerText?.slice(0, 400)})");
      throw new Error(error.message + ' ' + JSON.stringify({ state, pageErrors, requestCount: requests.length }));
    });
    const click = (selector) => evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()');

    async function snapshot(name) {
      if (!process.argv.includes('--screenshots')) return;
      const height = await evaluate('Math.max(900, document.documentElement.scrollHeight)');
      const image = await call('Page.captureScreenshot', {
        format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1360, height, scale: 1 }
      });
      fs.mkdirSync(screenshotDir, { recursive: true });
      fs.writeFileSync(path.join(screenshotDir, name + '.png'), Buffer.from(image.data, 'base64'));
    }

    await call('Page.enable');
    await call('Runtime.enable');
    await call('Network.enable');
    await call('Emulation.setDeviceMetricsOverride', { width: 1360, height: 980, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url: origin });
    await ready('Explore Alder Campus');
    assert.equal(await evaluate("document.querySelectorAll('.marker').length"), 4);
    assert(await evaluate("document.querySelector('canvas').getContext('2d').getImageData(100, 100, 1, 1).data[3] > 0"));
    await snapshot('01-campus-discovery');
    await click('[data-category="1"]');
    assert.equal(await evaluate("document.querySelectorAll('.marker').length"), 2);
    await click('[data-place="library-steps"]');
    await ready('Library Steps');
    assert(await evaluate("document.body.textContent.includes('After-class photo walk')"));
    await snapshot('02-place-detail');
    await click('a[href="#activities"]');
    await ready('Campus activities');
    assert.equal(await evaluate("document.querySelectorAll('.card').length"), 2);
    await snapshot('03-activities');
    await click('a[href="#services"]');
    await ready('Campus services');
    assert(await evaluate("document.body.textContent.includes('Campus portrait session')"));
    await snapshot('04-services');
    await click('a[href="#draft"]');
    await ready('Draft a campus activity');
    await evaluate(`document.querySelector('[name="activity"]').selectedIndex = 1;
      document.querySelector('[name="place"]').value = 'east-courtyard';
      document.querySelector('form').requestSubmit();`);
    assert(await evaluate("document.querySelector('#preview').textContent.includes('East Courtyard')"));
    await snapshot('05-draft-preview');
    await click('a[href="#discover"]');
    await ready('Explore Alder Campus');
    await click('a[href="#draft"]');
    await ready('Draft a campus activity');
    assert(await evaluate("!document.querySelector('#preview').textContent.includes('East Courtyard')"));

    await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await click('a[href="#discover"]');
    await ready('Explore Alder Campus');
    assert(await evaluate('document.documentElement.scrollWidth <= 390'));
    assert.deepEqual(pageErrors, []);
    assert(requests.includes(origin + '/api/campus'));
    assert(requests.includes(origin + '/api/places/library-steps'));
    assert.deepEqual(requests.filter((url) => !url.startsWith(origin + '/') && !url.startsWith('data:')), []);
    console.log('Browser checks passed on desktop and mobile widths. Only loopback requests observed.');
  } finally {
    socket?.close();
    if (browser && browser.exitCode === null && browser.pid) {
      const ended = once(browser, 'exit');
      browser.kill();
      await ended.catch(() => {});
    }
    await new Promise((resolve) => server.close(resolve));
    await fs.promises.rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 125 });
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
