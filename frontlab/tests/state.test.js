import {test} from 'node:test';
import assert from 'node:assert/strict';
import {labs} from '../src/labs.js';
import {activity,empty,fresh,load,progress} from '../src/state.js';

test('catálogo completo e critérios executáveis',()=>{
  assert.deepEqual(labs.map(lab=>lab.id),[1,2,3,4,5,6,7,8,9,10,11,12]);
  for(const lab of labs){
    assert.ok(lab.example&&lab.exercise&&lab.hints.length===3);
    assert.ok(lab.checks.length>=2&&lab.checks.every(check=>typeof check.run==='function'));
  }
});
test('identificador reproduzível e específico da matrícula e laboratório',()=>{
  const profile={registration:'20261234'};
  assert.deepEqual(activity(profile,labs[0]),activity({...profile},labs[0]));
  assert.notEqual(activity(profile,labs[0]).code,activity(profile,labs[1]).code);
  assert.notEqual(activity(profile,labs[0]).code,activity({registration:'20261235'},labs[0]).code);
});
test('backup recupera códigos e rejeita esquema incorreto',()=>{
  const state=empty();
  state.work[1]=fresh(labs[0]);
  state.work[1].results=[{title:'Critério',help:'Orientação',status:'Aprovado'}];
  assert.equal(progress(state.work[1],labs[0]),33);
  assert.deepEqual(load(JSON.stringify(state)),state);
  assert.throws(()=>load('{"schema":2}'));
});
