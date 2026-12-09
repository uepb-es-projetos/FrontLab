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
import {key,empty,load,activity,fresh,progress,status,prompts,files} from './state.js';
import {frame,validate} from './runner.js';
import {exportProject,save} from './export.js';

const app=document.querySelector('#app');
const notice=document.querySelector('#notice');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=lab=>String(lab.id).padStart(2,'0');
const date=value=>new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const labels={html:'HTML',css:'CSS',js:'JavaScript'};
const languages={html,css,js:javascript};
let previewObserver;
let state=empty(), page='dashboard', activeLab, editor, preview, timer, toastTimer, workMode='learn', currentFile='html', viewport=375, mobilePane='code', exampleCode, consoleLines=[];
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
  page=destination;activeLab=lab;workMode=lab && !state.work[lab.id]?.attempts && files.every(file=>state.work[lab.id]?.code[file]===lab.starter[file])?'learn':'challenge';currentFile='html';mobilePane='code';exampleCode=lab?{html:lab.example,css:'',js:''}:undefined;consoleLines=[];
  render();window.scrollTo(0,0);document.querySelector('#main')?.focus({preventScroll:true});
}
function button(label, action, className='secondary', extra=''){
  return `<button type="button" class="${className}" data-action="${action}" ${extra}>${label}</button>`;
}
function meter(value){return `<progress max="100" value="${value}" aria-label="Critérios atendidos">${value}%</progress>`;}
function profileName(){return state.profile?.name.split(/\s+/)[0];}
function card(lab){
  const work=state.work[lab.id];
  const amount=progress(work,lab);
  return `<article class="lab-card"><div class="card-top"><span class="lab-number">LAB ${number(lab)}</span><span class="tag">${status(work)}</span></div>
    <h3>${lab.title}</h3><p>${lab.objective}</p><small><strong>Conteúdos</strong> · ${lab.concepts}</small>
    <div class="card-meta"><span>${lab.level}</span><span>${lab.minutes} min</span></div>
    <div class="meter-label"><span>Critérios atendidos</span><strong>${amount}%</strong></div>${meter(amount)}
    ${button(work?'Abrir laboratório →':'Iniciar laboratório →','lab','card-link',`data-id="${lab.id}"`)}</article>`;
}
function shell(content){
  const links=[['dashboard','Painel','▦'],['catalog','Laboratórios','▤'],['deliveries','Entregas','⇩'],['guide','Guia da professora','◎'],['settings','Configurações','⚙']];
  app.innerHTML=`<header class="topbar"><a class="brand" href="#" data-action="dashboard"><span class="brand-icon" aria-hidden="true">&lt;/&gt;</span><span>FrontLab<small>ENGENHARIA DE SOFTWARE II</small></span></a><div class="header-right"><span class="institution">Universidade Estadual da Paraíba</span>${button(state.theme==='dark'?'☀ Tema claro':'◐ Tema escuro','theme','theme')}</div></header>
  <div class="layout"><aside class="sidebar"><nav aria-label="Navegação principal">${links.map(([id,label,icon])=>`<button data-action="${id}" ${page===id?'aria-current="page"':''}><span aria-hidden="true">${icon}</span>${label}</button>`).join('')}</nav>
  <section class="account">${state.profile?`<span class="avatar" aria-hidden="true">${esc(profileName().slice(0,1).toUpperCase())}</span><div><strong>${esc(state.profile.name)}</strong><small>Turma da ${state.profile.shift.toLowerCase()}</small></div>`:`<div><strong>Área do estudante</strong><small>Manhã e noite</small></div>`}</section></aside>
  <main id="main" tabindex="-1">${content}</main></div>`;
}
function dashboard(){
  const all=Object.entries(state.work);
  const finished=all.filter(([,w])=>w.submitted).length;
  const next=labs.find(l=>state.work[l.id]&&!state.work[l.id].submitted)||labs.find(l=>!state.work[l.id])||labs[0];
  const total=Math.round(finished/12*100);
  const results=labs.filter(l=>state.work[l.id]?.results.length);
  return `<section class="hero"><div><p class="course-label">Laboratório prático de front-end · UEPB</p>
    <h1>${profileName()?'Olá, '+esc(profileName())+'.':'Aprenda front-end na prática.'}</h1>
    <p>Veja um exemplo, experimente uma alteração e aplique o que aprendeu no desafio.</p>
    ${button((state.profile?(state.work[next.id]?'Continuar':'Começar')+' LAB '+number(next):'Começar LAB 01')+' →','lab','hero-button',`data-id="${next.id}"`)}</div>
    <div class="hero-progress"><strong>${total}%</strong><span>do percurso entregue</span>${meter(total)}<small>${finished} de 12 laboratórios</small></div></section>
    <section class="stats" aria-label="Resumo do progresso">${[['Entregas finalizadas',finished],['Em andamento',all.length-finished],['Por iniciar',12-all.length]].map(([label,value])=>`<article><span>${label}</span><strong>${value}</strong></article>`).join('')}</section>
    <section><div class="section-heading"><div><h2>Laboratórios</h2><p>Dos fundamentos da web ao projeto integrador.</p></div>${button('Ver todos →','catalog','secondary')}</div><div class="cards">${labs.slice(0,3).map(card).join('')}</div></section>
    <section class="dashboard-details"><article class="panel"><h2>Histórico de atividades</h2>${state.history.length?`<ul class="history">${state.history.slice(0,6).map(e=>`<li>${esc(e.text)}<small>${date(e.at)}</small></li>`).join('')}</ul>`:'<p>Suas validações e entregas aparecem aqui.</p>'}</article>
    <article class="panel"><h2>Resultados das validações</h2>${results.length?`<ul class="history">${results.map(l=>`<li>LAB ${number(l)} · ${l.title}<small>${progress(state.work[l.id],l)}% dos critérios atendidos</small></li>`).join('')}</ul>`:'<p>Execute uma validação para consultar seus resultados.</p>'}</article></section>`;
}
function identification(required){
  return `<form id="profile-form" class="profile-form"><label>Nome completo<input name="name" autocomplete="name" required maxlength="120" value="${esc(state.profile?.name)}"></label>
    <label>Matrícula<input name="registration" required maxlength="40" value="${esc(state.profile?.registration)}"></label>
    <label>Turma<select name="shift" required><option value="">Selecione</option>${['Manhã','Noite'].map(shift=>`<option ${state.profile?.shift===shift?'selected':''}>${shift}</option>`).join('')}</select></label>
    <button class="primary">${required?'Entrar no FrontLab':'Salvar identificação'}</button></form>`;
}
function settings(){
  return `<div class="section-heading"><div><h1>Configurações</h1><p>Gerencie seus dados e seu progresso local.</p></div></div>
    <section class="panel"><h2>Identificação do estudante</h2>${identification(false)}</section>
    <section class="panel"><h2>Backup do progresso</h2><p>Seus dados ficam neste navegador. Exporte um backup para continuar em outro computador. Importe apenas um arquivo seu, pois ele contém sua identificação e seu código.</p>
    <div class="actions">${button('Exportar backup','backup')}${button('Importar backup','restore-backup')}${button('Excluir meus dados','clear','danger')}</div><input type="file" id="backup-file" accept=".json,application/json" hidden></section>`;
}
const rubric=[['Atendimento aos requisitos','3,0'],['Funcionalidade da interface','2,0'],['Organização e qualidade do código','2,0'],['Usabilidade e responsividade','1,0'],['Justificativa técnica','2,0'],['Total','10,0']];
function guide(){
  return `<h1>Guia da professora</h1><p>Universidade Estadual da Paraíba · Engenharia de Software II · Turmas da manhã e da noite</p>
    <section class="panel"><h2>Aplicação em sala</h2><p>Comece pelo exemplo interativo, reserve tempo para praticar no editor e peça que cada estudante compare o desafio com os critérios de aceitação. Ao final, revise em dupla os casos de teste e a justificativa técnica.</p><ol class="syllabus">${labs.map(l=>`<li><strong>${l.title} · ${l.minutes} min</strong><p>${l.concepts}. Objetivo prático: ${l.objective} Em sala, ${l.exercise.charAt(0).toLowerCase()+l.exercise.slice(1)}</p></li>`).join('')}</ol></section>
    <section class="panel"><h2>Rubrica sugerida</h2><table><thead><tr><th scope="col">Critério</th><th scope="col">Pontuação</th></tr></thead><tbody>${rubric.map(([criterion,points])=>`<tr><th scope="row">${criterion}</th><td>${points}</td></tr>`).join('')}</tbody></table></section>
    <section class="panel"><h2>Recebimento e revisão</h2><p>Receba o PDF e o ZIP pelo ambiente acadêmico. Extraia o ZIP, abra o index.html e confira os arquivos CSS, JavaScript e validacoes.json. Repita os casos declarados no PDF e revise código, acessibilidade por teclado e comportamento em tela estreita.</p><p>Os resultados indicam atendimento aos critérios automáticos. A avaliação definitiva cabe à professora. Os registros locais podem ser alterados pelo usuário e devem ser conferidos à luz do código entregue.</p></section>`;
}
function deliveries(){
  const started=labs.filter(l=>state.work[l.id]);
  return `<h1>Entregas</h1><p>Preencha a reflexão no laboratório. Baixe o relatório individual e o ZIP e envie os arquivos à professora pelo ambiente acadêmico.</p>
  ${started.length?`<div class="cards">${started.map(l=>card(l)).join('')}</div>`:'<section class="panel"><h2>Nenhum projeto iniciado</h2><p>Escolha um laboratório para criar seu primeiro rascunho.</p>'+button('Ver laboratórios','catalog','primary')+'</section>'}`;
}
function instructions(lab, work){
  if(workMode==='learn') return `<h2>Aprender</h2><p>${lab.lesson}</p>
    <p>O exemplo já está no editor. Confira o que aparece na prévia e compare com o código.</p>`;
  if(workMode==='practice') return `<h2>Praticar</h2><ol class="criteria"><li>${lab.exercise}</li><li>Clique em <strong>Executar</strong> para conferir a mudança na prévia.</li></ol>
    <p>Experimente à vontade. O desafio tem seus próprios arquivos.</p>`;
  const variant=activity(state.profile,lab);
  return `<h2>O que fazer no desafio</h2><p>${lab.problem}</p><p>${lab.objective}</p>
    <h3>O que o botão Validar confere</h3><ol class="criteria">${lab.checks.map(c=>`<li>${c.title}</li>`).join('')}</ol>
    <details ${work.hints?'open':''}><summary>Dicas para quando precisar</summary>
    ${lab.hints.slice(0,work.hints).map((hint,i)=>`<div class="hint"><strong>Dica ${i+1}</strong><p>${esc(hint)}</p></div>`).join('')}
    ${work.hints<3?button('Mostrar dica '+(work.hints+1),'hint'):''}</details>
    <p class="challenge-id">${esc(variant.code)} · ${esc(variant.company)}</p>`;
}
function workspace(){
  const lab=activeLab, work=state.work[lab.id];
  const challenge=workMode==='challenge';
  return `<div class="breadcrumb">${button('← Laboratórios','catalog','text-button')}<span>LAB ${number(lab)}</span></div>
    <div class="section-heading lab-heading"><div><div class="eyebrow">${lab.level} · ${lab.minutes} min</div><h1>${lab.title}</h1><p>${lab.concepts}</p></div><span class="tag">${status(work)}</span></div>
    <div class="stages" aria-label="Etapas">${[['learn','Aprender'],['practice','Praticar'],['challenge','Desafio profissional']].map(([id,label],index)=>button(`<span class="step-number" aria-hidden="true">${index+1}.</span> ${label}`,'stage','stage',`data-stage="${id}" aria-pressed="${workMode===id}"`)).join('')}</div>
    <section class="lab-instructions" id="lab-instructions" tabindex="-1">${instructions(lab,work)}
      <div class="actions">${button(workMode==='learn'?'Ver o exemplo':'Ir para o editor','go-editor','secondary')}
      ${challenge?'':button(workMode==='learn'?'Avançar para a prática':'Abrir o desafio','stage','primary',`data-stage="${workMode==='learn'?'practice':'challenge'}"`)}</div></section>
    <div class="mobile-panes" aria-label="Painéis">${[['code','Editor'],['result','Resultado']].map(([id,label])=>button(label,'pane','stage',`data-pane="${id}" aria-pressed="${mobilePane===id}"`)).join('')}</div>
    <div class="workbench" data-pane="${mobilePane}">
      <section class="lab-panel code" aria-label="Editor"><div class="panel-top"><strong>${challenge?'Seu código':'Código do exemplo'}</strong>${button('Tela cheia','fullscreen','text-button')}</div>
      <div class="file-tabs" aria-label="Arquivos">${files.map(f=>button(labels[f],'file','stage',`data-file="${f}" aria-pressed="${currentFile===f}"`)).join('')}</div><div id="editor"></div>
      <div class="actions work-actions">${button('Executar','run',challenge?'secondary':'primary')}${challenge?button('Validar','validate','primary'):''}${button('Restaurar código inicial','reset-code','text-button')}</div>${challenge?'<small class="autosave">Seu código é salvo neste navegador enquanto você digita.</small>':''}</section>
      <section class="lab-panel result" aria-label="Visualização e resultados"><div class="panel-top"><strong>Prévia da página</strong><label><span class="sr-only">Largura da visualização</span><select id="viewport"><option value="1024" ${viewport===1024?'selected':''}>Desktop · 1024 px</option><option value="768" ${viewport===768?'selected':''}>Tablet · 768 px</option><option value="375" ${viewport===375?'selected':''}>Celular · 375 px</option></select></label></div>
      <div id="preview" tabindex="0" aria-label="Visualização com rolagem"></div><details class="console"><summary>Console do JavaScript</summary><pre id="console-output" aria-live="polite"></pre>${button('Limpar','clear-console','text-button')}</details>
      ${challenge?`<section class="validation" tabindex="-1"><h3>Resultado da validação <span id="score">${progress(work,lab)}%</span></h3><div id="checks">${resultList(lab,work)}</div><small>Indicador de requisitos atendidos. A nota final é atribuída pela professora.</small></section>`:''}</section>
    </div>
    ${challenge?`<section class="panel submission"><h2>Preparar a entrega</h2><p>Responda às seis perguntas. Depois finalize, baixe o PDF e o ZIP e envie os dois arquivos pelo ambiente acadêmico. Você pode entregar mesmo com critérios pendentes.</p>
    <form id="submission-form"><div class="reflection">${prompts.map((question,i)=>`<label>${i+1}. ${question}<textarea name="answer-${i}" rows="3" required>${esc(work.answers[i])}</textarea></label>`).join('')}</div>
    <div class="actions"><button class="primary">${work.submitted?'Atualizar entrega':'Finalizar entrega'}</button>${button('Baixar PDF','pdf','secondary',work.submitted?'':'disabled')}${button('Exportar projeto ZIP','zip','secondary',work.submitted?'':'disabled')}</div></form></section>`:''}`;
}
function resultList(lab,work){
  return `<ul>${lab.checks.map((check,i)=>{const value=work.results[i]?.status??'Pendente';return `<li><span class="result-state" data-state="${value}">${value}</span><strong>${check.title}</strong><small>${check.help}</small></li>`;}).join('')}</ul>`;
}
function render(){
  clearTimeout(timer);previewObserver?.disconnect();preview?.dispose();preview=undefined;editor?.destroy();editor=undefined;
  document.documentElement.dataset.theme=state.theme;
  const views={dashboard,catalog:()=>`<h1>Laboratórios</h1><p>Aprenda, pratique e resolva desafios profissionais.</p><div class="cards">${labs.map(card).join('')}</div>`,deliveries,guide,settings,lab:workspace};
  shell(views[page]());
  if(!state.profile && page==='dashboard'){
    app.insertAdjacentHTML('beforeend',`<dialog id="onboarding" aria-labelledby="onboarding-title"><h2 id="onboarding-title">Identificação do estudante</h2><p>Seu nome, matrícula e turma serão incluídos nas entregas. Os dados ficam no seu navegador.</p>${identification(true)}<div class="actions"><button data-action="guide" class="text-button">Acessar guia público</button><button data-action="settings" class="text-button">Recuperar um backup</button></div></dialog>`);
    document.querySelector('#onboarding').showModal();
  }
  if(page==='lab'){mountEditor();runPreview();refreshConsole();}
}
function workingCode(){return workMode==='challenge'?state.work[activeLab.id].code:exampleCode;}
function invalidate(work, clearResults){
  work.submitted=false;
  if(clearResults)work.results=[];
  document.querySelectorAll('[data-action="pdf"],[data-action="zip"]').forEach(b=>b.disabled=true);
  const submit=document.querySelector('#submission-form button[type="submit"],#submission-form button:not([type])');
  if(submit)submit.textContent='Finalizar entrega';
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
  if(['dashboard','catalog','deliveries','guide','settings'].includes(action)){navigate(action);return;}
  switch(action){
    case 'theme': state.theme=state.theme==='dark'?'light':'dark';persist();render();break;
    case 'lab': {
      if(!state.profile){navigate('dashboard');break;}
      const lab=labs[Number(target.dataset.id)-1];
      if(!state.work[lab.id]){state.work[lab.id]=fresh(lab);record(`LAB ${number(lab)} · Atividade iniciada`);}
      navigate('lab',lab);break;
    }
    case 'stage':
      workMode=target.dataset.stage;currentFile='html';
      if(workMode!=='challenge')exampleCode??={html:activeLab.example,css:'',js:''};
      mobilePane='code';render();
      document.querySelector('#lab-instructions').focus({preventScroll:true});
      document.querySelector('.lab-heading').scrollIntoView({block:'start'});
      break;
    case 'pane': showPane(target.dataset.pane);break;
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
    case 'validate': await runValidation(target);break;
    case 'hint': work.hints++;invalidate(work,false);persist();render();app.querySelector('[data-action="hint"]')?.focus();break;
    case 'reset-code':
      if(confirm('Restaurar os três arquivos desta etapa? As alterações nesses arquivos serão substituídas.')){
        if(workMode==='challenge'){work.code={...activeLab.starter};invalidate(work,true);persist();}
        else exampleCode={html:activeLab.example,css:'',js:''};
        render();toast('Código inicial restaurado.');
      }break;
    case 'fullscreen':
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.querySelector('.workbench').requestFullscreen();}
      catch{toast('A tela cheia está indisponível neste navegador.');}break;
    case 'backup': save(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'FrontLab_backup.json');toast('Backup preparado.');break;
    case 'restore-backup': document.querySelector('#backup-file').click();break;
    case 'clear':
      if(confirm('Excluir identificação, rascunhos e todo o histórico deste navegador?')){
        state=empty();persist();navigate('dashboard');toast('Dados locais removidos.');
      }break;
    case 'pdf':
    case 'zip':
      if(!work?.submitted)break;
      target.disabled=true;
      try {await exportProject(action,activeLab,{...state.profile},structuredClone(work));toast('Arquivo preparado para download.');}
      catch{toast('O arquivo não pôde ser gerado. Tente novamente.');}
      finally{if(work.submitted)target.disabled=false;}
      break;
  }
});
app.addEventListener('submit',event=>{
  event.preventDefault();
  const fields=new FormData(event.target);
  if(event.target.id==='profile-form'){
    const name=fields.get('name').trim(),registration=fields.get('registration').trim();
    if(!name||!registration){toast('Preencha seu nome e sua matrícula.');return;}
    if(state.profile&&state.profile.registration!==registration&&Object.keys(state.work).length&&!confirm('A mudança de matrícula atualiza os identificadores das suas atividades. Continuar?'))return;
    state.profile={name,registration,shift:fields.get('shift')};
    persist();navigate(page==='settings'?'settings':'dashboard');toast('Identificação salva.');
  }
  if(event.target.id==='submission-form'){
    const work=state.work[activeLab.id];
    if(work.answers.some(answer=>!answer.trim())){toast('Preencha as seis respostas para finalizar.');return;}
    work.submitted=true;work.submittedAt=new Date().toISOString();
    record(`LAB ${number(activeLab)} · Entrega finalizada · ${progress(work,activeLab)}%`);
    render();document.querySelector('[data-action="pdf"]').focus();toast('Entrega finalizada. Baixe o PDF e o ZIP.');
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
    if(confirm('Substituir os dados atuais pelos dados deste backup?')){state=imported;persist();navigate('dashboard');toast('Backup importado.');}
  }catch(error){toast('Falha ao importar. '+error.message);}
  event.target.value='';
});
render();
