const safeScript = script => script.replace(/<\/script/gi, '<\\/script');
const safeStyle = style => style.replace(/<\/style/gi, '<\\/style');
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data: blob:; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'";

export function runner(code, token, checks = [], testing = false) {
  const boot = `
    (() => {
      const send = parent.postMessage.bind(parent);
      const emit = (type, data) => send({channel:${JSON.stringify(token)}, type, data}, '*');
      let failed = false;
      const stringify = value => { try { return typeof value === 'string' ? value : JSON.stringify(value) ?? String(value); } catch { return String(value); } };
      for (const level of ['log','info','warn','error']) {
        console[level] = (...args) => emit('console', {level, message:args.map(stringify).join(' ').slice(0,2000)});
      }
      addEventListener('error', event => { failed = true; emit('console',{level:'error',message:String(event.message)}); });
      addEventListener('unhandledrejection', event => { failed = true; emit('console',{level:'error',message:stringify(event.reason)}); });
      addEventListener('submit', event => event.preventDefault());
      ${testing ? `
        const checks = [${checks.map(check => check.run.toString()).join(',')}];
        addEventListener('load', async () => {
          await new Promise(resolve => setTimeout(resolve, 40));
          const results = [];
          for (const check of checks) {
            if (failed) { results.push('Erro de execução'); continue; }
            try { results.push(await check() ? 'Aprovado' : 'Reprovado'); }
            catch { results.push('Reprovado'); }
          }
          emit('results', results);
        });
      ` : ''}
    })();
  `;
  const parsed = new DOMParser().parseFromString(code.html, 'text/html');
  const head = parsed.head.innerHTML;
  const body = parsed.body.innerHTML;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${policy}"><script>${safeScript(boot)}</script>${head}<style>${safeStyle(code.css)}</style></head><body>${body}<script>${safeScript(code.js)}</script></body></html>`;
}

export function frame(code, title, width, checks, handler) {
  const iframe = document.createElement('iframe');
  iframe.title = title;
  // Allow submit events. CSP form-action blocks navigation and transmission.
  iframe.sandbox = 'allow-scripts allow-forms';
  iframe.referrerPolicy = 'no-referrer';
  iframe.style.width = width + 'px';
  const token = crypto.randomUUID();
  const listener = event => {
    if (event.source === iframe.contentWindow && event.origin === 'null' && event.data?.channel === token) handler(event.data);
  };
  window.addEventListener('message', listener);
  iframe.srcdoc = runner(code, token, checks || [], !!checks);
  return {iframe, dispose() { window.removeEventListener('message', listener); iframe.remove(); }};
}

export function validate(code, checks, width, onConsole) {
  return new Promise(resolve => {
    const finish = values => {
      clearTimeout(timeout);
      isolated.dispose();
      resolve(checks.map((check, i) => ({title:check.title,help:check.help,status:values?.[i] || 'Erro de execução'})));
    };
    const isolated = frame(code, 'Execução das verificações', width, checks, ({type,data}) => {
      if (type === 'console') onConsole(data);
      if (type === 'results' && Array.isArray(data) && data.length === checks.length && data.every(value=>['Aprovado','Reprovado','Erro de execução'].includes(value))) finish(data);
    });
    isolated.iframe.className = 'validation-frame';
    isolated.iframe.setAttribute('aria-hidden','true');
    isolated.iframe.tabIndex = -1;
    const timeout = setTimeout(()=>finish(), 4500);
    document.body.append(isolated.iframe);
  });
}
