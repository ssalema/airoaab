import { useState } from 'react';

/** Cloudflare Turnstile. Off when there is no site key (local development). */
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** Gives the visitor time to tick the box. */
const WAIT_MS = 90_000;

const failure = () => Object.assign(new Error('The security check could not be completed. Please check your connection, turn off any ad blocker for this site and try again.'), { fields: [] });

let loading = null;
function loadTurnstile() {
  loading ??= new Promise((resolve, reject) => {
    const script = Object.assign(document.createElement('script'), { src: SCRIPT, async: true });
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(failure()));
    script.onerror = () => {
      script.remove();
      reject(failure());
    };
    document.head.append(script);
  }).catch((err) => {
    // Lets the next attempt load it again.
    loading = null;
    throw err;
  });
  return loading;
}

function createCaptcha() {
  let box = null;
  let widget = null;
  let ready = '';
  let failed = false;
  let starting = false;
  let waiting = [];
  const settle = (how, value) => {
    const all = waiting;
    waiting = [];
    all.forEach((w) => w[how](value));
  };

  async function start() {
    if (starting || widget !== null) return;
    starting = true;
    const target = box;
    try {
      const turnstile = await loadTurnstile();
      // The form was closed while the script loaded.
      if (!target || box !== target) return;
      widget = turnstile.render(target, {
        sitekey: SITE_KEY,
        theme: 'light',
        size: 'flexible',
        // Hidden unless the visitor must tick a box.
        appearance: 'interaction-only',
        'before-interactive-callback': () => target.classList.add('mb-3'),
        callback: (token) => {
          ready = token;
          failed = false;
          settle('resolve');
        },
        'expired-callback': () => { ready = ''; },
        'error-callback': (code) => {
          // Error 110200: add this hostname to the widget at dash.cloudflare.com.
          console.error(`Cloudflare Turnstile error ${code}`);
          failed = true;
          settle('reject', failure());
          return true;
        },
      });
    } catch {
      settle('reject', failure());
    } finally {
      starting = false;
      // Another box took over meanwhile.
      if (box && box !== target) start();
    }
  }

  return {
    /** Attach to an empty <div> above the submit button. */
    ref(element) {
      if (!SITE_KEY) return undefined;
      box = element;
      start();
      return () => {
        if (widget !== null) window.turnstile?.remove(widget);
        box = null;
        widget = null;
        ready = '';
        failed = false;
        settle('reject', failure());
      };
    },
    /** Returns a token. Each works once, so the next one is prepared. */
    async token() {
      if (!SITE_KEY) return '';
      if (!ready) {
        // Replace a failed widget with a new one.
        if (failed && widget !== null) {
          window.turnstile.remove(widget);
          widget = null;
          failed = false;
        }
        let timer;
        await new Promise((resolve, reject) => {
          waiting.push({ resolve, reject });
          timer = setTimeout(() => reject(failure()), WAIT_MS);
          start();
        }).finally(() => clearTimeout(timer));
      }
      const token = ready;
      ready = '';
      box?.classList.remove('mb-3');
      window.turnstile.reset(widget);
      return token;
    },
  };
}

/** Usage: `<div ref={captcha.ref} />`, then `await captcha.token()` when sending. */
export function useCaptcha() {
  const [captcha] = useState(createCaptcha);
  return captcha;
}
