import './style.css';
import {EditorView, basicSetup} from 'codemirror';
import {EditorState} from '@codemirror/state';
import {indentWithTab} from '@codemirror/commands';
import {keymap} from '@codemirror/view';
import {html} from '@codemirror/lang-html';
import {css} from '@codemirror/lang-css';
import {javascript} from '@codemirror/lang-javascript';
import {oneDark} from '@codemirror/theme-one-dark';
import {labs} from './labs.js';
import {teachByLab} from './teach.js';
import {labExperiments} from './experiments.js';
import {labChallenges} from './challenges.js';
import {renderCodeDiff} from './diff.js';
import {
  key,
  empty,
  load,
  fresh,
  ensureChallengeWork,
  experimentProgress,
  challengesProgress,
  isChallengeApproved,
  status,
  files
} from './state.js';
import {frame, validate} from './runner.js';
import {
  exportLabInstructions,
  exportChallengePdf,
  exportLabConsolidatedPdf,
  save
} from './export.js';

const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const esc = value =>
  String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
const number = lab => String(lab.id).padStart(2, '0');
const labels = {html: 'HTML', css: 'CSS', js: 'JavaScript'};
const languages = {html, css, js: javascript};

let previewObserver;
let state = empty();
let page = 'catalog';
let activeLab;
let workMode = 'learn'; // 'learn' | 'experiment' | 'challenges' | 'deliveries'
let activeExpIndex = 0;
let expParams = {};
let activeChallengeIndex = 0;
let currentFile = 'html';
let viewport = 768;
let mobilePane = 'code';
let editor;
let preview;
let timer;
let toastTimer;
let consoleLines = [];

try {
  const previous = localStorage.getItem(key);
  if (previous) state = load(previous);
} catch {
  toast('O progresso armazenado não pôde ser recuperado.');
}

function toast(message) {
  notice.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { notice.textContent = ''; }, 4200);
}

function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    toast('O navegador não conseguiu gravar. Exporte um backup para guardar o progresso.');
    return false;
  }
}

function record(text) {
  state.history.unshift({text, at: new Date().toISOString()});
  state.history = state.history.slice(0, 100);
  persist();
}

function getExperiments(lab) {
  return labExperiments[lab.id] || [];
}

function getChallenges(lab) {
  return labChallenges[lab.id] || [];
}

function activeExperiment() {
  const list = getExperiments(activeLab);
  return list[activeExpIndex] || list[0];
}

function activeChallenge() {
  const list = getChallenges(activeLab);
  return list[activeChallengeIndex] || list[0];
}

function resetExpParams() {
  const exp = activeExperiment();
  expParams = exp ? {...exp.defaultParams} : {};
  if (exp?.defaultParams?.viewport) {
    viewport = exp.defaultParams.viewport;
  }
}

function markExperimentExplored(exp) {
  if (!activeLab || !exp) return;
  const work = state.work[activeLab.id];
  if (!work) return;
  work.explored ??= [];
  if (!work.explored.includes(exp.id)) {
    work.explored.push(exp.id);
    record(`LAB ${number(activeLab)} · Experimento explorado: ${exp.concept}`);
  }
}

function navigate(destination, lab) {
  page = destination;
  activeLab = lab;
  workMode = 'learn';
  activeExpIndex = 0;
  activeChallengeIndex = 0;
  consoleLines = [];
  if (lab) {
    resetExpParams();
    const ch = getChallenges(lab)[0];
    currentFile = ch?.file || 'html';
    viewport = lab.id === 4 ? 375 : 768;
  }
  render();
  window.scrollTo(0, 0);
  document.querySelector('#main')?.focus({preventScroll: true});
}

function button(label, action, className = 'secondary', extra = '') {
  return `<button type="button" class="${className}" data-action="${action}" ${extra}>${label}</button>`;
}

function meter(value, labelText = 'Progresso') {
  return `<progress max="100" value="${value}" aria-label="${esc(labelText)}">${value}%</progress>`;
}

function card(lab) {
  const work = state.work[lab.id];
  const exps = getExperiments(lab);
  const chs = getChallenges(lab);
  const expPct = experimentProgress(work, exps);
  const chPct = challengesProgress(work, chs);
  return `<article class="lab-card">
    <div class="card-top"><span class="lab-number">LAB ${number(lab)}</span><span class="tag">${status(work)}</span></div>
    <h2>${lab.title}</h2>
    <p>${lab.objective}</p>
    <small><strong>Conteúdos</strong> · ${lab.concepts}</small>
    <div class="card-meta"><span>${lab.level}</span><span>${lab.minutes} min</span></div>
    <div class="meter-label"><span>Práticas em sala</span><strong>${expPct}%</strong></div>${meter(expPct, 'Práticas em sala')}
    <div class="meter-label" style="margin-top:6px;"><span>Desafios em casa</span><strong>${chPct}%</strong></div>${meter(chPct, 'Desafios em casa')}
    ${button(work ? 'Abrir laboratório →' : 'Iniciar laboratório →', 'lab', 'card-link', `data-id="${lab.id}"`)}
  </article>`;
}

function shell(content) {
  const links = [['catalog', 'Laboratórios'], ['deliveries', 'Entregas'], ['settings', 'Configurações']];
  app.innerHTML = `<header class="topbar">
    <a class="brand" href="#" data-action="catalog"><span>FrontLab</span></a>
    <div class="header-right">
      <span class="institution">Universidade Estadual da Paraíba</span>
      ${button(state.theme === 'dark' ? 'Tema claro' : 'Tema escuro', 'theme', 'theme')}
    </div>
  </header>
  <div class="layout">
    <aside class="sidebar">
      <nav aria-label="Navegação principal">
        ${links.map(([id, label]) => `<button data-action="${id}" ${page === id ? 'aria-current="page"' : ''}>${label}</button>`).join('')}
      </nav>
      <section class="account">
        ${state.profile
          ? `<div><strong>${esc(state.profile.name)}</strong><small>Turma da ${state.profile.shift.toLowerCase()}</small></div>`
          : `<div><strong>Área do estudante</strong><small>Manhã e noite</small></div>`}
      </section>
    </aside>
    <main id="main" tabindex="-1">${content}</main>
  </div>`;
}

function catalog() {
  return `<h1>Laboratórios de front-end</h1>
    <p>Aqui você aprende <strong>vendo funcionando e desmontando aos poucos</strong>. Primeiro observe a página pronta, depois clique nos botões para tirar ou mudar uma parte e veja o que acontece.</p>
    <div class="cards">${labs.map(card).join('')}</div>`;
}

function identification(required) {
  return `<form id="profile-form" class="profile-form">
    <label>Nome completo<input name="name" autocomplete="name" required maxlength="120" value="${esc(state.profile?.name)}"></label>
    <label>Matrícula<input name="registration" required maxlength="40" value="${esc(state.profile?.registration)}"></label>
    <label>Turma<select name="shift" required><option value="">Selecione</option>${['Manhã', 'Noite'].map(shift => `<option ${state.profile?.shift === shift ? 'selected' : ''}>${shift}</option>`).join('')}</select></label>
    <button class="primary">${required ? 'Acessar laboratórios' : 'Salvar identificação'}</button>
  </form>`;
}

function settings() {
  return `<div class="section-heading"><div><h1>Configurações</h1><p>Gerencie seus dados e seu progresso local.</p></div></div>
    <section class="panel"><h2>Identificação do estudante</h2>${identification(false)}</section>
    <section class="panel"><h2>Backup do progresso</h2>
      <p>Seus dados ficam neste navegador. Exporte um backup para continuar em outro computador.</p>
      <div class="actions">${button('Exportar backup', 'backup')}${button('Importar backup', 'restore-backup')}${button('Excluir meus dados', 'clear', 'danger')}</div>
      <input type="file" id="backup-file" accept=".json,application/json" hidden>
    </section>`;
}

function deliveriesPage() {
  const started = labs.filter(l => state.work[l.id]);
  return `<h1>Entregas</h1>
    <p>Acompanhe separadamente suas práticas em sala e seus desafios em casa. Abra o laboratório para gerar o PDF individual de cada desafio ou o relatório consolidado.</p>
    ${started.length
      ? `<div class="cards">${started.map(l => card(l)).join('')}</div>`
      : '<section class="panel"><h2>Nenhum laboratório iniciado</h2><p>Escolha um laboratório para começar a experimentar.</p>' + button('Ver laboratórios', 'catalog', 'primary') + '</section>'}`;
}

/* ============================================================================
 * Area 1: Aprender (Ensino)
 * ============================================================================ */
function renderLearnArea(lab) {
  const concepts = teachByLab[lab.id] || [];
  return `<section class="panel" style="margin-top:0;">
    <h2>1. Aprender — Fundamentos do laboratório</h2>
    <p>${esc(lab.lesson)}</p>
    <div class="teach-grid">
      ${concepts.map(c => `
        <article class="teach-card">
          <h3>${esc(c.name)}</h3>
          <dl class="teach-dl">
            <dt>O que é</dt><dd>${esc(c.what)}</dd>
            <dt>Para que serve</dt><dd>${esc(c.why)}</dd>
            <dt>Como aparece no código</dt><dd><pre class="teach-code"><code>${esc(c.code)}</code></pre></dd>
            <dt>Comportamento produzido</dt><dd>${esc(c.behavior)}</dd>
            <dt>Quando é removido</dt><dd>${esc(c.removed)}</dd>
            <dt>Como restaurar</dt><dd>${esc(c.restore)}</dd>
          </dl>
          <div class="actions">
            ${button('Experimentar este conceito →', 'jump-exp', 'primary', `data-exp="${esc(c.experimentId)}"`)}
          </div>
        </article>
      `).join('')}
    </div>
  </section>`;
}

/* ============================================================================
 * Area 2: Experimentar (Prática interativa automatizada em sala)
 * ============================================================================ */
function renderControl(ctrl) {
  const val = expParams[ctrl.key];
  if (ctrl.type === 'buttons') {
    return `<div class="exp-control">
      <span class="exp-ctrl-label">${esc(ctrl.label)}</span>
      <div class="actions">
        ${ctrl.options.map(opt => {
          const active = String(val) === String(opt.value);
          return `<button type="button" class="${active ? 'primary' : 'secondary'}" data-action="exp-set" data-key="${esc(ctrl.key)}" data-val="${esc(String(opt.value))}" data-type="${typeof opt.value}">${esc(opt.label)}</button>`;
        }).join('')}
      </div>
    </div>`;
  }
  if (ctrl.type === 'range') {
    return `<div class="exp-control">
      <label class="exp-ctrl-label">${esc(ctrl.label)}: <strong>${esc(val)}${esc(ctrl.unit || '')}</strong>
        <input type="range" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step || 1}" value="${esc(val)}" data-exp-input="${esc(ctrl.key)}" data-type="number">
      </label>
    </div>`;
  }
  if (ctrl.type === 'color') {
    return `<div class="exp-control">
      <label class="exp-ctrl-label">${esc(ctrl.label)}
        <input type="color" value="${esc(val)}" data-exp-input="${esc(ctrl.key)}" data-type="string" style="height:38px;padding:2px;">
      </label>
    </div>`;
  }
  if (ctrl.type === 'select') {
    return `<div class="exp-control">
      <label class="exp-ctrl-label">${esc(ctrl.label)}
        <select data-exp-input="${esc(ctrl.key)}" data-type="string">
          ${ctrl.options.map(opt => `<option value="${esc(opt.value)}" ${String(val) === String(opt.value) ? 'selected' : ''}>${esc(opt.label)}</option>`).join('')}
        </select>
      </label>
    </div>`;
  }
  return '';
}

function renderBoxModelDiagram(p) {
  return `<div class="box-model-viz" aria-label="Representação visual do Box Model">
    <div class="bm-margin"><span>margin: ${p.margin}px</span>
      <div class="bm-border"><span>border: ${p.borderWidth}px</span>
        <div class="bm-padding"><span>padding: ${p.padding}px</span>
          <div class="bm-content">Conteúdo</div>
        </div>
      </div>
    </div>
  </div>`;
}

function renderExperimentArea(lab, work) {
  const list = getExperiments(lab);
  const exp = activeExperiment();
  if (!exp) return '<section class="panel"><p>Nenhum experimento disponível.</p></section>';

  const exploredSet = new Set(work.explored || []);
  const originalBuild = exp.build(exp.defaultParams);
  const currentBuild = exp.build(expParams);
  const fileKey = exp.file || 'html';

  return `<div class="exp-tabs" role="tablist" aria-label="Microexperimentos do laboratório">
      ${list.map((item, idx) => `
        <button type="button" class="stage ${idx === activeExpIndex ? 'active-pill' : ''}" data-action="select-exp" data-index="${idx}" aria-pressed="${idx === activeExpIndex}">
          ${exploredSet.has(item.id) ? '✓ ' : ''}${idx + 1}. ${esc(item.concept.split('(')[0].trim())}
        </button>
      `).join('')}
    </div>
    <div class="workbench exp-workbench">
      <section class="lab-panel exp-left" aria-label="Experimento e Código">
        <div class="panel-top">
          <strong>Experimento ${activeExpIndex + 1} de ${list.length}</strong>
          ${button('Restaurar estado original', 'exp-reset', 'secondary')}
        </div>
        <div class="exp-body">
          <div class="exp-meta-block">
            <p><strong>Conceito:</strong> ${esc(exp.concept)}</p>
            <p><strong>Entenda:</strong> ${esc(exp.understand)}</p>
          </div>
          <div class="exp-controls-box">
            <h3>1. Clique para testar (muda o código e a tela sozinho)</h3>
            ${exp.controls.map(renderControl).join('')}
          </div>
          ${exp.showBoxModel ? renderBoxModelDiagram(expParams) : ''}
          <div class="exp-feedback-box">
            <p><strong>O que aconteceu agora:</strong> ${esc(currentBuild.happened)}</p>
            <p><strong>Teste na tela ao lado:</strong> ${esc(currentBuild.testYourself)}</p>
          </div>
          <div class="exp-code-box">
            <h3>2. Veja o que mudou no código (${labels[fileKey]})</h3>
            ${renderCodeDiff(originalBuild[fileKey], currentBuild[fileKey], labels[fileKey])}
          </div>
        </div>
      </section>
      <section class="lab-panel result" aria-label="Prévia ao vivo">
        <div class="panel-top">
          <strong>3. Veja o resultado na tela (atualiza sozinho)</strong>
          <label><span class="sr-only">Largura da visualização</span>
            <select id="viewport">
              <option value="1024" ${viewport === 1024 ? 'selected' : ''}>Desktop · 1024 px</option>
              <option value="768" ${viewport === 768 ? 'selected' : ''}>Tablet · 768 px</option>
              <option value="375" ${viewport === 375 ? 'selected' : ''}>Celular · 375 px</option>
            </select>
          </label>
        </div>
        <div id="preview" tabindex="0" aria-label="Visualização com rolagem"></div>
        <details class="console"><summary>Console do JavaScript</summary><pre id="console-output" aria-live="polite"></pre>${button('Limpar', 'clear-console', 'text-button')}</details>
      </section>
    </div>`;
}

/* ============================================================================
 * Area 3: Desafios individuais para casa
 * ============================================================================ */
function renderChallengesArea(lab, work) {
  const list = getChallenges(lab);
  const ch = activeChallenge();
  if (!ch) return '<section class="panel"><p>Nenhum desafio disponível.</p></section>';

  const chWork = ensureChallengeWork(work, ch);
  const approvedCount = (chWork.results || []).filter(r => r.status === 'Aprovado').length;
  const pct = Math.round((100 * approvedCount) / ch.checks.length);

  return `<div class="exp-tabs" aria-label="Desafios do laboratório">
      ${list.map((item, idx) => {
        const cw = work.challenges?.[item.id];
        const done = isChallengeApproved(cw, item);
        return `<button type="button" class="stage" data-action="select-challenge" data-index="${idx}" aria-pressed="${idx === activeChallengeIndex}">
          ${done ? '✓ ' : ''}${esc(item.title)}
        </button>`;
      }).join('')}
    </div>
    <section class="lab-instructions" id="lab-instructions" tabindex="-1">
      <h2>${esc(ch.title)}</h2>
      <p><strong>Objetivo:</strong> ${esc(ch.objective)}</p>
      <p><strong>Referência da prática em sala:</strong> ${esc(ch.experimentRef)}</p>
      <p>${esc(ch.instruction)}</p>
      <h3>O que o botão Validar confere</h3>
      <ol class="criteria">${ch.checks.map(c => `<li>${esc(c.title)}</li>`).join('')}</ol>
      <details ${chWork.hints ? 'open' : ''}>
        <summary>Dicas progressivas</summary>
        ${ch.hints.slice(0, chWork.hints).map((hint, i) => `<div class="hint"><strong>Dica ${i + 1}</strong><p>${esc(hint)}</p></div>`).join('')}
        ${chWork.hints < 3 ? button('Mostrar dica ' + (chWork.hints + 1), 'ch-hint') : ''}
      </details>
    </section>
    <div class="mobile-panes" aria-label="Painéis">${[['code', 'Editor'], ['result', 'Resultado']].map(([id, label]) => button(label, 'pane', 'stage', `data-pane="${id}" aria-pressed="${mobilePane === id}"`)).join('')}</div>
    <div class="workbench" data-pane="${mobilePane}">
      <section class="lab-panel code" aria-label="Editor">
        <div class="panel-top"><strong>Seu código (edição manual)</strong>${button('Tela cheia', 'fullscreen', 'text-button')}</div>
        <div class="file-tabs" aria-label="Arquivos">${files.map(f => button(labels[f], 'file', 'stage', `data-file="${f}" aria-pressed="${currentFile === f}"`)).join('')}</div>
        <div id="editor"></div>
        <div class="actions work-actions">
          ${button('Executar', 'run', 'secondary')}
          ${button('Validar', 'validate-challenge', 'primary')}
          ${button('Restaurar código original', 'reset-challenge', 'text-button')}
        </div>
        <small class="autosave">Suas alterações neste desafio são salvas automaticamente no navegador.</small>
      </section>
      <section class="lab-panel result" aria-label="Visualização e validação">
        <div class="panel-top">
          <strong>Prévia da página</strong>
          <label><span class="sr-only">Largura da visualização</span>
            <select id="viewport">
              <option value="1024" ${viewport === 1024 ? 'selected' : ''}>Desktop · 1024 px</option>
              <option value="768" ${viewport === 768 ? 'selected' : ''}>Tablet · 768 px</option>
              <option value="375" ${viewport === 375 ? 'selected' : ''}>Celular · 375 px</option>
            </select>
          </label>
        </div>
        <div id="preview" tabindex="0" aria-label="Visualização com rolagem"></div>
        <details class="console"><summary>Console do JavaScript</summary><pre id="console-output" aria-live="polite"></pre>${button('Limpar', 'clear-console', 'text-button')}</details>
        <section class="validation" tabindex="-1">
          <h3>Resultado da validação <span id="score">${pct}%</span></h3>
          <div id="checks">${challengeResultList(ch, chWork)}</div>
        </section>
      </section>
    </div>
    <section class="panel submission" id="entrega-desafio" tabindex="-1">
      <h2>Entregar este desafio individualmente</h2>
      <p>Responda à pergunta abaixo com suas palavras e gere o PDF individual para enviar à professora.</p>
      <form id="challenge-submission-form">
        <label>${esc(ch.question)}
          <textarea name="ch-answer" rows="3" required placeholder="Escreva sua resposta com base no que você observou...">${esc(chWork.answer)}</textarea>
        </label>
        <div class="actions" style="margin-top:12px;">
          <button class="primary" type="submit">${chWork.submitted ? 'Gerar PDF do desafio novamente' : 'Concluir e gerar PDF do desafio'}</button>
        </div>
      </form>
    </section>`;
}

function challengeResultList(ch, chWork) {
  return `<ul>${ch.checks.map((checkItem, i) => {
    const value = chWork.results?.[i]?.status ?? 'Pendente';
    return `<li><span class="result-state" data-state="${value}">${value}</span><strong>${esc(checkItem.title)}</strong><small>${esc(checkItem.help)}</small></li>`;
  }).join('')}</ul>`;
}

/* ============================================================================
 * Area 4: Entregas (Individual + Consolidado do Laboratório)
 * ============================================================================ */
function renderDeliveriesArea(lab, work) {
  const exps = getExperiments(lab);
  const chs = getChallenges(lab);
  const expPct = experimentProgress(work, exps);
  const chPct = challengesProgress(work, chs);

  return `<section class="panel" style="margin-top:0;">
    <h2>4. Entregas do LAB ${number(lab)}</h2>
    <p>Quando terminar os desafios deste laboratório, clique em <strong>Baixar PDF do Laboratório</strong> abaixo e envie o arquivo na tarefa correspondente do <strong>Google Classroom</strong>. O PDF já reúne todas as suas respostas e códigos deste laboratório.</p>
    <div class="actions" style="margin-bottom:16px;">
      ${button('Baixar PDF do Laboratório (enviar no Classroom)', 'download-consolidated-pdf', 'primary')}
      ${button('Baixar roteiro do laboratório (PDF)', 'lab-pdf', 'secondary')}
    </div>
    <div class="progress-split">
      <div class="split-card">
        <strong>Práticas em sala (Microexperimentos)</strong>
        <p>${(work.explored || []).filter(id => exps.some(e => e.id === id)).length} de ${exps.length} experimentos explorados (${expPct}%).</p>
        ${meter(expPct, 'Práticas em sala')}
      </div>
      <div class="split-card">
        <strong>Desafios em casa (Validação e entrega)</strong>
        <p>${chs.filter(c => isChallengeApproved(work.challenges?.[c.id], c)).length} de ${chs.length} desafios validados (${chPct}%).</p>
        ${meter(chPct, 'Desafios em casa')}
      </div>
    </div>
    <h3 style="margin-top:18px;">Itens incluídos no PDF deste laboratório</h3>
    <div class="deliveries-list">
      ${chs.map((ch, idx) => {
        const cw = work.challenges?.[ch.id];
        const approved = isChallengeApproved(cw, ch);
        const hasAnswer = Boolean(cw?.answer?.trim());
        const badge = cw?.submitted ? 'PDF gerado' : approved ? 'Validado' : 'Pendente';
        return `<div class="delivery-row">
          <div>
            <strong>${esc(ch.title)}</strong>
            <small style="display:block;">${esc(ch.objective)}</small>
          </div>
          <div class="actions">
            <span class="tag">${badge}</span>
            ${button('Abrir desafio', 'select-challenge-go', 'secondary', `data-index="${idx}"`)}
            ${hasAnswer ? button('Baixar PDF individual', 'download-ch-pdf', 'secondary', `data-index="${idx}"`) : ''}
          </div>
        </div>`;
      }).join('')}
    </div>
  </section>`;
}

function workspace() {
  const lab = activeLab;
  const work = state.work[lab.id];
  const stages = [
    ['learn', 'Aprender'],
    ['experiment', 'Experimentar'],
    ['challenges', 'Desafios'],
    ['deliveries', 'Entregas']
  ];

  let body = '';
  if (workMode === 'learn') body = renderLearnArea(lab);
  else if (workMode === 'experiment') body = renderExperimentArea(lab, work);
  else if (workMode === 'challenges') body = renderChallengesArea(lab, work);
  else body = renderDeliveriesArea(lab, work);

  return `<div class="breadcrumb">${button('← Laboratórios', 'catalog', 'text-button')}<span>LAB ${number(lab)}</span></div>
    <div class="section-heading lab-heading">
      <div><div class="eyebrow">${lab.level} · ${lab.minutes} min</div><h1>${lab.title}</h1><p>${lab.concepts}</p></div>
      <div class="lab-header-actions"><span class="tag">${status(work)}</span>${button('Baixar roteiro (PDF)', 'lab-pdf')}</div>
    </div>
    <div class="stages" aria-label="Etapas">
      ${stages.map(([id, label], index) => button(`<span class="step-number" aria-hidden="true">${index + 1}.</span> ${label}`, 'stage', 'stage', `data-stage="${id}" aria-pressed="${workMode === id}"`)).join('')}
    </div>
    ${body}`;
}

function workingChallengeCode() {
  const work = state.work[activeLab.id];
  const ch = activeChallenge();
  return ensureChallengeWork(work, ch).code;
}

function currentPreviewCode() {
  if (workMode === 'experiment') {
    const exp = activeExperiment();
    const built = exp.build(expParams);
    return {html: built.html, css: built.css, js: built.js};
  }
  return workingChallengeCode();
}

function render() {
  clearTimeout(timer);
  previewObserver?.disconnect();
  preview?.dispose();
  preview = undefined;
  editor?.destroy();
  editor = undefined;

  document.documentElement.dataset.theme = state.theme;
  const views = {catalog, deliveries: deliveriesPage, settings, lab: workspace};
  shell(views[page]());

  if (!state.profile && page === 'catalog') {
    app.insertAdjacentHTML('beforeend', `<dialog id="onboarding" aria-labelledby="onboarding-title">
      <h2 id="onboarding-title">Identificação do estudante</h2>
      <p>Seu nome, matrícula e turma serão incluídos nas entregas em PDF. Os dados ficam salvos apenas no seu navegador.</p>
      ${identification(true)}
      <div class="actions"><button data-action="settings" class="text-button">Recuperar um backup</button></div>
    </dialog>`);
    document.querySelector('#onboarding').showModal();
  }

  if (page === 'lab') {
    if (workMode === 'challenges') mountEditor();
    if (workMode === 'experiment' || workMode === 'challenges') {
      runPreview();
      refreshConsole();
    }
  }
}

function mountEditor() {
  editor?.destroy();
  const file = currentFile;
  const codeObj = workingChallengeCode();
  editor = new EditorView({
    parent: document.querySelector('#editor'),
    state: EditorState.create({
      doc: codeObj[file],
      extensions: [
        basicSetup,
        languages[file](),
        keymap.of([indentWithTab]),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({'aria-label': 'Código ' + labels[file]}),
        ...(state.theme === 'dark' ? [oneDark] : []),
        EditorView.updateListener.of(update => {
          if (!update.docChanged) return;
          codeObj[file] = update.state.doc.toString();
          const chWork = ensureChallengeWork(state.work[activeLab.id], activeChallenge());
          chWork.submitted = false;
          chWork.results = [];
          persist();
          clearTimeout(timer);
          timer = setTimeout(runPreview, 430);
        })
      ]
    })
  });
}

function refreshConsole() {
  const logEl = document.querySelector('#console-output');
  if (logEl) logEl.textContent = consoleLines.join('\n') || 'Nenhuma mensagem.';
}

function log(entry) {
  if (!entry || typeof entry.message !== 'string') return;
  const consoleEl = document.querySelector('.console');
  if (entry.level === 'error' && consoleEl) consoleEl.open = true;
  consoleLines.push('[' + String(entry.level).slice(0, 12) + '] ' + entry.message.slice(0, 2000));
  if (consoleLines.length > 40) consoleLines.shift();
  refreshConsole();
}

function runPreview() {
  if (page !== 'lab' || (workMode !== 'experiment' && workMode !== 'challenges')) return;
  preview?.dispose();
  consoleLines = [];
  refreshConsole();
  const code = currentPreviewCode();
  preview = frame(code, 'Prévia da aplicação do laboratório', viewport, null, ({type, data}) => {
    if (type === 'console') log(data);
  });
  const surface = document.querySelector('#preview');
  if (!surface) return;
  surface.replaceChildren(preview.iframe);
  previewObserver?.disconnect();
  previewObserver = new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (width) preview.iframe.style.zoom = Math.min(1, width / viewport);
  });
  previewObserver.observe(surface);
}

function showPane(pane) {
  mobilePane = pane;
  const wb = document.querySelector('.workbench');
  if (wb) wb.dataset.pane = pane;
  app.querySelectorAll('[data-action="pane"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
}

async function runChallengeValidation(target) {
  const lab = activeLab;
  const work = state.work[lab.id];
  const ch = activeChallenge();
  const chWork = ensureChallengeWork(work, ch);
  const code = {...chWork.code};
  target.disabled = true;
  target.textContent = 'Validando…';
  try {
    const widths = [4, 12].includes(lab.id) ? [375, 1024] : [Math.max(viewport, lab.id === 3 ? 768 : 375)];
    const results = await Promise.all(widths.map(width => validate(code, ch.checks, width, entry => {
      if (activeLab === lab && page === 'lab' && workMode === 'challenges') log(entry);
    })));
    if (state.work[lab.id] !== work) return;
    chWork.attempts++;
    if (files.every(f => code[f] === chWork.code[f])) {
      chWork.submitted = false;
      chWork.results = results[0].map((item, i) => ({
        ...item,
        status: results.some(r => r[i].status === 'Erro de execução')
          ? 'Erro de execução'
          : results.every(r => r[i].status === 'Aprovado')
            ? 'Aprovado'
            : 'Reprovado'
      }));
      const approved = chWork.results.filter(r => r.status === 'Aprovado').length;
      record(`LAB ${number(lab)} · ${ch.title} · ${approved}/${ch.checks.length} critérios`);
      if (activeLab === lab && page === 'lab' && workMode === 'challenges') {
        document.querySelector('#checks').innerHTML = challengeResultList(ch, chWork);
        document.querySelector('#score').textContent = Math.round((100 * approved) / ch.checks.length) + '%';
        showPane('result');
        toast('Validação concluída. Confira os critérios.');
      }
    } else {
      persist();
      toast('O código foi editado durante a validação. Tente novamente.');
    }
  } finally {
    target.disabled = false;
    target.textContent = 'Validar';
  }
}

function updateExperimentLive(keyName, rawVal, valType) {
  const exp = activeExperiment();
  if (!exp) return;
  let parsed = rawVal;
  if (valType === 'boolean') parsed = rawVal === 'true';
  else if (valType === 'number') parsed = Number(rawVal);
  expParams[keyName] = parsed;
  if (keyName === 'viewport') viewport = parsed;
  markExperimentExplored(exp);
  persist();
  render();
}

app.addEventListener('click', async event => {
  const target = event.target.closest('[data-action]');
  if (!target || target.disabled) return;
  event.preventDefault();
  const action = target.dataset.action;
  const work = activeLab && state.work[activeLab.id];

  if (['catalog', 'deliveries', 'settings'].includes(action)) {
    navigate(action);
    return;
  }

  switch (action) {
    case 'theme':
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      persist();
      render();
      break;

    case 'lab': {
      if (!state.profile) { navigate('catalog'); break; }
      const lab = labs[Number(target.dataset.id) - 1];
      if (!state.work[lab.id]) {
        state.work[lab.id] = fresh(lab);
        record(`LAB ${number(lab)} · Laboratório iniciado`);
      }
      navigate('lab', lab);
      break;
    }

    case 'stage':
      workMode = target.dataset.stage;
      mobilePane = 'code';
      if (workMode === 'experiment') resetExpParams();
      if (workMode === 'challenges') currentFile = activeChallenge()?.file || 'html';
      render();
      break;

    case 'jump-exp': {
      const exps = getExperiments(activeLab);
      const found = exps.findIndex(e => e.id === target.dataset.exp);
      activeExpIndex = found >= 0 ? found : 0;
      workMode = 'experiment';
      resetExpParams();
      render();
      break;
    }

    case 'select-exp':
      activeExpIndex = Number(target.dataset.index);
      resetExpParams();
      render();
      break;

    case 'exp-set':
      updateExperimentLive(target.dataset.key, target.dataset.val, target.dataset.type);
      break;

    case 'exp-reset':
      resetExpParams();
      render();
      toast('Experimento restaurado ao estado original.');
      break;

    case 'select-challenge':
      activeChallengeIndex = Number(target.dataset.index);
      currentFile = activeChallenge()?.file || 'html';
      mobilePane = 'code';
      render();
      break;

    case 'select-challenge-go':
      activeChallengeIndex = Number(target.dataset.index);
      workMode = 'challenges';
      currentFile = activeChallenge()?.file || 'html';
      mobilePane = 'code';
      render();
      break;

    case 'pane':
      showPane(target.dataset.pane);
      break;

    case 'file':
      currentFile = target.dataset.file;
      mountEditor();
      editor.focus();
      app.querySelectorAll('[data-action="file"]').forEach(b => b.setAttribute('aria-pressed', String(b === target)));
      break;

    case 'run':
      runPreview();
      showPane('result');
      document.querySelector('#preview')?.scrollIntoView({block: 'nearest'});
      break;

    case 'clear-console':
      consoleLines = [];
      refreshConsole();
      break;

    case 'validate-challenge':
      await runChallengeValidation(target);
      break;

    case 'ch-hint': {
      const cw = ensureChallengeWork(work, activeChallenge());
      cw.hints = Math.min(3, cw.hints + 1);
      persist();
      render();
      break;
    }

    case 'reset-challenge':
      if (confirm('Restaurar o código inicial deste desafio?')) {
        const ch = activeChallenge();
        work.challenges[ch.id] = {...ensureChallengeWork(work, ch), code: {...ch.starter}, results: [], submitted: false};
        persist();
        render();
        toast('Código original do desafio restaurado.');
      }
      break;

    case 'fullscreen':
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.querySelector('.workbench').requestFullscreen();
      } catch {
        toast('A tela cheia está indisponível neste navegador.');
      }
      break;

    case 'backup':
      save(new Blob([JSON.stringify(state, null, 2)], {type: 'application/json'}), 'Laboratorios_backup.json');
      toast('Backup preparado.');
      break;

    case 'restore-backup':
      document.querySelector('#backup-file').click();
      break;

    case 'clear':
      if (confirm('Excluir identificação, rascunhos e todo o histórico deste navegador?')) {
        state = empty();
        persist();
        navigate('catalog');
        toast('Dados locais removidos.');
      }
      break;

    case 'lab-pdf': {
      target.disabled = true;
      try {
        await exportLabInstructions(activeLab, getExperiments(activeLab), getChallenges(activeLab));
        toast('Roteiro em PDF gerado.');
      } catch {
        toast('Não foi possível gerar o PDF.');
      } finally {
        target.disabled = false;
      }
      break;
    }

    case 'download-ch-pdf': {
      const ch = getChallenges(activeLab)[Number(target.dataset.index)];
      const cw = ensureChallengeWork(work, ch);
      target.disabled = true;
      try {
        await exportChallengePdf(activeLab, ch, {...state.profile}, structuredClone(cw));
        toast('PDF individual do desafio gerado.');
      } catch {
        toast('Não foi possível gerar o PDF do desafio.');
      } finally {
        target.disabled = false;
      }
      break;
    }

    case 'download-consolidated-pdf': {
      target.disabled = true;
      try {
        await exportLabConsolidatedPdf(activeLab, {...state.profile}, structuredClone(work), getChallenges(activeLab), getExperiments(activeLab));
        toast('Relatório consolidado do laboratório gerado.');
      } catch {
        toast('Não foi possível gerar o relatório consolidado.');
      } finally {
        target.disabled = false;
      }
      break;
    }
  }
});

app.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = new FormData(event.target);

  if (event.target.id === 'profile-form') {
    const name = fields.get('name').trim();
    const registration = fields.get('registration').trim();
    if (!name || !registration) {
      toast('Preencha seu nome e sua matrícula.');
      return;
    }
    state.profile = {name, registration, shift: fields.get('shift')};
    persist();
    navigate(page === 'settings' ? 'settings' : 'catalog');
    toast('Identificação salva.');
    return;
  }

  if (event.target.id === 'challenge-submission-form') {
    const ch = activeChallenge();
    const cw = ensureChallengeWork(state.work[activeLab.id], ch);
    const answer = String(fields.get('ch-answer') || '').trim();
    if (!answer) {
      toast('Escreva sua resposta antes de gerar o PDF.');
      return;
    }
    cw.answer = answer;
    cw.submitted = true;
    cw.submittedAt = new Date().toISOString();
    record(`LAB ${number(activeLab)} · ${ch.title} entregue em PDF`);
    persist();
    await exportChallengePdf(activeLab, ch, {...state.profile}, structuredClone(cw));
    render();
    toast('PDF individual gerado! Envie à professora pelo ambiente acadêmico.');
  }
});

app.addEventListener('input', event => {
  if (event.target.dataset.expInput) {
    updateExperimentLive(event.target.dataset.expInput, event.target.value, event.target.dataset.type);
    return;
  }
  if (event.target.name === 'ch-answer' && activeLab) {
    const cw = ensureChallengeWork(state.work[activeLab.id], activeChallenge());
    cw.answer = event.target.value;
    persist();
  }
});

app.addEventListener('change', async event => {
  if (event.target.dataset.expInput) {
    updateExperimentLive(event.target.dataset.expInput, event.target.value, event.target.dataset.type);
    return;
  }
  if (event.target.id === 'viewport') {
    viewport = Number(event.target.value);
    runPreview();
    return;
  }
  if (event.target.id !== 'backup-file') return;
  const file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error('Backup acima de 10 MB.');
    const imported = load(await file.text());
    if (confirm('Substituir os dados atuais pelos dados deste backup?')) {
      state = imported;
      persist();
      navigate('catalog');
      toast('Backup importado.');
    }
  } catch (error) {
    toast('Falha ao importar. ' + error.message);
  }
  event.target.value = '';
});

render();
