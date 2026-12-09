import {test,expect} from '@playwright/test';
import JSZip from 'jszip';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {labs} from '../src/labs.js';

const base='./';
test.beforeEach(async({page})=>{
  await page.route('https://frontlab.test/**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/FrontLab/'){
      await route.fulfill({path:fileURLToPath(new URL('../../index.html',import.meta.url))});
      return;
    }
    const relative=path.slice('/FrontLab/frontlab/'.length) || 'index.html';
    if(!/^(index\.html|assets\/[\w.-]+)$/.test(relative)){
      await route.abort();
      return;
    }
    await route.fulfill({path:fileURLToPath(new URL('../dist/'+relative,import.meta.url))});
  });
});
async function identify(page,shift='Noite'){
  const dialog=page.getByRole('dialog');
  await dialog.getByLabel('Nome completo').fill('Joana da Silva');
  await dialog.getByLabel('Matrícula').fill('20261234');
  await dialog.getByLabel('Turma').selectOption(shift);
  await dialog.getByRole('button',{name:'Acessar laboratórios'}).click();
  await expect(page.getByRole('heading',{name:'Laboratórios de front-end'})).toBeVisible();
}
async function openLab(page, index){
  await page.getByRole('button',{name:'Laboratórios',exact:true}).click();
  await page.locator('.lab-card').nth(index).getByRole('button').click();
  await page.getByRole('button',{name:'Desafio profissional',exact:true}).click();
}
async function edit(page,file,source){
  await page.locator('.file-tabs').getByRole('button',{name:file,exact:true}).click();
  await page.locator('.cm-content').fill(source);
}
test('estudante, editor, validação, rascunho, reflexão e arquivos finais',async({page})=>{
  await page.setViewportSize({width:1440,height:950});
  const errors=[];
  page.on('pageerror',error=>{if(!/iframe|Unexpected end of input/.test(error.message))errors.push(error.message);});
  await page.goto(base);
  await identify(page);
  await openLab(page,0);
  await page.getByRole('button',{name:'Validar',exact:true}).click();
  await expect(page.getByText('Reprovado',{exact:true})).toHaveCount(3);
  await edit(page,'HTML','<main><h1>Cadastro</h1><form><label>Nome <input required></label><label>E-mail <input required type="email"></label><button>Cadastrar</button></form></main>');
  await edit(page,'CSS','h1 { color: #17624b; }');
  await edit(page,'JavaScript','console.log("FrontLab funcionando");');
  await page.getByRole('button',{name:'Executar'}).click();
  await page.getByText('Console do JavaScript',{exact:true}).click();
  await expect(page.locator('#console-output')).toContainText('FrontLab funcionando');
  const preview=page.frameLocator('#preview iframe');
  await expect(preview.getByRole('heading',{name:'Cadastro'})).toHaveCSS('color','rgb(23, 98, 75)');
  await page.getByRole('button',{name:'Validar',exact:true}).click();
  await expect(page.getByText('Aprovado',{exact:true})).toHaveCount(3);
  await page.getByText('Dicas para quando precisar',{exact:true}).click();
  await page.getByRole('button',{name:'Mostrar dica 1'}).click();
  await expect(page.getByText('Organize a página por função.')).toBeVisible();
  await page.locator('textarea').first().fill('Cadastros sem estrutura.');
  await page.reload();
  await openLab(page,0);
  await expect(page.locator('textarea').first()).toHaveValue('Cadastros sem estrutura.');
  await expect(page.getByText('Aprovado',{exact:true})).toHaveCount(3);
  for(const textarea of await page.locator('textarea').all())await textarea.fill('Resposta reflexiva de teste.');
  const pdf = page.waitForEvent('download');
  await page.getByRole('button',{name:'Finalizar e baixar PDF'}).click();
  const downloaded=await pdf;
  expect(downloaded.suggestedFilename()).toBe('Laboratorio_LAB01_20261234_Joana_da_Silva_Noite.pdf');
  const report=await readFile(await downloaded.path());
  expect(report.subarray(0,5).toString()).toBe('%PDF-');
  expect(report.toString('latin1')).toContain('Turmas de LAB');
  const repeatPdf=page.waitForEvent('download');
  await page.getByRole('button',{name:'Baixar PDF novamente'}).click();
  expect((await repeatPdf).suggestedFilename()).toBe(downloaded.suggestedFilename());
  await page.getByText('Guardar uma cópia do código',{exact:true}).click();
  const zip=page.waitForEvent('download');
  await page.getByRole('button',{name:'Exportar projeto ZIP'}).click();
  const archive=await JSZip.loadAsync(await readFile(await (await zip).path()));
  expect(Object.keys(archive.files)).toEqual(expect.arrayContaining(['index.html','style.css','script.js','README.md','validacoes.json',downloaded.suggestedFilename()]));
  const results=JSON.parse(await archive.file('validacoes.json').async('string'));
  expect(results.percentual).toBe(100);
  expect(results.tentativas).toBe(2);
  expect(errors).toEqual([]);
});

test('os 12 laboratórios têm roteiro em PDF e práticas verificáveis',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:390,height:844});
  await page.goto(base);
  await expect(page.getByRole('dialog').getByRole('button',{name:'Recuperar um backup'})).toBeVisible();
  await identify(page,'Manhã');
  await expect(page.getByText('Guia da professora',{exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Painel',exact:true})).toHaveCount(0);
  await expect(page.getByText('FrontLab',{exact:true})).toHaveCount(0);
  await expect(page.locator('.topbar')).toHaveCSS('background-color','rgb(101, 19, 39)');
  await expect(page.getByText('Turma da manhã',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Tema escuro'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  for(const [index,lab] of labs.entries()){
    await openLab(page,index);
    await expect(page.getByRole('heading',{name:lab.title,exact:true})).toBeVisible();
    const download=page.waitForEvent('download');
    await page.getByRole('button',{name:'Baixar PDF do laboratório'}).click();
    const worksheet=await download;
    expect(worksheet.suggestedFilename()).toBe('LAB'+String(lab.id).padStart(2,'0')+'_Roteiro.pdf');
    const contents=(await readFile(await worksheet.path())).toString('latin1');
    expect(contents.startsWith('%PDF-')).toBe(true);
    expect(contents).toContain('2. Praticar');
    expect(contents).toContain('3. Resolver o desafio');
    await page.getByRole('button',{name:'Praticar',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Praticar',exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Editor',exact:true}).click();
    await expect(page.locator('.cm-content')).toBeVisible();
    await page.getByRole('button',{name:'Conferir prática'}).click();
    await expect(page.locator('#practice-feedback')).toContainText('A meta ainda não foi atingida');
    await expect(page.locator('#preview iframe')).toBeVisible();
  }
  await page.locator('#viewport').selectOption('375');
  await expect(page.locator('#preview iframe')).toHaveCSS('width','375px');
});

test('backup recuperável e identificação determinística',async({page})=>{
  await page.goto(base);
  await identify(page);
  await openLab(page,1);
  const headline=await page.locator('.challenge-id').textContent();
  await page.getByRole('button',{name:'Configurações',exact:true}).click();
  const waiting=page.waitForEvent('download');
  await page.getByRole('button',{name:'Exportar backup'}).click();
  const file=await waiting;
  page.on('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'Excluir meus dados'}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button',{name:'Recuperar um backup'}).click();
  await page.locator('#backup-file').setInputFiles({name:'FrontLab_backup.json',mimeType:'application/json',buffer:await readFile(await file.path())});
  await expect(page.getByRole('heading',{name:'Laboratórios de front-end'})).toBeVisible();
  await openLab(page,1);
  await expect(page.locator('.challenge-id')).toHaveText(headline);
});

test('valida ambos os tamanhos do desafio de responsividade',async({page})=>{
  await page.setViewportSize({width:1440,height:950});
  await page.goto(base);
  await identify(page);
  await openLab(page,3);
  await page.getByRole('button',{name:'Validar',exact:true}).click();
  await expect(page.getByText('Reprovado',{exact:true})).toHaveCount(2);
  await edit(page,'CSS','main { display: grid; gap: 1rem; } @media (min-width: 600px) { main { grid-template-columns: 1fr 1fr; } }');
  await page.getByRole('button',{name:'Validar',exact:true}).click();
  await expect(page.getByText('Aprovado',{exact:true})).toHaveCount(2);
});

test('console e privacidade do iframe',async({page})=>{
  await page.setViewportSize({width:1440,height:950});
  await page.goto(base);
  await identify(page);
  await openLab(page,9);
  await page.getByRole('button',{name:'Validar',exact:true}).click();
  await expect(page.getByText('Erro de execução',{exact:true})).toHaveCount(3);
  await expect(page.locator('#console-output')).toContainText('SyntaxError');
  await edit(page,'JavaScript', 'try { console.log(parent.localStorage.length); } catch (error) { console.log(error.name); }');
  await page.getByRole('button',{name:'Executar'}).click();
  await expect(page.locator('#console-output')).toContainText('SecurityError');
  await expect(page.locator('#preview iframe')).toHaveAttribute('sandbox','allow-scripts allow-forms');
});



test('página inicial abre a compilação pelo caminho relativo do Pages',async({page})=>{
  await page.goto('https://frontlab.test/FrontLab/');
  await expect(page.getByRole('heading',{name:'Turmas de LAB',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Abrir laboratórios'}).click();
  await expect(page).toHaveURL('https://frontlab.test/FrontLab/frontlab/');
  await expect(page).toHaveTitle('Laboratórios de front-end · Turmas de LAB · UEPB');
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('formulário executa a regra nativa e confirma o envio válido',async({page})=>{
  await page.setViewportSize({width:1440,height:950});
  await page.goto(base);
  await identify(page);
  await openLab(page,5);
  await edit(page,'HTML','<form><label>Nome <input required></label><label>E-mail <input required type="email"></label><button>Cadastrar</button></form><p role="status"></p>');
  await edit(page,'JavaScript','document.querySelector("form").onsubmit = event => { event.preventDefault(); document.querySelector("[role=status]").textContent = "Cadastro confirmado"; };');
  await page.getByRole('button',{name:'Validar',exact:true}).click();
  await expect(page.getByText('Aprovado',{exact:true})).toHaveCount(2);
});

test('prática de HTML dá feedback, salva o rascunho e mantém o desafio independente',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto(base);
  await identify(page);
  await page.locator('.lab-card').first().getByRole('button').click();
  await expect(page.getByRole('heading',{name:'Aprender',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Avançar para a prática'}).click();
  await expect(page.getByText('O rótulo E-mail não leva ao campo.',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Conferir prática'}).click();
  await expect(page.locator('#practice-feedback')).toContainText('A meta ainda não foi atingida');
  await page.getByRole('button',{name:'Ir para o editor'}).click();
  const solution='<main><h1>Contato</h1><label>E-mail <input type="email"></label></main>';
  await edit(page,'HTML',solution);
  await page.getByRole('button',{name:'Conferir prática'}).click();
  await expect(page.locator('#practice-feedback')).toContainText('Funcionou.');
  await page.reload();
  await page.locator('.lab-card').first().getByRole('button').click();
  await page.getByRole('button',{name:'Praticar',exact:true}).click();
  await expect(page.locator('.cm-content')).toHaveText(solution);
  await page.getByRole('button',{name:'Abrir o desafio'}).click();
  await expect(page.getByText('Teste antes de entregar.',{exact:true})).toBeVisible();
  await expect(page.locator('.cm-content')).not.toHaveText(solution);
  await page.getByRole('button',{name:'Validar',exact:true}).click();
  await expect(page.getByText('Reprovado',{exact:true}).first()).toBeVisible();
});

test('a verificação aceita um contorno de foco correto no iframe isolado',async({page})=>{
  await page.goto(base);
  await identify(page);
  await openLab(page,6);
  await page.getByRole('button',{name:'Praticar',exact:true}).click();
  await edit(page,'CSS','a:focus { outline: 3px solid #821a30; }');
  await page.getByRole('button',{name:'Conferir prática'}).click();
  await expect(page.locator('#practice-feedback')).toContainText('Funcionou.');
});
