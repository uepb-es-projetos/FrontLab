const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));

/**
 * Computes a clean line-level diff between original and modified source text.
 * Returns HTML rows highlighting unchanged, removed, and added lines.
 */
export function renderCodeDiff(originalText, modifiedText, languageLabel = 'Código') {
  const before = String(originalText ?? '').split('\n');
  const after = String(modifiedText ?? '').split('\n');

  if (originalText === modifiedText) {
    const previewLines = after.slice(0, 18);
    const truncated = after.length > 18;
    return `
      <div class="diff-block">
        <div class="diff-header"><span>${esc(languageLabel)} · Estado original</span><span class="diff-badge">Sem alterações</span></div>
        <pre class="diff-pre">${previewLines.map((line, idx) =>
          `<div class="diff-line"><span class="diff-ln">${idx + 1}</span><span class="diff-sign"> </span><code>${esc(line)}</code></div>`
        ).join('')}${truncated ? `<div class="diff-line diff-more"><span>… (+${after.length - 18} linhas)</span></div>` : ''}</pre>
      </div>
    `;
  }

  // Build LCS-based line diff for clear before/after highlighting
  const m = before.length;
  const n = after.length;
  const dp = Array.from({length: m + 1}, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = before[i] === after[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const ops = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (before[i] === after[j]) {
      ops.push({type: 'same', line: before[i], num: j + 1});
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({type: 'del', line: before[i], num: i + 1});
      i++;
    } else {
      ops.push({type: 'add', line: after[j], num: j + 1});
      j++;
    }
  }
  while (i < m) { ops.push({type: 'del', line: before[i], num: i + 1}); i++; }
  while (j < n) { ops.push({type: 'add', line: after[j], num: j + 1}); j++; }

  // Show context around changes (3 lines before/after each change)
  const changedIndices = new Set();
  ops.forEach((op, idx) => {
    if (op.type !== 'same') {
      for (let k = Math.max(0, idx - 2); k <= Math.min(ops.length - 1, idx + 2); k++) {
        changedIndices.add(k);
      }
    }
  });

  const rows = [];
  let skipping = false;
  ops.forEach((op, idx) => {
    if (!changedIndices.has(idx)) {
      if (!skipping) {
        rows.push('<div class="diff-line diff-more"><span class="diff-ln">…</span><span class="diff-sign"> </span><code>(trecho inalterado)</code></div>');
        skipping = true;
      }
      return;
    }
    skipping = false;
    const cls = op.type === 'add' ? 'diff-add' : op.type === 'del' ? 'diff-del' : '';
    const sign = op.type === 'add' ? '+' : op.type === 'del' ? '-' : ' ';
    rows.push(`<div class="diff-line ${cls}"><span class="diff-ln">${op.num}</span><span class="diff-sign">${sign}</span><code>${esc(op.line)}</code></div>`);
  });

  return `
    <div class="diff-block">
      <div class="diff-header"><span>${esc(languageLabel)} · Comparação antes e depois</span><span class="diff-badge changed">Código modificado</span></div>
      <pre class="diff-pre">${rows.join('')}</pre>
    </div>
  `;
}
