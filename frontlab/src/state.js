export const key = 'uepb.frontlab.v1';
export const empty = () => ({schema: 1, profile: null, theme: 'light', work: {}, history: []});
export const files = ['html','css','js'];
export const prompts = [
  'Qual problema foi apresentado?', 'Qual solução você implementou?',
  'Quais conceitos de front-end foram utilizados?', 'Quais dificuldades você encontrou?',
  'Qual teste você fez? O que esperava e o que aconteceu?', 'O que você poderia melhorar?'
];
export function activity(profile, lab) {
  const input = (profile?.registration.trim() || 'visitante') + ':' + lab.id;
  let hash = 2166136261;
  for (const char of input) hash = Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0;
  const region = ['Patos','Campina Grande','Monteiro','Guarabira'][hash % 4];
  return {code: 'LAB' + String(lab.id).padStart(2,'0') + '-' + hash.toString(36).toUpperCase(), company: lab.company + ' · ' + region};
}
export const fresh = lab => ({
  code: {...lab.starter}, answers: prompts.map(()=>''), hints: 0, attempts: 0, results: [], submitted: false
});
export const progress = (work, lab) => Math.round(100 * (work?.results.filter(result => result.status === 'Aprovado').length || 0) / lab.checks.length);
export const status = work => !work ? 'Disponível' : work.submitted ? 'PDF pronto' : 'Em andamento';
export function load(raw) {
  const data = JSON.parse(raw);
  if (data?.schema !== 1 || !['light','dark'].includes(data.theme) || !data.work || !Array.isArray(data.history)) throw new Error('Formato de backup inválido.');
  const p = data.profile;
  if (p !== null && (!p || typeof p.name !== 'string' || !p.name.trim() || typeof p.registration !== 'string' || !p.registration.trim() || !['Manhã','Noite'].includes(p.shift))) throw new Error('Identificação inválida.');
  for (const [id, work] of Object.entries(data.work)) {
    if (!/^(?:[1-9]|1[0-2])$/.test(id) || !work?.code || !files.every(file=>typeof work.code[file]==='string') || !Array.isArray(work.answers) || work.answers.length !== prompts.length || work.answers.some(answer=>typeof answer!=='string') || !Number.isInteger(work.hints) || work.hints<0 || work.hints>3 || !Number.isInteger(work.attempts) || work.attempts<0 || !Array.isArray(work.results) || work.results.length>10 || work.results.some(r=>!r || typeof r.title!=='string' || typeof r.help!=='string' || !['Aprovado','Reprovado','Erro de execução'].includes(r.status)) || typeof work.submitted!=='boolean') throw new Error('Atividade incompatível no backup.');
    if (work.practice !== undefined && (!work.practice || !files.every(file => typeof work.practice[file] === 'string'))) throw new Error('Prática incompatível no backup.');
  }
  if (data.history.some(e=>!e || typeof e.text!=='string' || !Number.isFinite(Date.parse(e.at)))) throw new Error('Histórico inválido.');
  return data;
}
