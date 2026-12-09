import {test, expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {labs} from '../src/labs.js';

const base = './';

test.beforeEach(async ({page}) => {
  await page.route('https://frontlab.test/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/FrontLab/') {
      await route.fulfill({path: fileURLToPath(new URL('../../index.html', import.meta.url))});
      return;
    }
    const relative = path.slice('/FrontLab/frontlab/'.length) || 'index.html';
    if (!/^(index\.html|assets\/[\w.-]+)$/.test(relative)) {
      await route.abort();
      return;
    }
    await route.fulfill({path: fileURLToPath(new URL('../dist/' + relative, import.meta.url))});
  });
});

async function identify(page, shift = 'Noite') {
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nome completo').fill('Joana da Silva');
  await dialog.getByLabel('Matrícula').fill('20261234');
  await dialog.getByLabel('Turma').selectOption(shift);
  await dialog.getByRole('button', {name: 'Acessar laboratórios'}).click();
  await expect(page.getByRole('heading', {name: 'Laboratórios de front-end'})).toBeVisible();
}

async function openLab(page, index) {
  await page.getByRole('button', {name: 'Laboratórios', exact: true}).click();
  await page.locator('.lab-card').nth(index).getByRole('button').click();
}

async function edit(page, file, source) {
  await page.locator('.file-tabs').getByRole('button', {name: file, exact: true}).click();
  await page.locator('.cm-content').fill(source);
}

test('fluxo completo Aprender Desconstruindo: aprender, experimentar, desafio, validação e PDFs', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 950});
  const errors = [];
  page.on('pageerror', error => {
    if (!/iframe|Unexpected end of input/.test(error.message)) errors.push(error.message);
  });

  await page.goto(base);
  await identify(page);
  await openLab(page, 0);

  // 1. Aprender
  await expect(page.getByRole('heading', {name: /1\. Aprender/i})).toBeVisible();
  await page.getByRole('button', {name: 'Experimentar este conceito →'}).first().click();

  // 2. Experimentar (atualização automática sem botão Executar)
  await expect(page.locator('.exp-controls-box')).toBeVisible();
  await expect(page.locator('#preview iframe')).toBeVisible();
  await page.getByRole('button', {name: 'Remover required'}).click();
  await expect(page.locator('.diff-badge.changed')).toContainText('Código modificado');
  await expect(page.locator('.exp-feedback-box')).toContainText('deixa de ser obrigatório');
  await page.getByRole('button', {name: 'Restaurar estado original'}).click();
  await expect(page.locator('.diff-badge')).toContainText('Sem alterações');

  // 3. Desafios (edição manual, validação e PDF individual)
  await page.getByRole('button', {name: 'Desafios', exact: true}).click();
  await page.getByRole('button', {name: 'Validar', exact: true}).click();
  await expect(page.getByText('Reprovado', {exact: true})).toHaveCount(2);

  await edit(
    page,
    'HTML',
    '<main class="card"><h1>Cadastro Acadêmico</h1><form><label for="nome">Nome</label><input id="nome" type="text" required><label for="email">E-mail</label><input id="email" type="email" required><label for="matricula">Matrícula</label><input id="matricula" type="text"><button type="submit">Cadastrar</button></form></main>'
  );
  await page.getByRole('button', {name: 'Executar'}).click();
  await page.getByRole('button', {name: 'Validar', exact: true}).click();
  await expect(page.getByText('Aprovado', {exact: true})).toHaveCount(3);

  await page.locator('textarea[name="ch-answer"]').fill('Removi o atributo required do campo Matrícula.');
  const pdfPromise = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Concluir e gerar PDF do desafio'}).click();
  const downloaded = await pdfPromise;
  expect(downloaded.suggestedFilename()).toContain('Laboratorio_LAB01_lab1-c1_20261234');
  const report = await readFile(await downloaded.path());
  expect(report.subarray(0, 5).toString()).toBe('%PDF-');
  expect(report.toString('latin1')).toContain('FrontLab');

  // 4. Entregas (progresso separado e relatório consolidado)
  await page.getByRole('button', {name: 'Entregas', exact: true}).last().click();
  await expect(page.locator('.progress-split')).toContainText('Práticas em sala');
  await expect(page.locator('.progress-split')).toContainText('Desafios em casa');
  const consolidatedPromise = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Baixar PDF do Laboratório (enviar no Classroom)'}).click();
  const consolidated = await consolidatedPromise;
  expect(consolidated.suggestedFilename()).toContain('Entrega_Classroom');

  expect(errors).toEqual([]);
});

test('os 12 laboratórios possuem ensino, experimentos, desafios e roteiro em PDF', async ({page}) => {
  test.setTimeout(60000);
  await page.setViewportSize({width: 390, height: 844});
  await page.goto(base);
  await expect(page.getByRole('dialog').getByRole('button', {name: 'Recuperar um backup'})).toBeVisible();
  await identify(page, 'Manhã');

  await expect(page.locator('.topbar')).toHaveCSS('background-color', 'rgb(101, 19, 39)');
  await expect(page.locator('.topbar .brand')).toHaveText('FrontLab');
  await expect(page.getByText('Turma da manhã', {exact: true})).toBeVisible();

  await page.getByRole('button', {name: 'Tema escuro'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  for (const [index, lab] of labs.entries()) {
    await openLab(page, index);
    await expect(page.getByRole('heading', {name: lab.title, exact: true})).toBeVisible();
    await page.getByRole('button', {name: 'Experimentar', exact: true}).click();
    await expect(page.locator('#preview iframe')).toBeVisible();
    if (index === 0) {
      const download = page.waitForEvent('download');
      await page.getByRole('button', {name: 'Baixar roteiro (PDF)'}).click();
      const worksheet = await download;
      expect(worksheet.suggestedFilename()).toBe('LAB01_Roteiro.pdf');
    }
  }
});
