const fs = require('fs');
const { loadApp, requireApp, APP_PATH, HTML_PATH } = require('./setup/loadApp');

const STORAGE_KEY = 'ops-dashboard-theme';

function theme(document) {
  return document.documentElement.getAttribute('data-theme');
}

beforeEach(() => {
  localStorage.clear();
});

describe('TODO-231 AC-1: theme toggle in the header', () => {
  test('there is a #theme-toggle button inside the header', async () => {
    const { document } = await loadApp();
    const toggle = document.getElementById('theme-toggle');
    expect(toggle).not.toBeNull();
    expect(toggle.tagName).toBe('BUTTON');
    expect(document.getElementById('app-header').contains(toggle)).toBe(true);
  });

  test('clicking the toggle switches between dark and light', async () => {
    const { document } = await loadApp();
    const toggle = document.getElementById('theme-toggle');
    expect(theme(document)).toBe('dark');
    toggle.click();
    expect(theme(document)).toBe('light');
    toggle.click();
    expect(theme(document)).toBe('dark');
  });

  test('the label names the theme you will get when you click', async () => {
    const { document } = await loadApp();
    const toggle = document.getElementById('theme-toggle');
    expect(toggle.textContent).toMatch(/light/i);
    expect(toggle.getAttribute('aria-label')).toMatch(/light/i);
    toggle.click();
    expect(toggle.textContent).toMatch(/dark/i);
    expect(toggle.getAttribute('aria-label')).toMatch(/dark/i);
  });
});

describe('TODO-231 AC-2: data-theme on <html>, colours only in CSS', () => {
  test('the theme is set as a data-theme attribute on the html element', async () => {
    const { document } = await loadApp();
    expect(['light', 'dark']).toContain(theme(document));
    expect(document.body.hasAttribute('data-theme')).toBe(false);
  });

  test('app.js contains no colour literals', () => {
    const source = fs.readFileSync(APP_PATH, 'utf8');
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![\w-])/);
    expect(source).not.toMatch(/\brgba?\(|\bhsla?\(/);
  });

  test('chart bars and labels carry classes, not inline fills, so they follow the theme', async () => {
    const { document } = await loadApp();
    const marks = document.querySelectorAll('#chart-on-time rect, #chart-on-time text, #chart-tickets rect, #chart-tickets text');
    expect(marks.length).toBeGreaterThan(0);
    marks.forEach((el) => {
      expect(el.getAttribute('class')).toBeTruthy();
      expect(el.hasAttribute('fill')).toBe(false);
      expect(el.hasAttribute('style')).toBe(false);
    });
  });
});

describe('TODO-231 AC-3: the choice is persisted in localStorage', () => {
  test('clicking the toggle stores the new theme', async () => {
    const { document } = await loadApp();
    document.getElementById('theme-toggle').click();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
  });

  test('a stored theme is restored on load', async () => {
    localStorage.setItem(STORAGE_KEY, 'light');
    const { document } = await loadApp();
    expect(theme(document)).toBe('light');
    expect(document.getElementById('theme-toggle').textContent).toMatch(/dark/i);
  });

  test('a choice survives a reload', async () => {
    let { document } = await loadApp();
    document.getElementById('theme-toggle').click();
    ({ document } = await loadApp());
    expect(theme(document)).toBe('light');
  });

  test('an unknown stored value falls back to the default', async () => {
    localStorage.setItem(STORAGE_KEY, 'purple');
    const { document } = await loadApp();
    expect(theme(document)).toBe('dark');
  });
});

describe('TODO-231 AC-4: dark by default, OS setting ignored', () => {
  test('with nothing stored the dashboard starts dark', async () => {
    const { document } = await loadApp();
    expect(theme(document)).toBe('dark');
  });

  test('a light OS preference does not change the default', async () => {
    const original = window.matchMedia;
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: /light/.test(query),
      media: query,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {}
    }));
    try {
      const { document } = await loadApp();
      expect(theme(document)).toBe('dark');
    } finally {
      window.matchMedia = original;
    }
  });
});

describe('no flash of the wrong theme on load', () => {
  test('app.js is loaded from <head> and <html> carries no hardcoded theme', () => {
    const html = fs.readFileSync(HTML_PATH, 'utf8');
    const head = html.match(/<head>([\s\S]*)<\/head>/)[1];
    expect(head).toMatch(/<script src="app\.js"><\/script>/);
    expect(html).not.toMatch(/<html[^>]*data-theme/);
  });

  test('in the browser, the stored theme is applied as soon as app.js runs, before DOMContentLoaded', () => {
    localStorage.setItem(STORAGE_KEY, 'light');
    document.documentElement.removeAttribute('data-theme');
    // Run app.js the way the browser does: as a plain script, with no CommonJS `module`.
    new Function(fs.readFileSync(APP_PATH, 'utf8'))();
    expect(theme(document)).toBe('light');
    delete window.OpsDashboard;
  });
});

describe('nextTheme helper', () => {
  test('flips light and dark', () => {
    const { nextTheme } = requireApp();
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });
});
