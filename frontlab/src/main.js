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
import {practice} from './practice.js';
import {key,empty,load,activity,fresh,progress,status,prompts,files} from './state.js';
import {frame,validate} from './runner.js';
import {exportLabInstructions,exportProject,save} from './export.js';

const app=document.querySelector('#app');
const notice=document.querySelector('#notice');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=lab=>String(lab.id).padStart(2,'0');
const date=value=>new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const labels={html:'HTML',css:'CSS',js:'JavaScript'};
const languages={html,css,js:javascript};
let previewObserver;
let state=empty(), page='catalog', activeLab, editor, preview, timer, toastTimer, workMode='learn', currentFile='html', viewport=375, mobilePane='code', exampleCode, practiceFeedback, consoleLines=[];
try {const previous=localStorage.getItem(key);if(previous)state=load(previous);}catch{toast('O progresso armazenado não pôde ser recuperado.');}

function toast(message){notice.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{notice.textContent='';},4200);}
function persist(){
  try {localStorage.setItem(key,JSON.stringify(state));return true;}
  catch {toast('O navegador não conseguiu gravar. Exporte um backup para guardar o progresso.');return false;}
}
function record(text){
  state.history.unshift({text,at:new Date().toISOString()});
  state.history=state.history.slice(0,100);
  persist();
}
function navigate(destination,lab){
  page=destination;activeLab=lab;workMode=lab && !state.work[lab.id]?.attempts && files.every(file=>state.work[lab.id]?.code[file]===lab.starter[file])?'learn':'challenge';currentFile='html';mobilePane='code';practiceFeedback=undefined;exampleCode=lab?{html:lab.example,css:'',js:''}:undefined;consoleLines=[];
  render();window.scrollTo(0,0);document.querySelector('#main')?.focus({preventScroll:true});
}
function button(label, action, className='secondary', extra=''){
  return `<button type="button" class="${className}" data-action="${action}" ${extra}>${label}</button>`;
}
function meter(value){return `<progress max="100" value="${value}" aria-label="Critérios atendidos">${value}%</progress>`;}
function card(lab){
  const work=state.work[lab.id];
  const amount=progress(work,lab);
  return `<article class="lab-card"><div class="card-top"><span class="lab-number">LAB ${number(lab)}</span><span class="tag">${status(work)}</span></div>
    <h2>${lab.title}</h2><p>${lab.objective}</p><small><strong>Conteúdos</strong> · ${lab.concepts}</small>
    <div class="card-meta"><span>${lab.level}</span><span>${lab.minutes} min</span></div>
    <div class="meter-label"><span>Critérios atendidos</span><strong>${amount}%</strong></div>${meter(amount)}
    ${button(work?'Abrir laboratório →':'Iniciar laboratório →','lab','card-link',`data-id="${lab.id}"`)}</article>`;
}
function shell(content){
  const links=[['catalog','Laboratórios'],['deliveries','Entregas'],['settings','Configurações']];
  app.innerHTML=`<header class="topbar"><a class="brand" href="#" data-action="catalog"><span>Turmas de LAB</span></a><div class="header-right"><span class="institution">Universidade Estadual da Paraíba</span>${button(state.theme==='dark'?'Tema claro':'Tema escuro','theme','theme')}</div></header>
  <div class="layout"><aside class="sidebar"><nav aria-label="Navegação principal">${links.map(([id,label])=>`<button data-action="${id}" ${page===id?'aria-current="page"':''}>${label}</button>`).join('')}</nav>
  <section class="account">${state.profile?`<div><strong>${esc(state.profile.name)}</strong><small>Turma da ${state.profile.shift.toLowerCase()}</small></div>`:`<div><strong>Área do estudante</strong><small>Manhã e noite</small></div>`}</section></aside>
  <main id="main" tabindex="-1">${content}</main></div>`;
}
function catalog(){
  return `<h1>Laboratórios de front-end</h1>
    <p>Escolha a atividade indicada pela professora. Em cada laboratório, estude o exemplo, tente a prática e resolva o desafio para gerar seu PDF.</p>
    <div class="cards">${labs.map(card).join('')}</div>`;
}
function identification(required){
  return `<form id="profile-form" class="profile-form"><label>Nome completo<input name="name" autocomplete="name" required maxlength="120" value="${esc(state.profile?.name)}"></label>
    <label>Matrícula<input name="registration" required maxlength="40" value="${esc(state.profile?.registration)}"></label>
    <label>Turma<select name="shift" required><option value="">Selecione</option>${['Manhã','Noite'].map(shift=>`<option ${state.profile?.shift===shift?'selected':''}>${shift}</option>`).join('')}</select></label>
    <button class="primary">${required?'Acessar laboratórios':'Salvar identificação'}</button></form>`;
}
function settings(){
  return `<div class="section-heading"><div><h1>Configurações</h1><p>Gerencie seus dados e seu progresso local.</p></div></div>
    <section class="panel"><h2>Identificação do estudante</h2>${identification(false)}</section>
    <section class="panel"><h2>Backup do progresso</h2><p>Seus dados ficam neste navegador. Exporte um backup para continuar em outro computador. Importe apenas um arquivo seu, pois ele contém sua identificação e seu código.</p>
    <div class="actions">${button('Exportar backup','backup')}${button('Importar backup','restore-backup')}${button('Excluir meus dados','clear','danger')}</div><input type="file" id="backup-file" accept=".json,application/json" hidden></section>`;
}
function deliveries(){
  const started=labs.filter(l=>state.work[l.id]);
  return `<h1>Entregas</h1><p>Abra o laboratório para terminar a atividade ou baixar novamente o PDF. Envie o arquivo à professora pelo ambiente acadêmico.</p>
  ${started.length?`<div class="cards">${started.map(l=>card(l)).join('')}</div>`:'<section class="panel"><h2>Nenhum projeto iniciado</h2><p>Escolha um laboratório para criar seu primeiro rascunho.</p>'+button('Ver laboratórios','catalog','primary')+'</section>'}`;
}
function instructions(lab, work){
  const exercise=practice[lab.id-1];
  if(workMode==='learn') return `<h2>Aprender</h2><p>${lab.lesson}</p>
    <p><strong>Experimente no exemplo.</strong> ${lab.exercise}</p>`;
  if(workMode==='practice') return `<h2>Praticar</h2>
    <ol class="criteria"><li>${exercise.task}</li><li>Antes de executar, diga o que espera que aconteça. Depois confira na prévia e use <strong>Conferir prática</strong> para testar a meta.</li></ol>
    <p><strong>Meta da prática.</strong> ${exercise.expected}</p>
    <details><summary>Por que isso funciona?</summary><p><strong>${exercise.question}</strong></p><p>${exercise.explanation}</p></details>`;
  const variant=activity(state.profile,lab);
  return `<h2>O que fazer no desafio</h2><p>${lab.problem}</p><p>${lab.objective}</p>
    <h3>O que o botão Validar confere</h3><ol class="criteria">${lab.checks.map(c=>`<li>${c.title}</li>`).join('')}</ol>
    <p><strong>Teste antes de entregar.</strong> ${lab.manualTest} Conte no PDF o que esperava e o que aconteceu.</p>
    <details ${work.hints?'open':''}><summary>Dicas para quando precisar</summary>
    ${lab.hints.slice(0,work.hints).map((hint,i)=>`<div class="hint"><strong>Dica ${i+1}</strong><p>${esc(hint)}</p></div>`).join('')}
    ${work.hints<3?button('Mostrar dica '+(work.hints+1),'hint'):''}</details>
    <p class="challenge-id">${esc(variant.code)} · ${esc(variant.company)}</p>`;
}
function workspace(){
  const lab=activeLab, work=state.work[lab.id];
  const challenge=workMode==='challenge';
  return `<div class="breadcrumb">${button('← Laboratórios','catalog','text-button')}<span>LAB ${number(lab)}</span></div>
    <div class="section-heading lab-heading"><div><div class="eyebrow">${lab.level} · ${lab.minutes} min</div><h1>${lab.title}</h1><p>${lab.concepts}</p></div><div class="lab-header-actions"><span class="tag">${status(work)}</span>${button('Baixar PDF do laboratório','lab-pdf')}</div></div>
    <div class="stages" aria-label="Etapas">${[['learn','Aprender'],['practice','Praticar'],['challenge','Desafio profissional']].map(([id,label],index)=>button(`<span class="step-number" aria-hidden="true">${index+1}.</span> ${label}`,'stage','stage',`data-stage="${id}" aria-pressed="${workMode===id}"`)).join('')}</div>
    <section class="lab-instructions" id="lab-instructions" tabindex="-1">${instructions(lab,work)}
      <div class="actions">${button(workMode==='learn'?'Ver o exemplo':'Ir para o editor','go-editor','secondary')}
      ${challenge?button('Ir para a entrega','go-delivery','secondary'):button(workMode==='learn'?'Avançar para a prática':'Abrir o desafio','stage','primary',`data-stage="${workMode==='learn'?'practice':'challenge'}"`)}</div></section>
    <div class="mobile-panes" aria-label="Painéis">${[['code','Editor'],['result','Resultado']].map(([id,label])=>button(label,'pane','stage',`data-pane="${id}" aria-pressed="${mobilePane===id}"`)).join('')}</div>
    <div class="workbench" data-pane="${mobilePane}">
      <section class="lab-panel code" aria-label="Editor"><div class="panel-top"><strong>${challenge?'Seu código':workMode==='practice'?'Código da prática':'Código do exemplo'}</strong>${button('Tela cheia','fullscreen','text-button')}</div>
      <div class="file-tabs" aria-label="Arquivos">${files.map(f=>button(labels[f],'file','stage',`data-file="${f}" aria-pressed="${currentFile===f}"`)).join('')}</div><div id="editor"></div>
      <div class="actions work-actions">${button('Executar','run',challenge?'secondary':'primary')}${challenge?button('Validar','validate','primary'):workMode==='practice'?button('Conferir prática','check-practice','primary'):''}${button('Restaurar código inicial','reset-code','text-button')}</div>${challenge?'<small class="autosave">Seu código é salvo neste navegador enquanto você digita.</small>':''}</section>
      <section class="lab-panel result" aria-label="Visualização e resultados"><div class="panel-top"><strong>Prévia da página</strong><label><span class="sr-only">Largura da visualização</span><select id="viewport"><option value="1024" ${viewport===1024?'selected':''}>Desktop · 1024 px</option><option value="768" ${viewport===768?'selected':''}>Tablet · 768 px</option><option value="375" ${viewport===375?'selected':''}>Celular · 375 px</option></select></label></div>
      <div id="preview" tabindex="0" aria-label="Visualização com rolagem"></div><details class="console"><summary>Console do JavaScript</summary><pre id="console-output" aria-live="polite"></pre>${button('Limpar','clear-console','text-button')}</details>
      ${workMode==='practice'?`<section class="validation" id="practice-feedback" tabindex="-1" aria-live="polite">${practiceResult()}</section>`:''}
      ${challenge?`<section class="validation" tabindex="-1"><h3>Resultado da validação <span id="score">${progress(work,lab)}%</span></h3><div id="checks">${resultList(lab,work)}</div><small>Indicador de requisitos atendidos. A nota final é atribuída pela professora.</small></section>`:''}</section>
    </div>
    ${challenge?`<section class="panel submission" id="entrega-pdf" tabindex="-1"><h2>Entregar em PDF</h2><p>Responda às seis perguntas e clique em <strong>Finalizar e baixar PDF</strong>. Envie esse PDF à professora pelo ambiente acadêmico. Você pode finalizar com critérios pendentes.</p>
    <form id="submission-form"><div class="reflection">${prompts.map((question,i)=>`<label>${i+1}. ${question}<textarea name="answer-${i}" rows="3" required>${esc(work.answers[i])}</textarea></label>`).join('')}</div>
    <div class="actions">${work.submitted?button('Baixar PDF novamente','pdf','primary'):'<button class="primary" type="submit">Finalizar e baixar PDF</button>'}</div>
    <p class="delivery-note" ${work.submitted?'':'hidden'}>Seu PDF está pronto para envio pelo ambiente acadêmico.</p>
    <details class="optional-export" ${work.submitted?'':'hidden'}><summary>Guardar uma cópia do código</summary>${button('Exportar projeto ZIP','zip','secondary',work.submitted?'':'disabled')}</details></form></section>`:''}`;
}
function resultList(lab,work){
  return `<ul>${lab.checks.map((check,i)=>{const value=work.results[i]?.status??'Pendente';return `<li><span class="result-state" data-state="${value}">${value}</span><strong>${check.title}</strong><small>${check.help}</small></li>`;}).join('')}</ul>`;
}
function render(){
  clearTimeout(timer);previewObserver?.disconnect();preview?.dispose();preview=undefined;editor?.destroy();editor=undefined;
  document.documentElement.dataset.theme=state.theme;
  const views={catalog,deliveries,settings,lab:workspace};
  shell(views[page]());
  if(!state.profile && page==='catalog'){
    app.insertAdjacentHTML('beforeend',`<dialog id="onboarding" aria-labelledby="onboarding-title"><h2 id="onboarding-title">Identificação do estudante</h2><p>Seu nome, matrícula e turma serão incluídos nas entregas. Os dados ficam no seu navegador.</p>${identification(true)}<div class="actions"><button data-action="settings" class="text-button">Recuperar um backup</button></div></dialog>`);
    document.querySelector('#onboarding').showModal();
  }
  if(page==='lab'){mountEditor();runPreview();refreshConsole();}
}
function starterPractice(){
  return {html:'',css:'',js:'',...practice[activeLab.id-1].starter};
}
function workingCode(){
  const work=state.work[activeLab.id];
  if(workMode==='challenge')return work.code;
  if(workMode==='practice')return work.practice??=starterPractice();
  return exampleCode;
}
function practiceResult(){
  const exercise=practice[activeLab.id-1];
  const feedback={
    Aprovado:'Funcionou. Explique por que a mudança resolveu o problema e use a mesma ideia no desafio.',
    Reprovado:'A meta ainda não foi atingida. Compare a prévia com o resultado esperado, ajuste o código e confira de novo.',
    'Erro de execução':'Houve um erro durante a execução. Abra o console, corrija o erro e tente novamente.'
  };
  return `<h3>Resultado da prática</h3><p>${exercise.expected}</p><p>${feedback[practiceFeedback]??'Clique em Conferir prática para testar sua alteração.'}</p>`;
}
async function checkPractice(target){
  const lab=activeLab;
  const solution=workingCode();
  const snapshot={...solution};
  const exercise=practice[lab.id-1];
  target.disabled=true;
  target.textContent='Conferindo…';
  try{
    const results=await Promise.all((exercise.widths??[viewport]).map(width=>validate(snapshot,[exercise.check],width,entry=>{
      if(activeLab===lab && workMode==='practice')log(entry);
    })));
    if(activeLab!==lab || workMode!=='practice' || solution!==workingCode() || files.some(file=>snapshot[file]!==solution[file]))return;
    const statuses=results.map(([result])=>result.status);
    practiceFeedback=statuses.includes('Erro de execução')?'Erro de execução':statuses.every(status=>status==='Aprovado')?'Aprovado':'Reprovado';
    const feedback=document.querySelector('#practice-feedback');
    feedback.innerHTML=practiceResult();
    showPane('result');
    feedback.focus();
  }finally{
    target.disabled=false;
    target.textContent='Conferir prática';
  }
}
function invalidate(work, clearResults){
  work.submitted=false;
  if(clearResults)work.results=[];
  const download=document.querySelector('#submission-form [data-action="pdf"]');
  if(download){
    download.removeAttribute('data-action');
    download.type='submit';
    download.disabled=false;
    download.textContent='Finalizar e baixar PDF';
  }
  const controls=document.querySelector('.optional-export');
  if(controls)controls.hidden=true;
  const note=document.querySelector('.delivery-note');
  if(note)note.hidden=true;
  if(clearResults)refreshResults();
}
function mountEditor(){
  editor?.destroy();
  const file=currentFile;
  editor=new EditorView({
    parent:document.querySelector('#editor'),
    state:EditorState.create({
      doc:workingCode()[file],
      extensions:[basicSetup,languages[file](),keymap.of([indentWithTab]),EditorView.lineWrapping,
        EditorView.contentAttributes.of({'aria-label':'Código '+labels[file]}),
        ...(state.theme==='dark'?[oneDark]:[]),
        EditorView.updateListener.of(update=>{
          if(!update.docChanged)return;
          workingCode()[file]=update.state.doc.toString();
          if(workMode==='challenge'){invalidate(state.work[activeLab.id],true);persist();}
          if(workMode==='practice'){
            practiceFeedback=undefined;
            document.querySelector('#practice-feedback').innerHTML=practiceResult();
            persist();
          }
          clearTimeout(timer);timer=setTimeout(runPreview,430);
        })]
    })
  });
}
function refreshConsole(){const log=document.querySelector('#console-output');if(log)log.textContent=consoleLines.join('\n')||'Nenhuma mensagem.';}
function log(entry){
  if(!entry || typeof entry.message!=='string')return;
  if(entry.level==='error')document.querySelector('.console').open=true;
  consoleLines.push('['+String(entry.level).slice(0,12)+'] '+entry.message.slice(0,2000));
  if(consoleLines.length>40)consoleLines.shift();
  refreshConsole();
}
function runPreview(){
  if(page!=='lab')return;
  preview?.dispose();
  consoleLines=[];refreshConsole();
  preview=frame(workingCode(),'Resultado do código do laboratório',viewport,null,({type,data})=>{if(type==='console')log(data);});
  const surface=document.querySelector('#preview');
  surface.replaceChildren(preview.iframe);
  previewObserver?.disconnect();
  previewObserver=new ResizeObserver(([entry])=>{
    const width=entry.contentRect.width;
    if(width)preview.iframe.style.zoom=Math.min(1,width/viewport);
  });
  previewObserver.observe(surface);
}
function refreshResults(){
  const checks=document.querySelector('#checks');
  if(checks){checks.innerHTML=resultList(activeLab,state.work[activeLab.id]);document.querySelector('#score').textContent=progress(state.work[activeLab.id],activeLab)+'%';}
}
function showPane(pane){
  mobilePane=pane;
  document.querySelector('.workbench').dataset.pane=pane;
  app.querySelectorAll('[data-action="pane"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pane===pane)));
}
async function runValidation(target){
  const lab=activeLab, work=state.work[lab.id], code={...work.code};
  target.disabled=true;target.textContent='Validando…';
  try{
    const widths=[4,12].includes(lab.id)?[375,1024]:[Math.max(viewport,lab.id===3?768:375)];
    const results=await Promise.all(widths.map(width=>validate(code,lab.checks,width,entry=>{if(activeLab===lab&&page==='lab')log(entry);})));
    if(state.work[lab.id]!==work)return;
    work.attempts++;
    if(files.every(f=>code[f]===work.code[f])){
      work.submitted=false;
      work.results=results[0].map((item,i)=>({...item,status:results.some(r=>r[i].status==='Erro de execução')?'Erro de execução':results.every(r=>r[i].status==='Aprovado')?'Aprovado':'Reprovado'}));
      record(`LAB ${number(lab)} · Validação ${work.attempts} · ${progress(work,lab)}%`);
      if(activeLab===lab && page==='lab' && workMode==='challenge'){invalidate(work,false);refreshResults();showPane('result');document.querySelector('.validation').focus({preventScroll:true});document.querySelector('.validation').scrollIntoView({block:'nearest'});toast('Validação concluída. Confira os critérios.');}
    }else{
      persist();toast('O código foi editado durante a validação. Execute novamente.');
    }
  }finally{target.disabled=false;target.textContent='Validar';}
}
app.addEventListener('click',async event=>{
  const target=event.target.closest('[data-action]');
  if(!target || target.disabled)return;
  event.preventDefault();
  const action=target.dataset.action;
  const work=activeLab&&state.work[activeLab.id];
  if(['catalog','deliveries','settings'].includes(action)){navigate(action);return;}
  switch(action){
    case 'theme': state.theme=state.theme==='dark'?'light':'dark';persist();render();break;
    case 'lab': {
      if(!state.profile){navigate('catalog');break;}
      const lab=labs[Number(target.dataset.id)-1];
      if(!state.work[lab.id]){state.work[lab.id]=fresh(lab);record(`LAB ${number(lab)} · Atividade iniciada`);}
      navigate('lab',lab);break;
    }
    case 'stage':
      workMode=target.dataset.stage;currentFile=workMode==='practice'?practice[activeLab.id-1].file:'html';practiceFeedback=undefined;
      if(workMode!=='challenge')exampleCode??={html:activeLab.example,css:'',js:''};
      mobilePane='code';render();
      document.querySelector('#lab-instructions').focus({preventScroll:true});
      document.querySelector('.lab-heading').scrollIntoView({block:'start'});
      break;
    case 'pane': showPane(target.dataset.pane);break;
    case 'go-delivery': document.querySelector('#entrega-pdf').focus();break;
    case 'go-editor':
      showPane('code');
      document.querySelector('.code').scrollIntoView({block:'start'});
      editor.focus();
      break;
    case 'file':
      currentFile=target.dataset.file;mountEditor();editor.focus();
      app.querySelectorAll('[data-action="file"]').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));
      break;
    case 'run': runPreview();showPane('result');document.querySelector('#preview').scrollIntoView({block:'nearest'});break;
    case 'clear-console': consoleLines=[];refreshConsole();break;
    case 'check-practice': await checkPractice(target);break;
    case 'validate': await runValidation(target);break;
    case 'hint': work.hints++;invalidate(work,false);persist();render();app.querySelector('[data-action="hint"]')?.focus();break;
    case 'reset-code':
      if(confirm('Restaurar os três arquivos desta etapa? As alterações nesses arquivos serão substituídas.')){
        if(workMode==='challenge'){work.code={...activeLab.starter};invalidate(work,true);persist();}
        else if(workMode==='practice'){work.practice=starterPractice();practiceFeedback=undefined;persist();}
        else exampleCode={html:activeLab.example,css:'',js:''};
        render();toast('Código inicial restaurado.');
      }break;
    case 'fullscreen':
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.workbench').requestFullscreen();}
      catch{toast('A tela cheia está indisponível neste navegador.');}break;
    case 'backup': save(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'Laboratorios_backup.json');toast('Backup preparado.');break;
    case 'restore-backup': document.querySelector('#backup-file').click();break;
    case 'clear':
      if(confirm('Excluir identificação, rascunhos e todo o histórico deste navegador?')){
        state=empty();persist();navigate('catalog');toast('Dados locais removidos.');
      }break;
    case 'lab-pdf': {
      const lab=activeLab;
      target.disabled=true;
      try {
        await exportLabInstructions(lab,practice[lab.id-1]);
        toast('PDF do laboratório gerado.');
      } catch {
        toast('Não foi possível gerar o PDF. Tente novamente.');
      } finally {
        target.disabled=false;
      }
      break;
    }
    case 'pdf':
    case 'zip':
      if(!work?.submitted)break;
      await downloadDelivery(action,activeLab,work,target);
      break;
  }
});
async function downloadDelivery(format,lab,work,target){
  if(target)target.disabled=true;
  try {
    await exportProject(format,lab,{...state.profile},structuredClone(work));
    toast(format==='pdf'?'PDF gerado. Envie o arquivo à professora.':'Cópia do código preparada para download.');
  } catch {
    toast('O arquivo não pôde ser gerado. Tente baixar novamente.');
  } finally {
    if(target && work.submitted)target.disabled=false;
  }
}
app.addEventListener('submit',async event=>{
  event.preventDefault();
  const fields=new FormData(event.target);
  if(event.target.id==='profile-form'){
    const name=fields.get('name').trim(),registration=fields.get('registration').trim();
    if(!name||!registration){toast('Preencha seu nome e sua matrícula.');return;}
    if(state.profile&&state.profile.registration!==registration&&Object.keys(state.work).length&&!confirm('A mudança de matrícula atualiza os identificadores das suas atividades. Continuar?'))return;
    state.profile={name,registration,shift:fields.get('shift')};
    persist();navigate(page==='settings'?'settings':'catalog');toast('Identificação salva.');
  }
  if(event.target.id==='submission-form'){
    const work=state.work[activeLab.id];
    if(work.answers.some(answer=>!answer.trim())){toast('Preencha as seis respostas para finalizar.');return;}
    work.submitted=true;work.submittedAt=new Date().toISOString();
    record(`LAB ${number(activeLab)} · PDF preparado · ${progress(work,activeLab)}%`);
    const lab=activeLab;
    render();
    const pdf=document.querySelector('[data-action="pdf"]');
    document.querySelector('#entrega-pdf').focus();
    await downloadDelivery('pdf',lab,work,pdf);
  }
});
app.addEventListener('input',event=>{
  if(event.target.name?.startsWith('answer-')){
    const work=state.work[activeLab.id];
    work.answers[Number(event.target.name.slice(7))]=event.target.value;
    invalidate(work,false);persist();
  }
});
app.addEventListener('change',async event=>{
  if(event.target.id==='viewport'){viewport=Number(event.target.value);runPreview();return;}
  if(event.target.id!=='backup-file')return;
  const file=event.target.files[0];
  if(!file)return;
  try{
    if(file.size>10*1024*1024)throw new Error('Backup acima de 10 MB.');
    const imported=load(await file.text());
    if(confirm('Substituir os dados atuais pelos dados deste backup?')){state=imported;persist();navigate('catalog');toast('Backup importado.');}
  }catch(error){toast('Falha ao importar. '+error.message);}
  event.target.value='';
});
render();
