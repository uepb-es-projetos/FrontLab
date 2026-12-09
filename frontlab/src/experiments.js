/**
 * Microexperimentos interativos "Aprender Desconstruindo" para os 12 laboratórios.
 * Cada laboratório parte de uma aplicação completa, funcional e estilizada.
 * Alterar qualquer controle atualiza automaticamente o código, o diff e a prévia ao vivo.
 */

const baseAppCss = `
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Segoe UI", system-ui, sans-serif; background: #faf6f6; color: #2e1e22; padding: 18px; line-height: 1.5; }
  .app-shell { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #ead9dd; border-radius: 12px; overflow: hidden; }
  .app-header { background: #651327; color: #fff; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .brand-row { display: flex; align-items: center; gap: 10px; }
  .brand-row img { width: 36px; height: 36px; border-radius: 8px; background: #fff; object-fit: cover; }
  .app-header a { color: #fbe9ee; font-size: 13px; }
  .app-body { padding: 18px; }
  .app-body h1, .app-body h2 { margin: 0 0 6px; color: #651327; }
  .desc { margin: 0 0 14px; color: #654f55; font-size: 14px; }
  .info-list { margin: 0 0 16px; padding-left: 20px; font-size: 13.5px; color: #4a373c; }
  .form-grid { display: grid; gap: 12px; }
  .field label { display: block; font-weight: 600; font-size: 13.5px; margin-bottom: 4px; cursor: pointer; }
  .field input, .field select { width: 100%; padding: 8px 10px; border: 1px solid #d5c1c7; border-radius: 7px; font: inherit; background: #fff; color: #2e1e22; }
  .field input:focus, .field select:focus { outline: 3px solid #2f6fde; outline-offset: 1px; }
  .btn-submit { background: #651327; color: #fff; border: 0; border-radius: 8px; padding: 10px 16px; font-weight: 600; cursor: pointer; margin-top: 4px; }
  .btn-submit:hover { background: #4d0d1d; }
  .status-msg { margin: 12px 0 0; padding: 8px 12px; border-radius: 7px; font-size: 13.5px; font-weight: 600; background: #eaf6ee; color: #0a6b2d; display: none; }
  .status-msg.show { display: block; }
`.trim();

const uepbLogoSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='8' fill='%23ffffff'/%3E%3Ctext x='50%25' y='56%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='13' font-weight='bold' fill='%23651327'%3EUEPB%3C/text%3E%3C/svg%3E";

function buildLab1Html(opts = {}) {
  const {
    requiredNome = true,
    emailType = 'email',
    linkLabel = true,
    hasPlaceholder = true,
    headingTag = 'h1',
    buttonType = 'submit',
    hasHref = true,
    imgSrc = 'valid',
    hasAlt = true,
    listTag = 'ul',
    swapFields = false
  } = opts;

  const nomeField = `      <div class="field">
        <label ${linkLabel ? 'for="nome"' : ''}>Nome completo</label>
        <input id="nome" type="text"${hasPlaceholder ? ' placeholder="Ex.: Maria Silva"' : ''}${requiredNome ? ' required' : ''}>
      </div>`;

  const emailField = `      <div class="field">
        <label for="email">E-mail institucional</label>
        <input id="email" type="${emailType}" placeholder="nome@uepb.edu.br" value="aluno_sem_arroba">
      </div>`;

  const matriculaField = `      <div class="field">
        <label for="matricula">Matrícula</label>
        <input id="matricula" type="text" placeholder="Ex.: 20261001" value="20261001">
      </div>`;

  const firstField = swapFields ? matriculaField : nomeField;
  const secondField = swapFields ? nomeField : matriculaField;

  const srcAttr = imgSrc === 'valid' ? `src="${uepbLogoSvg}"` : imgSrc === 'broken' ? 'src="imagem-inexistente.png"' : '';
  const altAttr = hasAlt ? ' alt="Brasão acadêmico da UEPB"' : '';
  const hrefAttr = hasHref ? ' href="#requisitos"' : '';

  return `<main class="app-shell">
  <header class="app-header">
    <div class="brand-row">
      <img ${srcAttr}${altAttr}>
      <strong>Portal Acadêmico UEPB</strong>
    </div>
    <a${hrefAttr}>Ver requisitos</a>
  </header>
  <section class="app-body">
    <${headingTag}>Cadastro Acadêmico</${headingTag}>
    <p class="desc">Preencha seus dados para participar do laboratório de Engenharia de Software II.</p>
    <${listTag} id="requisitos" class="info-list">
      <li>Curso: Ciência da Computação</li>
      <li>Turno: Manhã e Noite</li>
    </${listTag}>
    <form id="cadastro" class="form-grid">
${firstField}
${emailField}
${secondField}
      <div class="field">
        <label for="curso">Curso</label>
        <select id="curso">
          <option value="cc">Ciência da Computação</option>
          <option value="es">Engenharia de Software</option>
        </select>
      </div>
      <button class="btn-submit" type="${buttonType}">Cadastrar estudante</button>
    </form>
    <p id="feedback" class="status-msg" role="status"></p>
  </section>
</main>`;
}

const lab1Js = `const form = document.querySelector('#cadastro');
const feedback = document.querySelector('#feedback');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  feedback.textContent = 'Formulário enviado com sucesso!';
  feedback.classList.add('show');
});`;

/* ============================================================================
 * LAB 02 — Estilização com CSS (11 controles + Box Model visual)
 * ============================================================================ */
const lab2Html = `<main class="page">
  <article class="card">
    <span class="badge">Oficina Prática</span>
    <h1>Estilização com CSS</h1>
    <p>Observe como cores, tipografia, espaçamentos, bordas e sombras transformam a leitura e o destaque da interface.</p>
    <button class="cta">Inscrever-se agora</button>
  </article>
</main>`;

function buildLab2Css(p) {
  return `body {
  margin: 0;
  padding: 20px;
  background: #faf6f6;
  font-family: ${p.fontFamily};
}
.card {
  max-width: 520px;
  margin: ${p.margin}px auto;
  padding: ${p.padding}px;
  background: ${p.bg};
  color: ${p.color};
  border: ${p.borderWidth}px ${p.borderStyle} #651327;
  border-radius: ${p.radius}px;
  box-shadow: ${p.shadow ? '0 10px 24px rgba(101, 19, 39, 0.16)' : 'none'};
}
.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  color: #651327;
  background: #f9e9ec;
  padding: 3px 10px;
  border-radius: 999px;
}
.card h1 {
  margin: 10px 0 8px;
  font-size: ${p.fontSize}px;
  font-weight: ${p.fontWeight};
}
.card p {
  margin: 0 0 16px;
  line-height: 1.5;
}
.cta {
  background: #651327;
  color: #fff;
  border: 0;
  padding: 10px 18px;
  border-radius: ${p.radius}px;
  font-weight: 600;
  cursor: pointer;
}${p.hover ? `
.cta:hover {
  background: #2f6fde;
  transform: translateY(-1px);
}` : ''}`;
}

/* ============================================================================
 * LAB 03 — Layouts e organização de interfaces
 * ============================================================================ */
const lab3Html = `<div class="dash">
  <header class="topbar">
    <strong>Painel UEPB</strong>
    <nav class="menu">
      <a href="#alunos">Alunos</a>
      <a href="#turmas">Turmas</a>
      <a href="#notas">Notas</a>
    </nav>
  </header>
  <main class="cards">
    <article class="card"><h3>Alunos</h3><p>42 matriculados</p></article>
    <article class="card"><h3>Turmas</h3><p>Manhã e Noite</p></article>
    <article class="card"><h3>Notas</h3><p>Média 8,4</p></article>
    <article class="card"><h3>Entregas</h3><p>12 laboratórios</p></article>
  </main>
</div>`;

function buildLab3Css(p) {
  const containerRule = p.layoutMode === 'flex'
    ? `  display: flex;\n  flex-direction: ${p.flexDirection};\n  justify-content: ${p.justifyContent};\n  align-items: ${p.alignItems};\n  flex-wrap: wrap;\n  gap: ${p.gap}px;`
    : p.layoutMode === 'grid'
      ? `  display: grid;\n  grid-template-columns: repeat(${p.columns}, minmax(0, 1fr));\n  align-items: ${p.alignItems};\n  gap: ${p.gap}px;`
      : `  display: block;`;

  return `body { margin: 0; font-family: system-ui, sans-serif; background: #faf6f6; color: #2e1e22; padding: 14px; }
.topbar { display: flex; justify-content: space-between; align-items: center; background: #651327; color: #fff; padding: 10px 14px; border-radius: 10px; margin-bottom: 14px; }
.menu { display: flex; gap: 12px; }
.menu a { color: #fbe9ee; text-decoration: none; font-size: 13px; }
.cards {
${containerRule}
  min-height: 170px;
  padding: 12px;
  background: #fff;
  border: 1px dashed #c8aeb5;
  border-radius: 10px;
}
.card {
  background: #f9e9ec;
  border: 1px solid #651327;
  border-radius: 8px;
  padding: 12px 14px;
  min-width: 110px;
}
.card h3 { margin: 0 0 4px; font-size: 15px; color: #651327; }
.card p { margin: 0; font-size: 13px; }`;
}

/* ============================================================================
 * LAB 04 — Responsividade
 * ============================================================================ */
const lab4Html = `<main class="vitrine">
  <header class="hero">
    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='140'%3E%3Crect width='640' height='140' fill='%23651327'/%3E%3Ctext x='24' y='78' font-family='sans-serif' font-size='26' font-weight='bold' fill='%23ffffff'%3ERede Bairro Vivo · UEPB%3C/text%3E%3C/svg%3E" alt="Banner da Rede Bairro Vivo">
  </header>
  <section class="grade">
    <article class="bloco"><h2>Feira Local</h2><p>Exposição de projetos comunitários no campus.</p></article>
    <article class="bloco"><h2>Oficinas Abertas</h2><p>Inscrições gratuitas para estudantes.</p></article>
    <article class="bloco"><h2>Monitoria</h2><p>Atendimento presencial e remoto.</p></article>
  </section>
</main>`;

function buildLab4Css(p) {
  const widthRule = p.fixedWidth ? 'width: 780px;' : 'width: 100%; max-width: 960px;';
  const imgRule = p.responsiveImg ? 'max-width: 100%; height: auto;' : 'width: 640px; max-width: none;';
  const mediaBlock = p.mediaEnabled
    ? `@media (min-width: 650px) {\n  .grade {\n    grid-template-columns: repeat(${p.desktopCols}, minmax(0, 1fr));\n  }\n}`
    : `/* @media query desativada: layout permanece fixo em 1 coluna */`;

  return `body { margin: 0; font-family: system-ui, sans-serif; background: #faf6f6; color: #2e1e22; padding: 14px; }
.vitrine {
  ${widthRule}
  margin: 0 auto;
  background: #fff;
  border: 1px solid #ead9dd;
  border-radius: 10px;
  padding: 14px;
}
.hero img {
  display: block;
  border-radius: 8px;
  ${imgRule}
}
.grade {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-top: 14px;
}
.bloco { background: #f9e9ec; border: 1px solid #c99ca8; border-radius: 8px; padding: 12px; }
.bloco h2 { margin: 0 0 4px; font-size: 16px; color: #651327; }
.bloco p { margin: 0; font-size: 13.5px; }
${mediaBlock}`;
}

/* ============================================================================
 * LAB 05 — JavaScript, DOM e Eventos
 * ============================================================================ */
const lab5Html = `<main class="painel">
  <h2>Controle de Vagas e Tarefas</h2>
  <p>Vagas restantes: <strong id="contador">3</strong></p>
  <div class="acoes">
    <button id="btn-reservar" class="btn">Reservar vaga</button>
    <button id="btn-menu" class="btn sec">Abrir detalhes</button>
  </div>
  <div id="modal" class="modal" hidden>
    <p id="modal-msg">Inscrição aberta para Engenharia de Software II.</p>
    <button id="btn-fechar" class="btn sec">Fechar</button>
  </div>
</main>`;

const lab5Css = `body { font-family: system-ui, sans-serif; padding: 16px; background: #faf6f6; color: #2e1e22; }
.painel { background: #fff; border: 1px solid #ead9dd; border-radius: 10px; padding: 16px; max-width: 480px; }
.acoes { display: flex; gap: 8px; flex-wrap: wrap; }
.btn { background: #651327; color: #fff; border: 0; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }
.btn.sec { background: #f9e9ec; color: #651327; border: 1px solid #d5b4be; }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }
.esgotado { color: #b00020; text-decoration: line-through; }
.modal { margin-top: 12px; padding: 12px; border: 1px solid #651327; border-radius: 8px; background: #fff8fa; }`;

function buildLab5Js(p) {
  const clickHandler = p.clickEnabled
    ? `btnReservar.addEventListener('click', () => {\n  ${p.callFn ? 'atualizarVagas();' : '// Chamada atualizarVagas() removida!'}\n});`
    : `// Evento de clique desativado!`;

  const condition = p.guardZero
    ? `if (vagas > 0) {\n    vagas = vagas - ${p.step};\n  }\n  if (vagas <= 0) {\n    vagas = 0;\n    btnReservar.disabled = true;\n  }`
    : `// Condição de parada removida: vagas pode ficar negativo!\n  vagas = vagas - ${p.step};`;

  const domUpdate = p.updateText
    ? `contador.textContent = vagas;`
    : `// Atualização de contador.textContent removida!`;

  const classUpdate = p.toggleClass
    ? `if (vagas === 0) contador.classList.add('esgotado');`
    : `// Manipulação de classList removida!`;

  const modalCode = p.modalEnabled
    ? `btnMenu.onclick = () => { modal.hidden = false; };\nbtnFechar.onclick = () => { modal.hidden = true; };`
    : `// Abertura e fechamento de modal desativados!`;

  return `let vagas = ${p.initial};
const contador = document.querySelector('#contador');
const btnReservar = document.querySelector('#btn-reservar');
const btnMenu = document.querySelector('#btn-menu');
const btnFechar = document.querySelector('#btn-fechar');
const modal = document.querySelector('#modal');
contador.textContent = vagas;

function atualizarVagas() {
  ${condition}
  ${domUpdate}
  ${classUpdate}
}

${clickHandler}
${modalCode}`;
}

/* ============================================================================
 * Exported Map of Experiments by Lab ID (1..12)
 * ============================================================================ */
export const labExperiments = {
  1: [
    {
      id: 'lab1-required',
      concept: 'Atributo required (Campos obrigatórios)',
      understand: 'O atributo required impede o envio do formulário pelo navegador enquanto o campo estiver vazio.',
      file: 'html',
      defaultParams: { requiredNome: true },
      controls: [
        { type: 'buttons', key: 'requiredNome', label: 'Controle do atributo required no campo Nome', options: [
          { value: false, label: 'Remover required' },
          { value: true, label: 'Adicionar required' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ requiredNome: p.requiredNome }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.requiredNome
          ? 'Com required ativo, o navegador bloqueia o envio se o campo "Nome completo" estiver vazio e exibe um aviso automático.'
          : 'Ao remover required, o campo "Nome completo" deixa de ser obrigatório e o formulário pode ser enviado mesmo em branco.',
        testYourself: 'Deixe o campo "Nome completo" vazio e clique em "Cadastrar estudante" antes e depois de remover o atributo.'
      })
    },
    {
      id: 'lab1-email',
      concept: 'Tipos de campos (type="email")',
      understand: 'O atributo type="email" ativa a validação nativa de formato de endereço eletrônico (presença de @ e domínio).',
      file: 'html',
      defaultParams: { emailType: 'email' },
      controls: [
        { type: 'buttons', key: 'emailType', label: 'Tipo do campo E-mail', options: [
          { value: 'text', label: 'Transformar em campo de texto' },
          { value: 'email', label: 'Restaurar campo de e-mail' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ emailType: p.emailType, requiredNome: false }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.emailType === 'email'
          ? 'Com type="email", o navegador recusa o valor de teste "aluno_sem_arroba" porque não possui "@".'
          : 'Ao trocar para type="text", a validação nativa de e-mail é desativada e "aluno_sem_arroba" é aceito normalmente.',
        testYourself: 'Clique em "Cadastrar estudante" com o valor "aluno_sem_arroba" no e-mail e observe a diferença.'
      })
    },
    {
      id: 'lab1-label',
      concept: 'Associação de rótulos (label, for e id)',
      understand: 'Ligar <label for="id"> ao <input id="id"> permite focar o campo ao clicar no texto e ajuda leitores de tela.',
      file: 'html',
      defaultParams: { linkLabel: true },
      controls: [
        { type: 'buttons', key: 'linkLabel', label: 'Vínculo entre rótulo e campo Nome', options: [
          { value: false, label: 'Desvincular rótulo' },
          { value: true, label: 'Vincular rótulo' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ linkLabel: p.linkLabel }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.linkLabel
          ? 'Com for="nome" apontando para id="nome", clicar no texto "Nome completo" move o cursor direto para o campo.'
          : 'Sem o atributo for="nome", clicar no texto "Nome completo" não faz nada e o campo perde a associação acessível.',
        testYourself: 'Clique diretamente na palavra "Nome completo" na prévia e veja se a borda azul de foco aparece no campo.'
      })
    },
    {
      id: 'lab1-placeholder',
      concept: 'Texto de dica (placeholder)',
      understand: 'O placeholder exibe um exemplo temporário dentro do campo vazio, sem substituir o rótulo (<label>).',
      file: 'html',
      defaultParams: { hasPlaceholder: true },
      controls: [
        { type: 'buttons', key: 'hasPlaceholder', label: 'Atributo placeholder no campo Nome', options: [
          { value: false, label: 'Remover placeholder' },
          { value: true, label: 'Restaurar placeholder' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ hasPlaceholder: p.hasPlaceholder }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.hasPlaceholder
          ? 'O texto de exemplo "Ex.: Maria Silva" orienta o formato esperado dentro do campo vazio.'
          : 'A dica visual desaparece do campo, mas o campo e o rótulo continuam funcionando normalmente.',
        testYourself: 'Observe o campo "Nome completo" vazio e digite algo para ver que ele continua aceitando texto.'
      })
    },
    {
      id: 'lab1-headings',
      concept: 'Títulos e semântica (h1, h2, p)',
      understand: 'Tags de título (h1, h2) comunicam hierarquia de importância para o usuário, buscadores e leitores de tela.',
      file: 'html',
      defaultParams: { headingTag: 'h1' },
      controls: [
        { type: 'buttons', key: 'headingTag', label: 'Tag do título principal', options: [
          { value: 'h1', label: 'Usar <h1>' },
          { value: 'h2', label: 'Usar <h2>' },
          { value: 'p', label: 'Usar <p>' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ headingTag: p.headingTag }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.headingTag === 'h1'
          ? '<h1> define o título principal da página, com maior tamanho e significado semântico de topo.'
          : p.headingTag === 'h2'
            ? '<h2> representa um subtítulo de nível inferior, visualmente menor que o <h1>.'
            : '<p> transforma o título em um parágrafo comum, perdendo a hierarquia e o destaque visual de cabeçalho.',
        testYourself: 'Compare o tamanho e o destaque da frase "Cadastro Acadêmico" ao alternar entre h1, h2 e p.'
      })
    },
    {
      id: 'lab1-button',
      concept: 'Tipos de botões (submit vs button)',
      understand: 'Um botão type="submit" dispara o envio do formulário; type="button" é apenas um botão neutro sem envio automático.',
      file: 'html',
      defaultParams: { buttonType: 'submit' },
      controls: [
        { type: 'buttons', key: 'buttonType', label: 'Tipo do botão de cadastro', options: [
          { value: 'button', label: 'Trocar para type="button"' },
          { value: 'submit', label: 'Restaurar type="submit"' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ buttonType: p.buttonType, requiredNome: false, emailType: 'text' }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.buttonType === 'submit'
          ? 'Com type="submit", clicar no botão envia o formulário e exibe a mensagem verde "Formulário enviado com sucesso!".'
          : 'Com type="button", o clique não dispara o evento submit do formulário e nenhuma mensagem de envio aparece.',
        testYourself: 'Clique em "Cadastrar estudante" nos dois modos e observe se a confirmação aparece abaixo do formulário.'
      })
    },
    {
      id: 'lab1-link',
      concept: 'Links e atributo href',
      understand: 'O atributo href define o destino de navegação do elemento <a>; sem href, ele deixa de ser um link interativo.',
      file: 'html',
      defaultParams: { hasHref: true },
      controls: [
        { type: 'buttons', key: 'hasHref', label: 'Atributo href no link "Ver requisitos"', options: [
          { value: false, label: 'Remover href' },
          { value: true, label: 'Restaurar href' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ hasHref: p.hasHref }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.hasHref
          ? 'Com href="#requisitos", o elemento fica sublinhado, recebe foco via Tab e navega até a seção de requisitos.'
          : 'Sem href, o <a> perde o sublinhado, o cursor de link e deixa de ser navegável por clique ou teclado.',
        testYourself: 'Passe o mouse e clique em "Ver requisitos" no cabeçalho antes e depois de remover o href.'
      })
    },
    {
      id: 'lab1-image',
      concept: 'Imagens (src e alt)',
      understand: 'src indica o endereço da imagem; alt fornece a descrição textual exibida se a imagem falhar ou lida por leitores de tela.',
      file: 'html',
      defaultParams: { imgSrc: 'valid', hasAlt: true },
      controls: [
        { type: 'buttons', key: 'imgSrc', label: 'Atributo src da imagem', options: [
          { value: 'valid', label: 'src válido' },
          { value: 'broken', label: 'src quebrado' }
        ]},
        { type: 'buttons', key: 'hasAlt', label: 'Atributo alt (acessibilidade)', options: [
          { value: false, label: 'Remover alt' },
          { value: true, label: 'Restaurar alt' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ imgSrc: p.imgSrc, hasAlt: p.hasAlt }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.imgSrc === 'broken'
          ? (p.hasAlt
              ? 'Com o src quebrado e alt presente, o navegador exibe o texto alternativo "Brasão acadêmico da UEPB" no lugar da imagem.'
              : 'Com o src quebrado e sem alt, aparece apenas um ícone de erro sem nenhuma informação para o usuário.')
          : (p.hasAlt
              ? 'A imagem carrega normalmente e leitores de tela conseguem descrevê-la usando o atributo alt.'
              : 'A imagem aparece na tela, mas usuários de leitores de tela não saberão o que ela representa.'),
        testYourself: 'Teste "src quebrado" com e sem "alt" para ver o papel do texto alternativo.'
      })
    },
    {
      id: 'lab1-lists',
      concept: 'Listas (ul vs ol)',
      understand: '<ul> cria lista com marcadores (sem ordem numérica); <ol> cria lista numerada para sequências.',
      file: 'html',
      defaultParams: { listTag: 'ul' },
      controls: [
        { type: 'buttons', key: 'listTag', label: 'Tipo de lista dos requisitos', options: [
          { value: 'ul', label: 'Lista não ordenada (<ul>)' },
          { value: 'ol', label: 'Lista ordenada (<ol>)' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ listTag: p.listTag }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.listTag === 'ul'
          ? '<ul> exibe marcadores (bolinhas), indicando itens sem ordem obrigatória.'
          : '<ol> exibe números (1, 2...), indicando sequência ou prioridade.',
        testYourself: 'Observe a lista abaixo da descrição mudar automaticamente de bolinhas para números.'
      })
    },
    {
      id: 'lab1-tab-order',
      concept: 'Navegação pelo teclado (Ordem no DOM)',
      understand: 'A tecla Tab percorre os campos na exata ordem em que aparecem no código HTML.',
      file: 'html',
      defaultParams: { swapFields: false },
      controls: [
        { type: 'buttons', key: 'swapFields', label: 'Ordem dos campos Nome e Matrícula no HTML', options: [
          { value: false, label: 'Ordem original (Nome → E-mail → Matrícula)' },
          { value: true, label: 'Inverter Nome e Matrícula' }
        ]}
      ],
      build: p => ({
        html: buildLab1Html({ swapFields: p.swapFields }),
        css: baseAppCss,
        js: lab1Js,
        happened: p.swapFields
          ? 'Ao mover Matrícula antes de Nome no HTML, a ordem visual e a sequência do Tab mudam para Matrícula → E-mail → Nome.'
          : 'Na ordem original, o foco segue Nome → E-mail → Matrícula → Curso → Botão.',
        testYourself: 'Clique no primeiro campo da prévia e pressione Tab e Shift + Tab para sentir a mudança na ordem.'
      })
    }
  ],

  2: [
    {
      id: 'lab2-colors',
      concept: 'Cores (background e color)',
      understand: 'background define a cor de fundo da caixa; color define a cor do texto, garantindo contraste e leitura.',
      file: 'css',
      defaultParams: { bg: '#ffffff', color: '#2e1e22', fontSize: 24, fontWeight: '700', fontFamily: 'system-ui, sans-serif', borderWidth: 2, borderStyle: 'solid', radius: 12, shadow: true, padding: 22, margin: 12, hover: true },
      controls: [
        { type: 'color', key: 'bg', label: 'Cor de fundo do cartão' },
        { type: 'color', key: 'color', label: 'Cor do texto' }
      ],
      build: p => ({
        html: lab2Html,
        css: buildLab2Css(p),
        js: '',
        happened: `Fundo definido como ${p.bg} e texto como ${p.color}. Cores com baixo contraste dificultam a leitura.`,
        testYourself: 'Experimente colocar fundo escuro com texto escuro e depois restaure um contraste legível.'
      })
    },
    {
      id: 'lab2-typography',
      concept: 'Tipografia (font-size, font-weight, font-family)',
      understand: 'Controla o tamanho, a espessura e a família da fonte para criar hierarquia visual clara.',
      file: 'css',
      defaultParams: { bg: '#ffffff', color: '#2e1e22', fontSize: 24, fontWeight: '700', fontFamily: 'system-ui, sans-serif', borderWidth: 2, borderStyle: 'solid', radius: 12, shadow: true, padding: 22, margin: 12, hover: true },
      controls: [
        { type: 'range', key: 'fontSize', label: 'Tamanho do título (px)', min: 14, max: 38, step: 2, unit: 'px' },
        { type: 'buttons', key: 'fontWeight', label: 'Peso da fonte', options: [
          { value: '400', label: 'Normal (400)' },
          { value: '700', label: 'Negrito (700)' }
        ]},
        { type: 'select', key: 'fontFamily', label: 'Família tipográfica', options: [
          { value: 'system-ui, sans-serif', label: 'Sans-serif (Moderna)' },
          { value: 'Georgia, serif', label: 'Serifada (Clássica)' },
          { value: 'Consolas, monospace', label: 'Monoespaçada (Código)' }
        ]}
      ],
      build: p => ({
        html: lab2Html,
        css: buildLab2Css(p),
        js: '',
        happened: `Título com ${p.fontSize}px, peso ${p.fontWeight} e família ${p.fontFamily.split(',')[0]}.`,
        testYourself: 'Reduza o tamanho da fonte para 14px e veja o título perder destaque em relação ao parágrafo.'
      })
    },
    {
      id: 'lab2-boxmodel',
      concept: 'Box Model (padding, border e margin)',
      understand: 'Todo elemento é uma caixa formada por conteúdo, espaçamento interno (padding), borda (border) e espaçamento externo (margin).',
      file: 'css',
      showBoxModel: true,
      defaultParams: { bg: '#ffffff', color: '#2e1e22', fontSize: 24, fontWeight: '700', fontFamily: 'system-ui, sans-serif', borderWidth: 2, borderStyle: 'solid', radius: 12, shadow: true, padding: 22, margin: 12, hover: true },
      controls: [
        { type: 'range', key: 'padding', label: 'Padding (espaço interno)', min: 0, max: 48, step: 2, unit: 'px' },
        { type: 'range', key: 'borderWidth', label: 'Espessura da borda', min: 0, max: 10, step: 1, unit: 'px' },
        { type: 'range', key: 'margin', label: 'Margin (espaço externo)', min: 0, max: 48, step: 2, unit: 'px' }
      ],
      build: p => ({
        html: lab2Html,
        css: buildLab2Css(p),
        js: '',
        happened: `Padding em ${p.padding}px, borda em ${p.borderWidth}px e margin em ${p.margin}px. Zerar o padding encosta o texto na borda.`,
        testYourself: 'Zere o padding (0px) para ver o texto colado na borda e depois aumente novamente.'
      })
    },
    {
      id: 'lab2-finish',
      concept: 'Bordas, arredondamento, sombra e :hover',
      understand: 'border-radius suaviza cantos, box-shadow cria profundidade e :hover responde visualmente ao ponteiro do mouse.',
      file: 'css',
      defaultParams: { bg: '#ffffff', color: '#2e1e22', fontSize: 24, fontWeight: '700', fontFamily: 'system-ui, sans-serif', borderWidth: 2, borderStyle: 'solid', radius: 12, shadow: true, padding: 22, margin: 12, hover: true },
      controls: [
        { type: 'buttons', key: 'radius', label: 'Arredondamento (border-radius)', options: [
          { value: 0, label: 'Remover arredondamento (0px)' },
          { value: 12, label: 'Restaurar arredondamento (12px)' }
        ]},
        { type: 'buttons', key: 'shadow', label: 'Sombra (box-shadow)', options: [
          { value: false, label: 'Remover sombra' },
          { value: true, label: 'Restaurar sombra' }
        ]},
        { type: 'buttons', key: 'hover', label: 'Efeito :hover no botão', options: [
          { value: false, label: 'Desativar :hover' },
          { value: true, label: 'Ativar :hover' }
        ]}
      ],
      build: p => ({
        html: lab2Html,
        css: buildLab2Css(p),
        js: '',
        happened: `Arredondamento: ${p.radius}px | Sombra: ${p.shadow ? 'ativa' : 'removida'} | :hover: ${p.hover ? 'ativo' : 'desativado'}.`,
        testYourself: 'Passe o mouse sobre o botão "Inscrever-se agora" com o :hover ativado e depois desativado.'
      })
    }
  ],

  3: [
    {
      id: 'lab3-flex',
      concept: 'Flexbox (display: flex, direção e alinhamento)',
      understand: 'Flexbox organiza elementos em um eixo (linha ou coluna), controlando distribuição (justify-content) e alinhamento (align-items).',
      file: 'css',
      defaultParams: { layoutMode: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch', gap: 12, columns: 2 },
      controls: [
        { type: 'buttons', key: 'layoutMode', label: 'Modo de layout', options: [
          { value: 'block', label: 'Desativar Flex (block)' },
          { value: 'flex', label: 'Ativar Flexbox' }
        ]},
        { type: 'buttons', key: 'flexDirection', label: 'Direção (flex-direction)', options: [
          { value: 'row', label: 'Linha (row)' },
          { value: 'column', label: 'Coluna (column)' }
        ]},
        { type: 'select', key: 'justifyContent', label: 'justify-content', options: [
          { value: 'flex-start', label: 'flex-start (início)' },
          { value: 'center', label: 'center (centro)' },
          { value: 'space-between', label: 'space-between (distribuído)' }
        ]},
        { type: 'select', key: 'alignItems', label: 'align-items', options: [
          { value: 'stretch', label: 'stretch (esticar)' },
          { value: 'center', label: 'center (centro)' },
          { value: 'flex-start', label: 'flex-start (topo)' }
        ]}
      ],
      build: p => ({
        html: lab3Html,
        css: buildLab3Css(p),
        js: '',
        happened: p.layoutMode === 'block'
          ? 'Sem Flexbox (display: block), cada cartão volta a ocupar uma linha inteira abaixo do anterior.'
          : `Flexbox ativo em ${p.flexDirection} com justify-content: ${p.justifyContent} e align-items: ${p.alignItems}.`,
        testYourself: 'Desative o Flex para ver os cartões empilharem e depois alterne entre row e column.'
      })
    },
    {
      id: 'lab3-grid',
      concept: 'CSS Grid, colunas e gap',
      understand: 'Grid organiza elementos em linhas e colunas simultaneamente; gap define o espaçamento entre os itens.',
      file: 'css',
      defaultParams: { layoutMode: 'grid', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'stretch', gap: 12, columns: 2 },
      controls: [
        { type: 'buttons', key: 'layoutMode', label: 'CSS Grid', options: [
          { value: 'block', label: 'Desativar Grid' },
          { value: 'grid', label: 'Ativar CSS Grid' }
        ]},
        { type: 'buttons', key: 'columns', label: 'Quantidade de colunas', options: [
          { value: 1, label: '1 coluna' },
          { value: 2, label: '2 colunas' },
          { value: 3, label: '3 colunas' }
        ]},
        { type: 'range', key: 'gap', label: 'Espaçamento (gap)', min: 0, max: 32, step: 4, unit: 'px' }
      ],
      build: p => ({
        html: lab3Html,
        css: buildLab3Css(p),
        js: '',
        happened: p.layoutMode === 'grid'
          ? `Grid ativo com ${p.columns} coluna(s) e gap de ${p.gap}px.`
          : 'Com Grid desativado, a grade volta a empilhar todos os cartões verticalmente.',
        testYourself: 'Alterne entre 1, 2 e 3 colunas e zere o gap para ver os cartões encostarem uns nos outros.'
      })
    }
  ],

  4: [
    {
      id: 'lab4-responsive',
      concept: 'Media queries, largura fluida e imagens responsivas',
      understand: 'Mobile First usa largura fluida (100%) e @media queries para adaptar colunas conforme o tamanho da tela.',
      file: 'css',
      defaultParams: { mediaEnabled: true, fixedWidth: false, responsiveImg: true, desktopCols: 3, viewport: 375 },
      controls: [
        { type: 'buttons', key: 'viewport', label: 'Simular dispositivo', options: [
          { value: 375, label: 'Celular (375 px)' },
          { value: 768, label: 'Tablet (768 px)' },
          { value: 1024, label: 'Computador (1024 px)' }
        ]},
        { type: 'buttons', key: 'mediaEnabled', label: '@media (min-width: 650px)', options: [
          { value: false, label: 'Desativar @media' },
          { value: true, label: 'Ativar @media' }
        ]},
        { type: 'buttons', key: 'fixedWidth', label: 'Largura do contêiner', options: [
          { value: true, label: 'Largura fixa (780px)' },
          { value: false, label: 'Largura flexível (100%)' }
        ]},
        { type: 'buttons', key: 'responsiveImg', label: 'Imagem responsiva', options: [
          { value: false, label: 'Desativar max-width: 100%' },
          { value: true, label: 'Ativar max-width: 100%' }
        ]},
        { type: 'buttons', key: 'desktopCols', label: 'Colunas em telas largas', options: [
          { value: 2, label: '2 colunas' },
          { value: 3, label: '3 colunas' }
        ]}
      ],
      build: p => ({
        html: lab4Html,
        css: buildLab4Css(p),
        js: '',
        viewport: p.viewport,
        happened: `${p.fixedWidth ? 'Largura fixa (780px) gera rolagem horizontal no celular! ' : ''}${!p.responsiveImg ? 'Imagem fixa (640px) transborda da tela estreita! ' : ''}${p.mediaEnabled ? `Com @media ativa, em ${p.viewport}px o layout usa ${p.viewport >= 650 ? p.desktopCols + ' colunas' : '1 coluna empilhada'}.` : 'Sem @media, o layout nunca se adapta para várias colunas.'}`,
        testYourself: 'Selecione Celular (375 px) e ative "Largura fixa (780px)" para observar o transbordamento horizontal.'
      })
    }
  ],

  5: [
    {
      id: 'lab5-events',
      concept: 'Eventos de clique, funções, condicionais e DOM',
      understand: 'Eventos escutam ações do usuário, funções executam regras com variáveis/condicionais e atualizam o DOM (textContent, classList, hidden).',
      file: 'js',
      defaultParams: { clickEnabled: true, callFn: true, step: 1, initial: 3, guardZero: true, updateText: true, toggleClass: true, modalEnabled: true },
      controls: [
        { type: 'buttons', key: 'clickEnabled', label: 'Evento de clique', options: [
          { value: false, label: 'Desativar clique' },
          { value: true, label: 'Ativar clique' }
        ]},
        { type: 'buttons', key: 'callFn', label: 'Chamada de função', options: [
          { value: false, label: 'Remover atualizarVagas()' },
          { value: true, label: 'Manter atualizarVagas()' }
        ]},
        { type: 'buttons', key: 'step', label: 'Decremento por clique', options: [
          { value: 1, label: '-1 vaga' },
          { value: 2, label: '-2 vagas' }
        ]},
        { type: 'buttons', key: 'guardZero', label: 'Condicional if (vagas > 0)', options: [
          { value: false, label: 'Remover condição' },
          { value: true, label: 'Manter condição' }
        ]},
        { type: 'buttons', key: 'updateText', label: 'Atualização de textContent', options: [
          { value: false, label: 'Remover textContent' },
          { value: true, label: 'Manter textContent' }
        ]},
        { type: 'buttons', key: 'toggleClass', label: 'Manipulação de classList', options: [
          { value: false, label: 'Desativar classList' },
          { value: true, label: 'Ativar classList' }
        ]},
        { type: 'buttons', key: 'modalEnabled', label: 'Abertura/fechamento do modal', options: [
          { value: false, label: 'Desativar modal' },
          { value: true, label: 'Ativar modal' }
        ]}
      ],
      build: p => ({
        html: lab5Html,
        css: lab5Css,
        js: buildLab5Js(p),
        happened: !p.clickEnabled
          ? 'Sem addEventListener, clicar em "Reservar vaga" não executa nada.'
          : !p.callFn
            ? 'O evento existe, mas como a chamada atualizarVagas() foi removida, o contador não muda.'
            : !p.updateText
              ? 'A variável vagas diminui na memória, mas sem textContent o número na tela não muda.'
              : !p.guardZero
                ? 'Sem a condição de parada, as vagas ficam negativas (-1, -2...) e o botão não desativa.'
                : `Funcionamento completo: cada clique reduz ${p.step} vaga(s), atualiza o DOM e trava em 0.`,
        testYourself: 'Clique em "Reservar vaga" e em "Abrir detalhes" na prévia após cada alteração.'
      })
    }
  ],

  6: [
    {
      id: 'lab6-validation',
      concept: 'Validação em JavaScript e preventDefault()',
      understand: 'preventDefault() impede o recarregamento da página para que o JS valide regras de negócio e exiba feedback.',
      file: 'js',
      defaultParams: { preventDefault: true, checkEmail: true, minAge: 18, showStatus: true },
      controls: [
        { type: 'buttons', key: 'preventDefault', label: 'e.preventDefault()', options: [
          { value: false, label: 'Remover preventDefault' },
          { value: true, label: 'Manter preventDefault' }
        ]},
        { type: 'buttons', key: 'checkEmail', label: 'Validação de e-mail', options: [
          { value: false, label: 'Desativar regra de e-mail' },
          { value: true, label: 'Ativar regra de e-mail' }
        ]},
        { type: 'buttons', key: 'minAge', label: 'Regra de idade mínima', options: [
          { value: 0, label: 'Sem mínimo (0)' },
          { value: 18, label: 'Mínimo 18 anos' }
        ]},
        { type: 'buttons', key: 'showStatus', label: 'Feedback em tela', options: [
          { value: false, label: 'Remover mensagem' },
          { value: true, label: 'Exibir mensagem' }
        ]}
      ],
      build: p => ({
        html: `<form id="f" class="painel" novalidate><h2>Cadastro</h2><label>Nome <input id="nome" value="Ana"></label><label>E-mail <input id="em" value="ana@"></label><label>Idade <input id="idade" type="number" value="17"></label><button class="btn">Cadastrar</button><p id="m" role="status"></p></form>`,
        css: lab5Css + `\nlabel { display: block; margin-bottom: 8px; font-size: 13.5px; } input { width: 100%; padding: 6px; margin-top: 2px; border: 1px solid #cbb6bc; border-radius: 6px; }`,
        js: `f.onsubmit = (e) => {\n  ${p.preventDefault ? 'e.preventDefault();' : '// e.preventDefault() removido: o navegador tenta recarregar!'}\n  const erros = [];\n  if (nome.value.trim().length < 3) erros.push('Nome com 3+ letras');\n  ${p.checkEmail ? `if (!/^\\S+@\\S+\\.\\S+$/.test(em.value)) erros.push('E-mail inválido');` : '// Validação de e-mail removida!'}\n  ${p.minAge > 0 ? `if (!(+idade.value >= ${p.minAge})) erros.push('Idade mínima: ${p.minAge}');` : '// Regra de idade mínima removida!'}\n  ${p.showStatus ? `m.textContent = erros.length ? erros.join('; ') : 'Cadastro realizado!';\n  m.style.color = erros.length ? '#b00020' : '#0a6b2d';` : '// Feedback removido!'}\n};`,
        happened: !p.preventDefault
          ? 'Sem e.preventDefault(), enviar o formulário recarrega/limpa a prévia antes de mostrar qualquer validação.'
          : 'Com e.preventDefault(), o JS valida nome, e-mail e idade e exibe o resultado colorido na tela.',
        testYourself: 'Clique em "Cadastrar" com e-mail "ana@" e idade 17, alternando as regras acima.'
      })
    }
  ],

  7: [
    {
      id: 'lab7-a11y',
      concept: 'Acessibilidade: Foco visível, Label, Alt e Botão semântico',
      understand: 'Interfaces acessíveis garantem uso por teclado (Tab) e leitura por tecnologias assistivas (label, alt, button).',
      file: 'css',
      defaultParams: { focusVisible: true, useLabel: true, useAlt: true, useButton: true },
      controls: [
        { type: 'buttons', key: 'focusVisible', label: 'Contorno de foco (:focus)', options: [
          { value: false, label: 'Remover contorno (outline: none)' },
          { value: true, label: 'Restaurar contorno visível' }
        ]},
        { type: 'buttons', key: 'useLabel', label: 'Rótulo (<label>)', options: [
          { value: false, label: 'Trocar por <span>' },
          { value: true, label: 'Usar <label for>' }
        ]},
        { type: 'buttons', key: 'useAlt', label: 'Texto alternativo (alt)', options: [
          { value: false, label: 'Remover alt' },
          { value: true, label: 'Manter alt' }
        ]},
        { type: 'buttons', key: 'useButton', label: 'Elemento de ação', options: [
          { value: false, label: 'Trocar <button> por <div>' },
          { value: true, label: 'Usar <button> nativo' }
        ]}
      ],
      build: p => ({
        html: `<main class="painel"><h2>Biblioteca Aberta</h2><div class="row">${p.useLabel ? '<label for="busca">Buscar livro</label>' : '<span>Buscar livro</span>'}<input id="busca" placeholder="Ex.: Engenharia de Software">${p.useButton ? '<button class="btn" onclick="res.textContent=\'Buscando...\'">Buscar</button>' : '<div class="btn" onclick="res.textContent=\'Buscando...\'">Buscar</div>'}</div><img src="${uepbLogoSvg}"${p.useAlt ? ' alt="Selo da Biblioteca UEPB"' : ''}><p id="res"></p></main>`,
        css: lab5Css + `\n.row { display: grid; gap: 8px; margin-bottom: 10px; } input { padding: 7px; border: 1px solid #cbb6bc; border-radius: 6px; }\n${p.focusVisible ? ':focus { outline: 3px solid #2f6fde; outline-offset: 2px; }' : ':focus { outline: none; }'}`,
        js: '',
        happened: !p.focusVisible
          ? 'Com outline: none, quem usa a tecla Tab não consegue enxergar qual elemento está selecionado.'
          : !p.useButton
            ? 'Uma <div> clicável não recebe foco pelo Tab nem é ativada pela tecla Enter.'
            : 'Com <label>, <button>, alt e :focus visível, toda a página é operável pelo teclado.',
        testYourself: 'Clique dentro da prévia e pressione Tab repetidamente para testar foco e ativação por Enter.'
      })
    }
  ],

  8: [
    {
      id: 'lab8-api',
      concept: 'Consumo de APIs com fetch, JSON e try/catch',
      understand: 'fetch busca dados externos; response.json() converte a resposta; try/catch trata falhas sem quebrar a interface.',
      file: 'js',
      defaultParams: { parseJson: true, validUrl: true, useTryCatch: true, showLoading: true },
      controls: [
        { type: 'buttons', key: 'parseJson', label: 'Conversão JSON', options: [
          { value: false, label: 'Remover .json()' },
          { value: true, label: 'Manter .json()' }
        ]},
        { type: 'buttons', key: 'validUrl', label: 'Resposta da API', options: [
          { value: false, label: 'Simular JSON inválido' },
          { value: true, label: 'Resposta JSON válida' }
        ]},
        { type: 'buttons', key: 'useTryCatch', label: 'Tratamento try/catch', options: [
          { value: false, label: 'Remover try/catch' },
          { value: true, label: 'Manter try/catch' }
        ]},
        { type: 'buttons', key: 'showLoading', label: 'Estado Carregando', options: [
          { value: false, label: 'Remover status' },
          { value: true, label: 'Mostrar status' }
        ]}
      ],
      build: p => {
        const url = p.validUrl
          ? 'data:application/json,%5B%7B%22nome%22%3A%22Caderno%22%7D%2C%7B%22nome%22%3A%22Mochila%22%7D%5D'
          : 'data:application/json,texto_invalido';
        const body = p.parseJson
          ? `const dados = await resposta.json();\n    lista.innerHTML = dados.map(item => '<li>' + item.nome + '</li>').join('');\n    statusEl.textContent = 'Sucesso: ' + dados.length + ' itens';`
          : `// await resposta.json() removido!\n    statusEl.textContent = 'Recebido objeto Response bruto (sem ler o JSON)';`;
        const wrapped = p.useTryCatch
          ? `try {\n    const resposta = await fetch('${url}');\n    ${body}\n  } catch (erro) {\n    statusEl.textContent = 'Erro ao carregar dados: ' + erro.message;\n  }`
          : `const resposta = await fetch('${url}');\n  ${body}`;
        return {
          html: `<main class="painel"><h2>Catálogo via API</h2><button id="btn" class="btn">Carregar produtos</button><p id="status" role="status"></p><ul id="lista"></ul></main>`,
          css: lab5Css,
          js: `const statusEl = document.querySelector('#status');\nconst lista = document.querySelector('#lista');\ndocument.querySelector('#btn').onclick = async () => {\n  ${p.showLoading ? `statusEl.textContent = 'Carregando...';` : ''}\n  lista.innerHTML = '';\n  ${wrapped}\n};`,
          happened: !p.validUrl && !p.useTryCatch
            ? 'Sem try/catch, o JSON inválido gera uma exceção não tratada e o usuário não recebe feedback.'
            : !p.validUrl
              ? 'Com try/catch, o erro do JSON inválido é capturado e exibido com clareza na tela.'
              : 'A requisição assíncrona busca o JSON e preenche a lista dinamicamente.',
          testYourself: 'Clique em "Carregar produtos" e teste simular JSON inválido com e sem try/catch.'
        };
      }
    }
  ],

  9: [
    {
      id: 'lab9-components',
      concept: 'Componentização e reutilização com funções e .map()',
      understand: 'Uma função componente recebe dados e gera a interface. Alterar o componente atualiza todos os cartões de uma só vez.',
      file: 'js',
      defaultParams: { showPrice: true, extraItem: false, useMap: true },
      controls: [
        { type: 'buttons', key: 'showPrice', label: 'Template do componente', options: [
          { value: false, label: 'Ocultar preço no componente' },
          { value: true, label: 'Exibir preço no componente' }
        ]},
        { type: 'buttons', key: 'extraItem', label: 'Array de dados', options: [
          { value: false, label: '2 produtos' },
          { value: true, label: 'Adicionar 3º produto' }
        ]},
        { type: 'buttons', key: 'useMap', label: 'Renderização com .map()', options: [
          { value: false, label: 'Desativar .map()' },
          { value: true, label: 'Usar .map(criarCartao)' }
        ]}
      ],
      build: p => {
        const items = p.extraItem
          ? `[{ nome: 'Livro', preco: 45 }, { nome: 'Caneta', preco: 4 }, { nome: 'Mochila', preco: 90 }]`
          : `[{ nome: 'Livro', preco: 45 }, { nome: 'Caneta', preco: 4 }]`;
        return {
          html: `<main class="painel"><h2>Vitrine Componentizada</h2><section id="vitrine" class="grid"></section></main>`,
          css: lab5Css + `\n.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }\n.cartao { background: #f9e9ec; border: 1px solid #651327; border-radius: 8px; padding: 10px; }`,
          js: `const produtos = ${items};\nfunction criarCartao(item) {\n  const el = document.createElement('article');\n  el.className = 'cartao';\n  el.innerHTML = '<strong>' + item.nome + '</strong>'${p.showPrice ? ` + '<p>R$ ' + item.preco.toFixed(2) + '</p>'` : ''};\n  return el;\n}\n${p.useMap ? `document.querySelector('#vitrine').append(...produtos.map(criarCartao));` : '// Renderização com .map() desativada!'}`,
          happened: !p.useMap
            ? 'Sem .map(criarCartao), nenhum cartão é gerado na tela a partir dos dados.'
            : 'Uma única mudança na função criarCartao atualiza automaticamente todos os cartões gerados pelo array.',
          testYourself: 'Adicione o 3º produto e ligue/desligue o preço no componente para observar o princípio DRY.'
        };
      }
    }
  ],

  10: [
    {
      id: 'lab10-debug',
      concept: 'Depuração: Erros de execução, lógica e contraste',
      understand: 'Erros de execução quebram o script no Console; erros de lógica produzem resultados errados (como "3" + 8 = "38").',
      file: 'js',
      defaultParams: { numberCast: true, varNameOk: true, contrastOk: true },
      controls: [
        { type: 'buttons', key: 'varNameOk', label: 'Nome da variável', options: [
          { value: false, label: 'Provocar ReferenceError (totl)' },
          { value: true, label: 'Corrigir variável (total)' }
        ]},
        { type: 'buttons', key: 'numberCast', label: 'Conversão numérica', options: [
          { value: false, label: 'Bug de texto (valor + 8 = 38)' },
          { value: true, label: 'Corrigir (Number(valor) * 8 = 24)' }
        ]},
        { type: 'buttons', key: 'contrastOk', label: 'Contraste no CSS', options: [
          { value: false, label: 'Texto branco em fundo branco' },
          { value: true, label: 'Contraste legível' }
        ]}
      ],
      build: p => ({
        html: `<main class="painel"><h2>Caixa Rápido</h2><label>Quantidade <input id="qtd" type="number" value="3"></label><button id="calc" class="btn">Calcular</button><p>Resultado: <output id="out"></output></p></main>`,
        css: lab5Css + `\noutput { padding: 4px 8px; border-radius: 4px; ${p.contrastOk ? 'color: #0a6b2d; background: #eaf6ee;' : 'color: #ffffff; background: #ffffff;'} }`,
        js: `document.querySelector('#calc').onclick = () => {\n  const valor = document.querySelector('#qtd').value;\n  const total = ${p.numberCast ? 'Number(valor) * 8' : 'valor + 8'};\n  document.querySelector('#out').textContent = ${p.varNameOk ? 'total' : 'totl'};\n};`,
        happened: !p.varNameOk
          ? 'ReferenceError: totl is not defined! Veja a mensagem vermelha no Console do JavaScript abaixo.'
          : !p.numberCast
            ? 'Erro de lógica: como input.value é texto ("3"), "3" + 8 vira "38" em vez de 24.'
            : !p.contrastOk
              ? 'O cálculo funciona, mas o texto branco sobre fundo branco torna o resultado invisível.'
              : 'Todos os defeitos corrigidos: 3 unidades × R$ 8 = 24 exibido com contraste.',
        testYourself: 'Clique em "Calcular" e observe o Console do JavaScript e o valor exibido em Resultado.'
      })
    }
  ],

  11: [
    {
      id: 'lab11-tests',
      concept: 'Testes de front-end e valores de fronteira',
      understand: 'Testar valores exatamente nos limites (como 1, 2, 5 e 6 para uma regra de 2 a 5) revela defeitos de borda rapidamente.',
      file: 'html',
      defaultParams: { minVal: 2, maxVal: 5 },
      controls: [
        { type: 'buttons', key: 'maxVal', label: 'Limite máximo (max)', options: [
          { value: 6, label: 'Configuração com defeito (max="6")' },
          { value: 5, label: 'Configuração correta (max="5")' }
        ]},
        { type: 'buttons', key: 'minVal', label: 'Limite mínimo (min)', options: [
          { value: 1, label: 'Configuração com defeito (min="1")' },
          { value: 2, label: 'Configuração correta (min="2")' }
        ]}
      ],
      build: p => ({
        html: `<form id="res" class="painel"><h2>Reserva Campus (Regra: 2 a 5 lugares)</h2><label>Lugares <input id="lug" type="number" min="${p.minVal}" max="${p.maxVal}" value="5" required></label><button class="btn">Testar fronteiras (1, 2, 5, 6)</button><pre id="report"></pre></form>`,
        css: lab5Css + `\npre { background: #f3eef0; padding: 10px; border-radius: 6px; font-size: 13px; }`,
        js: `document.querySelector('#res').onsubmit = (e) => {\n  e.preventDefault();\n  const input = document.querySelector('#lug');\n  const casos = [[1, false], [2, true], [5, true], [6, false]];\n  const linhas = casos.map(([v, esp]) => {\n    input.value = v;\n    const ok = input.checkValidity();\n    return (ok === esp ? 'PASSOU' : 'FALHOU') + ' | entrada=' + v + ' esperado=' + esp + ' obtido=' + ok;\n  });\n  document.querySelector('#report').textContent = linhas.join('\\n');\n};`,
        happened: p.minVal === 2 && p.maxVal === 5
          ? 'Com min="2" e max="5", todos os 4 testes de fronteira (1, 2, 5, 6) passam.'
          : 'Com limites fora da regra, os casos de fronteira falham ao clicar em "Testar fronteiras".',
        testYourself: 'Clique no botão "Testar fronteiras (1, 2, 5, 6)" e veja quais casos mudam de PASSOU para FALHOU.'
      })
    }
  ],

  12: [
    {
      id: 'lab12-integrator',
      concept: 'Projeto Integrador: Componentes + Layout + Validação',
      understand: 'Um sistema real integra renderização limpa (limpando antes de redesenhar), layout responsivo e formulário com feedback acessível.',
      file: 'js',
      defaultParams: { clearBeforeRender: true, responsiveGrid: true, validateEmail: true, showFeedback: true },
      controls: [
        { type: 'buttons', key: 'clearBeforeRender', label: 'Limpar antes de redesenhar', options: [
          { value: false, label: 'Remover innerHTML = ""' },
          { value: true, label: 'Manter innerHTML = ""' }
        ]},
        { type: 'buttons', key: 'responsiveGrid', label: 'Grid responsivo', options: [
          { value: false, label: 'Desativar Grid' },
          { value: true, label: 'Ativar Grid' }
        ]},
        { type: 'buttons', key: 'validateEmail', label: 'Validação de e-mail', options: [
          { value: false, label: 'Desativar type="email"' },
          { value: true, label: 'Manter type="email"' }
        ]},
        { type: 'buttons', key: 'showFeedback', label: 'Confirmação em role="status"', options: [
          { value: false, label: 'Remover confirmação' },
          { value: true, label: 'Manter confirmação' }
        ]}
      ],
      build: p => ({
        html: `<main class="painel"><h2>Conecta Comunidade</h2><button id="recarregar" class="btn sec">Atualizar oficinas</button><section id="oficinas" class="grade"></section><form id="insc"><label>E-mail <input type="${p.validateEmail ? 'email' : 'text'}" required placeholder="voce@uepb.edu.br"></label><button class="btn">Inscrever</button></form><p id="st" role="status"></p></main>`,
        css: lab5Css + `\n.grade { ${p.responsiveGrid ? 'display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px;' : 'display: block;'} margin: 12px 0; }\n.oficina { background: #f9e9ec; border: 1px solid #651327; border-radius: 8px; padding: 10px; }`,
        js: `const lista = ['HTML Semântico', 'CSS Responsivo', 'JavaScript DOM'];\nfunction renderOficinas() {\n  const sec = document.querySelector('#oficinas');\n  ${p.clearBeforeRender ? `sec.innerHTML = '';` : '// sec.innerHTML = "" removido: os cartões duplicam!'}\n  lista.forEach(nome => {\n    const card = document.createElement('article');\n    card.className = 'oficina';\n    card.innerHTML = '<h3>' + nome + '</h3>';\n    sec.append(card);\n  });\n}\nrenderOficinas();\ndocument.querySelector('#recarregar').onclick = renderOficinas;\ndocument.querySelector('#insc').onsubmit = (e) => {\n  e.preventDefault();\n  ${p.showFeedback ? `document.querySelector('#st').textContent = 'Inscrição confirmada!';` : '// Confirmação removida!'}\n};`,
        happened: !p.clearBeforeRender
          ? 'Sem limpar sec.innerHTML = "", clicar em "Atualizar oficinas" duplica os cartões na tela.'
          : 'Catálogo semântico, responsivo e formulário com feedback acessível funcionando em conjunto.',
        testYourself: 'Clique em "Atualizar oficinas" com e sem innerHTML = "" para ver a importância de limpar o contêiner.'
      })
    }
  ]
};
