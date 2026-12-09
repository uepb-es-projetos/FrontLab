import {activity, isChallengeApproved, progress, prompts} from './state.js';

const slug = value =>
  String(value ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}-]+/gu, '_')
    .replace(/^_+|_+$/g, '');

const filename = (lab, profile, extra = '') =>
  ['Laboratorio', 'LAB' + String(lab.id).padStart(2, '0'), extra, profile.registration, profile.name, profile.shift]
    .filter(Boolean)
    .map(slug)
    .join('_');

export function save(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function createLabDocument(pageLabel) {
  const {jsPDF} = await import('jspdf');
  const doc = new jsPDF({unit: 'mm'});
  const margin = 18;
  let y = 28;
  function header() {
    doc.setFillColor(101, 19, 39);
    doc.rect(0, 0, 210, 19, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('UEPB  /  Turmas de LAB  /  Aprender Desconstruindo', margin, 12);
    doc.setTextColor(46, 30, 34);
  }
  function paragraph(text, {size = 10, font = 'helvetica', weight = 'normal'} = {}) {
    const applyFont = () => { doc.setFont(font, weight); doc.setFontSize(size); };
    applyFont();
    const lines = doc.splitTextToSize(String(text).replace(/\t/g, '  '), 174);
    const leading = size * 0.47;
    for (const line of lines) {
      if (y + leading > 278) {
        doc.addPage();
        header();
        applyFont();
        y = 28;
      }
      doc.text(line, margin, y);
      y += leading;
    }
    y += 3;
  }
  const heading = text => paragraph(text, {size: 13, weight: 'bold'});
  header();
  function finish() {
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(101, 79, 85);
      doc.text(pageLabel, margin, 289);
      doc.text(`${i} / ${pages}`, 192, 289, {align: 'right'});
    }
    return doc.output('blob');
  }
  return {paragraph, heading, finish};
}

const labNumber = lab => 'LAB ' + String(lab.id).padStart(2, '0');

export async function exportLabInstructions(lab, experimentsList = [], challengesList = []) {
  const label = labNumber(lab);
  const {paragraph, heading, finish} = await createLabDocument(label);
  paragraph(label + ' · ' + lab.title, {size: 20, weight: 'bold'});
  paragraph(lab.level + ' · ' + lab.minutes + ' min  |  Metodologia: Aprender Desconstruindo');
  heading('Objetivo');
  paragraph(lab.objective);
  heading('1. Aprender e 2. Experimentar em sala');
  paragraph(lab.lesson);
  experimentsList.forEach((exp, i) => paragraph(`${i + 1}. ${exp.concept}: ${exp.understand}`));
  heading('3. Desafios individuais em casa');
  challengesList.forEach((ch, i) => paragraph(`${i + 1}. ${ch.title} — ${ch.objective}`));
  heading('4. Entrega das atividades');
  paragraph('Resolva os desafios no site, responda à pergunta de cada atividade e gere o PDF individual ou consolidado para envio à professora.');
  save(finish(), label.replace(' ', '') + '_Roteiro.pdf');
}

export async function exportChallengePdf(lab, challenge, profile, challengeWork) {
  const variant = activity(profile, lab);
  const generatedAt = new Date(challengeWork.submittedAt || Date.now()).toLocaleString('pt-BR');
  const {paragraph, heading, finish} = await createLabDocument(`${variant.code} · ${challenge.id}`);
  paragraph('Entrega Individual de Desafio', {size: 20, weight: 'bold'});
  heading(`${labNumber(lab)} · ${lab.title}`);
  paragraph(
    `Universidade Estadual da Paraíba\n` +
    `Estudante: ${profile.name}\n` +
    `Matrícula: ${profile.registration}  |  Turma: ${profile.shift}\n` +
    `Código da atividade: ${variant.code}  |  Data de geração: ${generatedAt}`
  );
  heading('Identificação e Objetivo do Desafio');
  paragraph(`${challenge.title}\nObjetivo: ${challenge.objective}\nReferência em sala: ${challenge.experimentRef}`);
  heading('Resultado da Validação');
  const approvedCount = (challengeWork.results || []).filter(r => r.status === 'Aprovado').length;
  paragraph(`Critérios atendidos: ${approvedCount} de ${challenge.checks.length}  |  Tentativas: ${challengeWork.attempts}  |  Dicas usadas: ${challengeWork.hints} de 3`);
  challenge.checks.forEach((criterion, i) => {
    const st = challengeWork.results?.[i]?.status ?? 'Pendente';
    paragraph(`${i + 1}. ${criterion.title} — ${st}\n${criterion.help}`);
  });
  heading('Resposta do Estudante');
  paragraph(`Pergunta: ${challenge.question}\nResposta: ${challengeWork.answer}`);
  heading('Código Modificado');
  for (const [label, source] of Object.entries({HTML: challengeWork.code.html, CSS: challengeWork.code.css, JavaScript: challengeWork.code.js})) {
    paragraph(label + ':', {size: 10, weight: 'bold'});
    paragraph(source || '(arquivo vazio)', {size: 8, font: 'courier'});
  }
  save(finish(), filename(lab, profile, challenge.id) + '.pdf');
}

export async function exportLabConsolidatedPdf(lab, profile, work, challengesList = [], experimentsList = []) {
  const variant = activity(profile, lab);
  const generatedAt = new Date().toLocaleString('pt-BR');
  const {paragraph, heading, finish} = await createLabDocument(`${variant.code} · Consolidado`);
  paragraph('Relatório Consolidado do Laboratório', {size: 20, weight: 'bold'});
  heading(`${labNumber(lab)} · ${lab.title}`);
  paragraph(
    `Universidade Estadual da Paraíba\n` +
    `Estudante: ${profile.name}\n` +
    `Matrícula: ${profile.registration}  |  Turma: ${profile.shift}\n` +
    `Código: ${variant.code}  |  Data de geração: ${generatedAt}`
  );

  heading('Práticas em sala (Microexperimentos)');
  const exploredSet = new Set(work?.explored || []);
  paragraph(`Experimentos explorados em sala: ${experimentsList.filter(e => exploredSet.has(e.id)).length} de ${experimentsList.length}.`);
  experimentsList.forEach((exp, i) => {
    paragraph(`${i + 1}. ${exp.concept} — ${exploredSet.has(exp.id) ? 'Explorado' : 'Não explorado'}`);
  });

  heading('Desafios individuais em casa');
  const completed = challengesList.filter(ch => {
    const cw = work?.challenges?.[ch.id];
    return cw && (cw.submitted || isChallengeApproved(cw, ch) || cw.answer?.trim());
  });
  if (!completed.length) {
    paragraph('Nenhum desafio foi respondido ou validado neste laboratório até o momento.');
  } else {
    completed.forEach((ch, idx) => {
      const cw = work.challenges[ch.id];
      const approved = cw.results?.filter(r => r.status === 'Aprovado').length || 0;
      heading(`${idx + 1}. ${ch.title}`);
      paragraph(`Objetivo: ${ch.objective}`);
      paragraph(`Validação: ${approved}/${ch.checks.length} critérios aprovados | Tentativas: ${cw.attempts}`);
      ch.checks.forEach((c, i) => paragraph(`- ${c.title}: ${cw.results?.[i]?.status ?? 'Pendente'}`));
      paragraph(`Pergunta: ${ch.question}\nResposta do estudante: ${cw.answer?.trim() || '(não respondida)'}`);
      for (const [label, source] of Object.entries({HTML: cw.code.html, CSS: cw.code.css, JavaScript: cw.code.js})) {
        paragraph(label + ':', {size: 9, weight: 'bold'});
        paragraph(source || '(vazio)', {size: 8, font: 'courier'});
      }
    });
  }
  save(finish(), filename(lab, profile, 'Consolidado') + '.pdf');
}

export async function exportProject(format, lab, profile, work) {
  const variant = activity(profile, lab);
  const {paragraph, heading, finish} = await createLabDocument(variant.code);
  paragraph('Relatório individual', {size: 21, weight: 'bold'});
  heading(labNumber(lab) + ' · ' + lab.title);
  paragraph(`Universidade Estadual da Paraíba\nEstudante: ${profile.name}\nMatrícula: ${profile.registration}  |  Turma: ${profile.shift}\nAtividade: ${variant.code}  |  ${new Date(work.submittedAt || Date.now()).toLocaleString('pt-BR')}`);
  heading('Situação-problema');
  paragraph(`${variant.company}\n${lab.problem}`);
  heading('Critérios e resultados');
  paragraph(`${progress(work, lab)}% dos critérios atendidos.\nTentativas: ${work.attempts}  |  Dicas consultadas: ${work.hints} de 3`);
  lab.checks.forEach((criterion, i) => paragraph(`${i + 1}. ${criterion.title} — ${work.results[i]?.status ?? 'Pendente'}\n${criterion.help}`));
  heading('Reflexão sobre a solução');
  prompts.forEach((question, i) => paragraph(`${i + 1}. ${question}\n${work.answers[i]}`));
  for (const [label, source] of Object.entries({HTML: work.code.html, CSS: work.code.css, JavaScript: work.code.js})) {
    heading(label);
    paragraph(source || '(arquivo vazio)', {size: 8, font: 'courier'});
  }
  const base = filename(lab, profile);
  const pdf = finish();
  if (format === 'pdf') { save(pdf, base + '.pdf'); return; }
  const {default: JSZip} = await import('jszip');
  const zip = new JSZip();
  const html = new DOMParser().parseFromString(work.code.html, 'text/html');
  html.documentElement.lang ||= 'pt-BR';
  const style = html.createElement('link'); style.rel = 'stylesheet'; style.href = './style.css'; html.head.append(style);
  const script = html.createElement('script'); script.src = './script.js'; html.body.append(script);
  zip.file('index.html', '<!doctype html>\n' + html.documentElement.outerHTML);
  zip.file('style.css', work.code.css);
  zip.file('script.js', work.code.js);
  zip.file('README.md', `# ${lab.title}\n\nAbra index.html no navegador. Mantenha os três arquivos juntos.\n`);
  zip.file(base + '.pdf', await pdf.arrayBuffer());
  save(await zip.generateAsync({type: 'blob'}), base + '.zip');
}
