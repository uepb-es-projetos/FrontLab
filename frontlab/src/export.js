import {activity, progress, prompts} from './state.js';

const filename = (lab, profile) => ['Laboratorio','LAB'+String(lab.id).padStart(2,'0'),profile.registration,profile.name,profile.shift]
  .map(value=>value.normalize('NFC').replace(/[^\p{L}\p{N}-]+/gu,'_').replace(/^_+|_+$/g,'')).join('_');

export function save(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href=url; link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}

async function createLabDocument(pageLabel) {
  const {jsPDF} = await import('jspdf');
  const doc = new jsPDF({unit:'mm'});
  const margin=18;
  let y=28;
  function header() {
    doc.setFillColor(101,19,39);
    doc.rect(0,0,210,19,'F');
    doc.setTextColor(255,255,255);
    doc.setFont('helvetica','bold');
    doc.setFontSize(10);
    doc.text('UEPB  /  Turmas de LAB  /  Laboratórios de front-end',margin,12);
    doc.setTextColor(46,30,34);
  }
  function paragraph(text, {size=10,font='helvetica',weight='normal'}={}) {
    const applyFont=()=>{doc.setFont(font,weight);doc.setFontSize(size);};
    applyFont();
    const lines=doc.splitTextToSize(String(text).replace(/\t/g,'  '),174);
    const leading=size*.47;
    for (const line of lines) {
      if(y+leading>278){doc.addPage();header();applyFont();y=28;}
      doc.text(line,margin,y);
      y+=leading;
    }
    y+=3;
  }
  const heading = text => paragraph(text,{size:13,weight:'bold'});
  header();
  function finish(){
    const pages=doc.getNumberOfPages();
    for(let i=1;i<=pages;i++){
      doc.setPage(i);
      doc.setFont('helvetica','normal');
      doc.setFontSize(9);
      doc.setTextColor(101,79,85);
      doc.text(pageLabel,margin,289);
      doc.text(`${i} / ${pages}`,192,289,{align:'right'});
    }
    return doc.output('blob');
  }
  return {paragraph, heading, finish};
}

const labNumber = lab => 'LAB '+String(lab.id).padStart(2,'0');

export async function exportLabInstructions(lab, exercise){
  const label = labNumber(lab);
  const {paragraph, heading, finish} = await createLabDocument(label);
  paragraph(label+' · '+lab.title, {size:20,weight:'bold'});
  paragraph(lab.level+' · '+lab.minutes+' min.  |   Turmas de LAB · Manhã e noite');
  heading('Objetivo');
  paragraph(lab.objective);
  heading('1. Aprender');
  paragraph(lab.lesson);
  paragraph(lab.exercise);
  heading('2. Praticar');
  paragraph(exercise.task);
  paragraph('Antes de executar, preveja o que vai acontecer. Confira a prévia, compare com a meta e ajuste o código se necessário.');
  paragraph('Meta: '+exercise.expected);
  paragraph(exercise.question);
  heading('3. Resolver o desafio');
  paragraph(lab.problem);
  lab.checks.forEach((criterion,i)=>paragraph((i+1)+'. '+criterion.title));
  paragraph('Teste antes de entregar: '+lab.manualTest);
  heading('4. Preparar o relatório individual');
  paragraph('Conclua a atividade no site, responda às perguntas da entrega e clique em Finalizar e baixar PDF. Envie o relatório individual à professora pelo ambiente acadêmico.');
  prompts.forEach((question,i)=>paragraph((i+1)+'. '+question));
  save(finish(),label.replace(' ','')+'_Roteiro.pdf');
}

export async function exportProject(format, lab, profile, work) {
  const variant = activity(profile,lab);
  const {paragraph, heading, finish} = await createLabDocument(variant.code);
  paragraph('Relatório individual', {size:21,weight:'bold'});
  heading(labNumber(lab)+' · '+lab.title);
  paragraph(`Universidade Estadual da Paraíba\nEstudante: ${profile.name}\nMatrícula: ${profile.registration}  |  Turma: ${profile.shift}\nAtividade: ${variant.code}  |  ${new Date(work.submittedAt).toLocaleString('pt-BR')}`);
  heading('Situação-problema');
  paragraph(`${variant.company}\n${lab.problem}`);
  heading('Critérios e resultados');
  paragraph(`${progress(work,lab)}% dos critérios atendidos. A avaliação definitiva é realizada pela professora.\nTentativas: ${work.attempts}  |  Dicas consultadas: ${work.hints} de 3`);
  lab.checks.forEach((criterion,i)=>paragraph(`${i+1}. ${criterion.title} — ${work.results[i]?.status ?? 'Pendente'}\n${criterion.help}`));
  if(work.hints) paragraph(lab.hints.slice(0,work.hints).map((hint,i)=>`Dica ${i+1}: ${hint}`).join('\n'));
  heading('Reflexão sobre a solução');
  prompts.forEach((question,i)=>paragraph(`${i+1}. ${question}\n${work.answers[i]}`));
  for(const [label,source] of Object.entries({HTML:work.code.html,CSS:work.code.css,JavaScript:work.code.js})){
    heading(label);
    paragraph(source || '(arquivo vazio)',{size:8,font:'courier'});
  }
  const base=filename(lab,profile);
  const pdf=finish();
  if(format==='pdf'){save(pdf,base+'.pdf');return;}
  const {default: JSZip}=await import('jszip');
  const zip=new JSZip();
  const html=new DOMParser().parseFromString(work.code.html,'text/html');
  html.documentElement.lang ||= 'pt-BR';
  const style=html.createElement('link');style.rel='stylesheet';style.href='./style.css';html.head.append(style);
  const script=html.createElement('script');script.src='./script.js';html.body.append(script);
  zip.file('index.html','<!doctype html>\n'+html.documentElement.outerHTML);
  zip.file('style.css',work.code.css);
  zip.file('script.js',work.code.js);
  zip.file('README.md',`# ${lab.title}\n\nAbra index.html no navegador. Mantenha os três arquivos juntos.\n\n## Solução\n\n${work.answers[1]}\n\n## Testes\n\n${work.answers[4]}\n`);
  zip.file(base+'.pdf',await pdf.arrayBuffer());
  zip.file('validacoes.json',JSON.stringify({atividade:variant.code,tentativas:work.attempts,percentual:progress(work,lab),resultados:lab.checks.map((criterion,i)=>({criterio:criterion.title,status:work.results[i]?.status ?? 'Pendente'}))},null,2));
  save(await zip.generateAsync({type:'blob'}),base+'.zip');
}
