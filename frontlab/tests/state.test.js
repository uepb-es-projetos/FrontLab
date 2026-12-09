import {test} from 'node:test';
import assert from 'node:assert/strict';
import {labs} from '../src/labs.js';
import {teachByLab} from '../src/teach.js';
import {labExperiments} from '../src/experiments.js';
import {labChallenges} from '../src/challenges.js';
import {renderCodeDiff} from '../src/diff.js';
import {
  activity,
  challengesProgress,
  empty,
  ensureChallengeWork,
  experimentProgress,
  fresh,
  load,
  progress
} from '../src/state.js';

test('catálogo completo e critérios executáveis', () => {
  assert.deepEqual(labs.map(lab => lab.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const lab of labs) {
    assert.ok(lab.example && lab.exercise && lab.hints.length === 3);
    assert.ok(lab.checks.length >= 2 && lab.checks.every(check => typeof check.run === 'function'));
    assert.ok(teachByLab[lab.id]?.length >= 1, `Ensino ausente no LAB ${lab.id}`);
    assert.ok(labExperiments[lab.id]?.length >= 1, `Experimentos ausentes no LAB ${lab.id}`);
    assert.ok(labChallenges[lab.id]?.length >= 1, `Desafios ausentes no LAB ${lab.id}`);
  }
  assert.equal(labExperiments[1].length, 10, 'LAB 01 deve ter os 10 microexperimentos');
});

test('experimentos constroem código sincronizado e restauração ao padrão', () => {
  for (const [labId, exps] of Object.entries(labExperiments)) {
    for (const exp of exps) {
      const original = exp.build(exp.defaultParams);
      assert.ok(typeof original.html === 'string' && typeof original.css === 'string' && typeof original.js === 'string');
      assert.ok(original.happened && original.testYourself, `Explicação ausente em ${exp.id} (LAB ${labId})`);
    }
  }
  const exp1 = labExperiments[1][0];
  const removed = exp1.build({requiredNome: false});
  const restored = exp1.build(exp1.defaultParams);
  assert.ok(!removed.html.includes('required'));
  assert.ok(restored.html.includes('required'));
  const diffHtml = renderCodeDiff(restored.html, removed.html, 'HTML');
  assert.ok(diffHtml.includes('diff-del') && diffHtml.includes('Código modificado'));
});

test('identificador reproduzível e específico da matrícula e laboratório', () => {
  const profile = {registration: '20261234'};
  assert.deepEqual(activity(profile, labs[0]), activity({...profile}, labs[0]));
  assert.notEqual(activity(profile, labs[0]).code, activity(profile, labs[1]).code);
  assert.notEqual(activity(profile, labs[0]).code, activity({registration: '20261235'}, labs[0]).code);
});

test('progresso separado entre práticas em sala e desafios em casa e backup válido', () => {
  const state = empty();
  state.work[1] = fresh(labs[0]);
  state.work[1].results = [{title: 'Critério', help: 'Orientação', status: 'Aprovado'}];
  assert.equal(progress(state.work[1], labs[0]), 33);

  state.work[1].explored = ['lab1-required', 'lab1-email'];
  assert.equal(experimentProgress(state.work[1], labExperiments[1]), 20);
  assert.equal(challengesProgress(state.work[1], labChallenges[1]), 0);

  const ch0 = labChallenges[1][0];
  const cw = ensureChallengeWork(state.work[1], ch0);
  cw.results = ch0.checks.map(c => ({title: c.title, help: c.help, status: 'Aprovado'}));
  cw.answer = 'Removi o atributo required do campo matrícula.';
  assert.equal(challengesProgress(state.work[1], labChallenges[1]), 25);

  assert.deepEqual(load(JSON.stringify(state)), state);
  assert.throws(() => load('{"schema":2}'));
});
