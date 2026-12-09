import {hasFocusOutline} from './focus-check.js';

const check = (title, help, run) => ({title, help, run});

const lab1BaseCss = `body { margin: 0; font-family: system-ui, sans-serif; background: #faf6f6; color: #2e1e22; padding: 16px; }
.card { max-width: 540px; margin: 0 auto; background: #fff; border: 1px solid #ead9dd; border-radius: 10px; padding: 18px; }
header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
form { display: grid; gap: 10px; }
label { font-weight: 600; font-size: 14px; }
input, select { width: 100%; padding: 8px; border: 1px solid #cbb6bc; border-radius: 6px; box-sizing: border-box; }
button { background: #651327; color: #fff; border: 0; padding: 10px 14px; border-radius: 8px; font-weight: 600; cursor: pointer; }`;

const logoSvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36'%3E%3Crect width='36' height='36' rx='6' fill='%23651327'/%3E%3Ctext x='18' y='23' text-anchor='middle' font-family='sans-serif' font-size='11' fill='white'%3EUEPB%3C/text%3E%3C/svg%3E";

export const labChallenges = {
  1: [
    {
      id: 'lab1-c1',
      title: 'Desafio 01 — Matrícula opcional',
      objective: 'Fazer com que o campo Matrícula deixe de ser obrigatório, mantendo Nome e E-mail obrigatórios.',
      experimentRef: 'Experimento: Campos obrigatórios (required)',
      instruction: 'Na aplicação completa abaixo, o campo Matrícula está impedindo o envio de visitantes sem número. Remova a obrigatoriedade apenas do campo Matrícula.',
      file: 'html',
      hints: [
        'Procure o <input> associado ao rótulo Matrícula na aba HTML.',
        'Veja qual atributo HTML torna um campo obrigatório no navegador.',
        'Remova apenas o atributo required do campo #matricula, mantendo-o em #nome e #email.'
      ],
      question: 'Qual atributo você removeu e por que isso alterou o comportamento do formulário?',
      starter: {
        html: `<main class="card">\n  <h1>Cadastro Acadêmico</h1>\n  <form>\n    <label for="nome">Nome</label>\n    <input id="nome" type="text" required>\n    <label for="email">E-mail</label>\n    <input id="email" type="email" required>\n    <label for="matricula">Matrícula</label>\n    <input id="matricula" type="text" required>\n    <button type="submit">Cadastrar</button>\n  </form>\n</main>`,
        css: lab1BaseCss,
        js: ''
      },
      checks: [
        check('Campo Matrícula não é obrigatório', 'O input #matricula não deve ter required.', () => {
          const mat = document.querySelector('#matricula');
          return !!mat && !mat.required;
        }),
        check('Nome e E-mail continuam obrigatórios e rotulados', 'Preserve #nome e #email com required e label.', () => {
          const nome = document.querySelector('#nome');
          const email = document.querySelector('#email');
          return !!nome?.required && !!email?.required && nome.labels?.length > 0 && email.labels?.length > 0;
        }),
        check('Formulário envia sem preencher Matrícula', 'Ao preencher Nome e E-mail válidos, checkValidity() deve ser verdadeiro.', () => {
          const f = document.querySelector('form');
          const nome = document.querySelector('#nome');
          const email = document.querySelector('#email');
          const mat = document.querySelector('#matricula');
          if (!f || !nome || !email || !mat) return false;
          nome.value = 'Maria';
          email.value = 'maria@uepb.edu.br';
          mat.value = '';
          return f.checkValidity();
        })
      ]
    },
    {
      id: 'lab1-c2',
      title: 'Desafio 02 — E-mail com validação nativa',
      objective: 'Fazer o campo de e-mail recusar endereços sem arroba (@).',
      experimentRef: 'Experimento: Tipos de campos (type="email")',
      instruction: 'O campo #email está configurado como texto comum e aceita valores inválidos. Ajuste o tipo do campo para que o navegador valide o formato de e-mail.',
      file: 'html',
      hints: [
        'Localize o <input id="email"> na aba HTML.',
        'O atributo type atualmente está como "text".',
        'Altere para type="email".'
      ],
      question: 'O que mudou no comportamento do formulário após ajustar o atributo type?',
      starter: {
        html: `<main class="card">\n  <h1>Contato Acadêmico</h1>\n  <form>\n    <label for="nome">Nome</label>\n    <input id="nome" type="text" value="Carlos" required>\n    <label for="email">E-mail</label>\n    <input id="email" type="text" required>\n    <button type="submit">Enviar</button>\n  </form>\n</main>`,
        css: lab1BaseCss,
        js: ''
      },
      checks: [
        check('Campo usa type="email"', 'Defina type="email" no #email.', () => document.querySelector('#email')?.type === 'email'),
        check('Rejeita endereço sem @ e aceita e-mail válido', 'Teste "carlos" (inválido) e "carlos@uepb.edu.br" (válido).', () => {
          const email = document.querySelector('#email');
          if (!email) return false;
          email.value = 'carlos';
          const invalid = !email.checkValidity();
          email.value = 'carlos@uepb.edu.br';
          return invalid && email.checkValidity();
        })
      ]
    },
    {
      id: 'lab1-c3',
      title: 'Desafio 03 — Rótulo desconectado do Curso',
      objective: 'Associar corretamente o rótulo "Curso" ao campo de seleção.',
      experimentRef: 'Experimento: Associação de rótulos (label, for e id)',
      instruction: 'Clicar no texto "Curso" não foca o campo <select>. Corrija a associação entre <label> e <select> preservando o texto.',
      file: 'html',
      hints: [
        'Compare o atributo for do <label> com o atributo id do <select>.',
        'Atualmente for="area" não combina com id="curso".',
        'Altere o for do rótulo para "curso".'
      ],
      question: 'Por que o navegador precisa que for e id tenham o mesmo valor?',
      starter: {
        html: `<main class="card">\n  <h1>Matrícula</h1>\n  <form>\n    <label for="area">Curso</label>\n    <select id="curso" required>\n      <option value="cc">Ciência da Computação</option>\n      <option value="es">Engenharia de Software</option>\n    </select>\n    <button type="submit">Confirmar</button>\n  </form>\n</main>`,
        css: lab1BaseCss,
        js: ''
      },
      checks: [
        check('Rótulo associado ao select #curso', 'O <select id="curso"> deve estar ligado ao <label> com texto "Curso".', () => {
          const sel = document.querySelector('#curso');
          return !!sel && [...(sel.labels || [])].some(l => /curso/i.test(l.textContent));
        }),
        check('Estrutura do formulário preservada', 'Mantenha o <form> e o botão de envio.', () => !!document.querySelector('form button'))
      ]
    },
    {
      id: 'lab1-c4',
      title: 'Desafio 04 — Imagem acessível no cabeçalho',
      objective: 'Garantir que a imagem do cabeçalho possua texto alternativo descritivo.',
      experimentRef: 'Experimento: Imagens (src e alt)',
      instruction: 'A imagem do portal acadêmico está sem descrição para leitores de tela. Adicione um atributo alt descritivo sem remover o src.',
      file: 'html',
      hints: [
        'Localize a tag <img> dentro de <header>.',
        'O atributo de descrição textual em imagens se chama alt.',
        'Escreva uma descrição curta, como alt="Brasão da UEPB".'
      ],
      question: 'Em quais situações o atributo alt faz diferença para quem acessa a página?',
      starter: {
        html: `<main class="card">\n  <header>\n    <img src="${logoSvg}">\n    <h1>Portal Acadêmico</h1>\n  </header>\n  <p>Bem-vindo ao laboratório de Engenharia de Software II.</p>\n</main>`,
        css: lab1BaseCss,
        js: ''
      },
      checks: [
        check('Imagem mantém src válido', 'Não remova o atributo src da imagem.', () => !!document.querySelector('header img')?.getAttribute('src')?.trim()),
        check('Imagem possui atributo alt preenchido', 'Adicione um texto descritivo no atributo alt.', () => (document.querySelector('header img')?.alt || '').trim().length >= 3)
      ]
    }
  ],

  2: [
    {
      id: 'lab2-c1',
      title: 'Desafio 01 — Cantos retos no cartão',
      objective: 'Remover manualmente o arredondamento do cartão mantendo o botão estilizado.',
      experimentRef: 'Experimento: Bordas e arredondamento',
      instruction: 'Na prática em sala você removeu o arredondamento com um clique. Agora remova manualmente o border-radius apenas do seletor .card.',
      file: 'css',
      hints: [
        'Abra a aba CSS e localize o seletor .card.',
        'Altere border-radius: 16px; para border-radius: 0;.',
        'Mantenha o padding e o border-radius do botão .cta.'
      ],
      question: 'Qual propriedade CSS controla o arredondamento dos cantos de uma caixa?',
      starter: {
        html: `<main class="card"><h1>Oficina de CSS</h1><p>Aprendendo Box Model na prática.</p><button class="cta">Participar</button></main>`,
        css: `body { font-family: system-ui, sans-serif; background: #faf6f6; padding: 20px; }\n.card { background: #fff; border: 2px solid #651327; padding: 20px; border-radius: 16px; max-width: 460px; }\n.cta { background: #651327; color: #fff; border: 0; padding: 10px 16px; border-radius: 8px; }`,
        js: ''
      },
      checks: [
        check('Cartão .card sem arredondamento (0px)', 'Defina border-radius: 0 em .card.', () => parseFloat(getComputedStyle(document.querySelector('.card')).borderTopLeftRadius) === 0),
        check('Botão .cta continua arredondado', 'Preserve border-radius >= 4px no botão.', () => parseFloat(getComputedStyle(document.querySelector('.cta')).borderTopLeftRadius) >= 4)
      ]
    },
    {
      id: 'lab2-c2',
      title: 'Desafio 02 — Espaço interno do cartão',
      objective: 'Aumentar o padding do cartão para pelo menos 24 px.',
      experimentRef: 'Experimento: Box Model (padding, border e margin)',
      instruction: 'O texto do cartão está colado na borda. Ajuste o espaçamento interno (padding) do .card para no mínimo 24 px.',
      file: 'css',
      hints: [
        'Localize .card na aba CSS.',
        'Espaço interno entre conteúdo e borda é controlado por padding.',
        'Troque padding: 2px; por padding: 24px;.'
      ],
      question: 'Qual a diferença prática entre padding e margin no Box Model?',
      starter: {
        html: `<main class="card"><h1>Aviso Acadêmico</h1><p>Entrega aberta até sexta-feira.</p><button class="cta">Entendi</button></main>`,
        css: `body { font-family: system-ui, sans-serif; background: #faf6f6; padding: 20px; }\n.card { background: #fff; border: 2px solid #651327; padding: 2px; border-radius: 10px; max-width: 460px; }\n.cta { background: #651327; color: #fff; border: 0; padding: 10px 16px; border-radius: 8px; }`,
        js: ''
      },
      checks: [
        check('Cartão com padding >= 24px', 'Aumente o padding de .card para pelo menos 24px.', () => parseFloat(getComputedStyle(document.querySelector('.card')).paddingTop) >= 24),
        check('Borda e botão preservados', 'Mantenha a borda do cartão e o botão .cta.', () => parseFloat(getComputedStyle(document.querySelector('.card')).borderTopWidth) >= 1 && !!document.querySelector('.cta'))
      ]
    },
    {
      id: 'lab2-c3',
      title: 'Desafio 03 — Contraste legível no cartão',
      objective: 'Corrigir o baixo contraste entre fundo e texto no cartão.',
      experimentRef: 'Experimento: Cores (background e color)',
      instruction: 'O texto do cartão está claro demais sobre o fundo branco. Ajuste a propriedade color do .card para uma cor escura legível.',
      file: 'css',
      hints: [
        'Localize color dentro de .card na aba CSS.',
        'Cores como #e5e5e5 em fundo #ffffff são ilegíveis.',
        'Troque para uma cor escura, como #2e1e22 ou #111111.'
      ],
      question: 'Por que o contraste entre background e color é importante na interface?',
      starter: {
        html: `<main class="card"><h1>Comunicado</h1><p>Confira o horário da monitoria no laboratório.</p></main>`,
        css: `.card { background: #ffffff; color: #e5e5e5; border: 1px solid #651327; padding: 20px; border-radius: 10px; font-family: system-ui, sans-serif; }`,
        js: ''
      },
      checks: [
        check('Texto com cor diferente e contrastante do fundo', 'Defina uma cor escura no .card.', () => {
          const s = getComputedStyle(document.querySelector('.card'));
          return s.color !== s.backgroundColor && s.color !== 'rgb(229, 229, 229)';
        }),
        check('Conteúdo do cartão preservado', 'Mantenha o título e o parágrafo.', () => !!document.querySelector('.card h1') && !!document.querySelector('.card p'))
      ]
    }
  ],

  3: [
    {
      id: 'lab3-c1',
      title: 'Desafio 01 — Desativar Flexbox dos cartões',
      objective: 'Alterar manualmente os cartões de linha (Flexbox) para empilhados (block).',
      experimentRef: 'Experimento: Flexbox',
      instruction: 'Na prática em sala você desativou o Flexbox com um botão. Agora altere manualmente o CSS de .cards para que os cartões fiquem empilhados verticalmente.',
      file: 'css',
      hints: [
        'Localize a regra .cards na aba CSS.',
        'Atualmente ela usa display: flex;.',
        'Troque display: flex; por display: block;.'
      ],
      question: 'O que mudou na disposição dos cartões ao sair de display: flex para display: block?',
      starter: {
        html: `<main class="cards"><article class="card">Alunos</article><article class="card">Turmas</article><article class="card">Notas</article></main>`,
        css: `.cards { display: flex; gap: 12px; }\n.card { background: #f9e9ec; border: 1px solid #651327; padding: 14px; border-radius: 8px; margin-bottom: 8px; }`,
        js: ''
      },
      checks: [
        check('Contêiner .cards não usa Flexbox nem Grid em linha', 'Os cartões devem ficar empilhados um abaixo do outro.', () => {
          const cards = [...document.querySelectorAll('.card')].map(el => el.getBoundingClientRect());
          return cards.length === 3 && cards[1].top >= cards[0].bottom - 1 && cards[2].top >= cards[1].bottom - 1;
        })
      ]
    },
    {
      id: 'lab3-c2',
      title: 'Desafio 02 — Organizar em 2 colunas com Grid',
      objective: 'Distribuir os 4 cartões em 2 colunas usando CSS Grid e gap.',
      experimentRef: 'Experimento: CSS Grid, colunas e gap',
      instruction: 'Os 4 cartões estão em uma única coluna. Ative display: grid com 2 colunas iguais e gap de pelo menos 12 px em .cards.',
      file: 'css',
      hints: [
        'Use display: grid; em .cards.',
        'Defina grid-template-columns: repeat(2, 1fr);.',
        'Adicione gap: 12px;.'
      ],
      question: 'Como grid-template-columns: repeat(2, 1fr) distribui o espaço entre os cartões?',
      starter: {
        html: `<main class="cards"><article class="card">A</article><article class="card">B</article><article class="card">C</article><article class="card">D</article></main>`,
        css: `.cards { display: block; }\n.card { background: #f9e9ec; border: 1px solid #651327; padding: 14px; border-radius: 8px; }`,
        js: ''
      },
      checks: [
        check('Dois primeiros cartões lado a lado e terceiro na linha abaixo', 'Configure 2 colunas com Grid e gap >= 12px.', () => {
          const cards = [...document.querySelectorAll('.card')].map(el => el.getBoundingClientRect());
          return cards.length === 4 && cards[1].left >= cards[0].right + 10 && Math.abs(cards[0].top - cards[1].top) < 5 && cards[2].top >= cards[0].bottom + 10;
        })
      ]
    }
  ],

  4: [
    {
      id: 'lab4-c1',
      title: 'Desafio 01 — Eliminar largura fixa no celular',
      objective: 'Remover a largura fixa que gera rolagem horizontal em telas estreitas.',
      experimentRef: 'Experimento: Largura fluida vs fixa',
      instruction: 'No celular (375 px), o painel .vitrine transborda por causa de width: 820px. Substitua por uma largura fluida que caiba na tela.',
      file: 'css',
      hints: [
        'Localize width: 820px; em .vitrine na aba CSS.',
        'Larguras fixas grandes causam barra horizontal no celular.',
        'Troque width: 820px; por width: 100%; max-width: 820px; box-sizing: border-box;.'
      ],
      question: 'Por que width: 100% com max-width funciona melhor que width fixo?',
      starter: {
        html: `<main class="vitrine"><article class="bloco">Feira Local</article><article class="bloco">Oficinas</article></main>`,
        css: `body { margin: 0; padding: 12px; font-family: system-ui, sans-serif; }\n.vitrine { width: 820px; display: grid; gap: 12px; background: #fff; border: 1px solid #ead9dd; padding: 12px; }\n.bloco { background: #f9e9ec; padding: 12px; border-radius: 8px; }`,
        js: ''
      },
      checks: [
        check('Sem rolagem horizontal em 375 px e 1024 px', 'document.documentElement.scrollWidth deve ser <= innerWidth.', () => document.documentElement.scrollWidth <= innerWidth + 1),
        check('Blocos preservados', 'Mantenha os dois artigos dentro de .vitrine.', () => document.querySelectorAll('.vitrine .bloco').length >= 2)
      ]
    },
    {
      id: 'lab4-c2',
      title: 'Desafio 02 — Ativar 2 colunas no desktop com @media',
      objective: 'Usar @media (min-width: 700px) para colocar os blocos lado a lado em telas largas.',
      experimentRef: 'Experimento: Media queries',
      instruction: 'Em 375 px os blocos devem ficar empilhados (1 coluna). Adicione uma @media query a partir de 700 px para exibi-los em 2 colunas.',
      file: 'css',
      hints: [
        'Mantenha .grade com grid-template-columns: 1fr; fora da media query.',
        'Abaixo, escreva @media (min-width: 700px) { ... }.',
        'Dentro dela, defina .grade { grid-template-columns: 1fr 1fr; }.'
      ],
      question: 'Qual é o papel do breakpoint em uma @media query?',
      starter: {
        html: `<main class="grade"><article class="bloco">Notícia 1</article><article class="bloco">Notícia 2</article></main>`,
        css: `.grade { display: grid; grid-template-columns: 1fr; gap: 12px; }\n.bloco { background: #f9e9ec; border: 1px solid #651327; padding: 14px; border-radius: 8px; }`,
        js: ''
      },
      checks: [
        check('1 coluna no celular e 2 colunas no desktop', 'Empilhado em 375px e lado a lado em 1024px.', () => {
          const [a, b] = [...document.querySelectorAll('.bloco')].map(e => e.getBoundingClientRect());
          if (!a || !b) return false;
          return innerWidth < 600 ? b.top >= a.bottom - 1 : (b.left >= a.right - 1 && Math.abs(a.top - b.top) < 5);
        })
      ]
    }
  ],

  5: [
    {
      id: 'lab5-c1',
      title: 'Desafio 01 — Impedir vagas negativas',
      objective: 'Adicionar uma condição if para parar em 0 e desativar o botão.',
      experimentRef: 'Experimento: Condicional if (vagas > 0)',
      instruction: 'O contador de vagas está descendo para -1, -2... Complete o JavaScript para só diminuir enquanto vagas > 0 e desativar o botão quando chegar a 0.',
      file: 'js',
      hints: [
        'Abra a aba JavaScript e veja o listener de click.',
        'Envolva vagas-- e saida.textContent = vagas dentro de if (vagas > 0) { ... }.',
        'Depois verifique if (vagas === 0) botao.disabled = true;.'
      ],
      question: 'O que a condição if garante antes de atualizar o DOM?',
      starter: {
        html: `<p>Vagas: <output>2</output></p><button>Reservar</button>`,
        css: '',
        js: `let vagas = 2;\nconst botao = document.querySelector('button');\nconst saida = document.querySelector('output');\nbotao.addEventListener('click', () => {\n  vagas--;\n  saida.textContent = vagas;\n});`
      },
      checks: [
        check('Reduz até 0 e desativa o botão sem ficar negativo', 'Clicar 3 vezes deve mostrar 0 e deixar botao.disabled === true.', () => {
          const b = document.querySelector('button');
          const o = document.querySelector('output');
          if (!b || !o) return false;
          b.click(); b.click(); b.click();
          return o.textContent.trim() === '0' && b.disabled === true;
        })
      ]
    },
    {
      id: 'lab5-c2',
      title: 'Desafio 02 — Reconectar evento de clique no contador',
      objective: 'Fazer o botão + incrementar o valor exibido usando addEventListener e textContent.',
      experimentRef: 'Experimento: Eventos de clique e textContent',
      instruction: 'O botão + não responde aos cliques porque falta registrar o evento de clique. Complete o código JS para somar 1 e atualizar #valor.',
      file: 'js',
      hints: [
        'Use btn.addEventListener("click", () => { ... });.',
        'Incremente total++ dentro da função.',
        'Atualize a tela com visor.textContent = total;.'
      ],
      question: 'Por que precisamos atualizar visor.textContent além de mudar a variável total?',
      starter: {
        html: `<p>Total: <strong id="valor">0</strong></p><button id="mais">+</button>`,
        css: '',
        js: `let total = 0;\nconst visor = document.querySelector('#valor');\nconst btn = document.querySelector('#mais');\n// Registre o clique em btn para somar 1 e atualizar visor.textContent`
      },
      checks: [
        check('Clique incrementa o valor na tela', 'Dois cliques devem exibir 2 em #valor.', () => {
          const btn = document.querySelector('#mais');
          const visor = document.querySelector('#valor');
          if (!btn || !visor) return false;
          btn.click(); btn.click();
          return visor.textContent.trim() === '2';
        })
      ]
    }
  ],

  6: [
    {
      id: 'lab6-c1',
      title: 'Desafio 01 — Impedir recarregamento com preventDefault()',
      objective: 'Usar event.preventDefault() para validar sem recarregar a página.',
      experimentRef: 'Experimento: e.preventDefault() e feedback',
      instruction: 'Ao enviar o formulário, o texto de confirmação em #status não aparece porque falta impedir o envio padrão. Adicione event.preventDefault() no handler de submit.',
      file: 'js',
      hints: [
        'Localize form.addEventListener("submit", (event) => { ... }).',
        'Adicione event.preventDefault(); na primeira linha da função.',
        'Confira se #status passa a exibir a confirmação.'
      ],
      question: 'Para que serve event.preventDefault() em formulários controlados por JavaScript?',
      starter: {
        html: `<form id="f"><label>Nome <input id="nome" value="Ana" required></label><button>Enviar</button></form><p id="status" role="status"></p>`,
        css: '',
        js: `const form = document.querySelector('#f');\nconst statusEl = document.querySelector('#status');\nform.addEventListener('submit', (event) => {\n  // Impeça o envio padrão aqui\n  statusEl.textContent = 'Cadastro confirmado!';\n});`
      },
      checks: [
        check('Impede envio padrão e atualiza #status', 'O evento submit deve chamar preventDefault() e preencher #status.', () => {
          const form = document.querySelector('#f');
          const statusEl = document.querySelector('#status');
          if (!form || !statusEl) return false;
          let prevented = false;
          form.addEventListener('submit', e => { prevented = e.defaultPrevented; });
          form.requestSubmit();
          return prevented && statusEl.textContent.trim().length > 0;
        })
      ]
    }
  ],

  7: [
    {
      id: 'lab7-c1',
      title: 'Desafio 01 — Restaurar contorno de foco visível',
      objective: 'Substituir outline: none por um contorno sólido visível de pelo menos 2 px.',
      experimentRef: 'Experimento: Contorno de foco (:focus)',
      instruction: 'O campo de busca remove o contorno de foco quando o usuário navega com Tab. Corrija a regra CSS para exibir um contorno sólido visível.',
      file: 'css',
      hints: [
        'Abra a aba CSS e localize input:focus.',
        'outline: none apaga o indicador visual de teclado.',
        'Troque para outline: 3px solid #2f6fde;.'
      ],
      question: 'Quem é mais prejudicado quando removemos o :focus com outline: none?',
      starter: {
        html: `<main><label for="busca">Buscar livro</label><input id="busca" placeholder="Título"></main>`,
        css: `input { padding: 8px; border: 1px solid #888; border-radius: 6px; }\ninput:focus { outline: none; }`,
        js: ''
      },
      checks: [
        check('Campo focalizável com contorno sólido >= 2px', 'Use outline visível em input:focus.', hasFocusOutline)
      ]
    }
  ],

  8: [
    {
      id: 'lab8-c1',
      title: 'Desafio 01 — Converter Response em JSON',
      objective: 'Ler os dados JSON retornados por fetch() e exibir a quantidade na tela.',
      experimentRef: 'Experimento: fetch e response.json()',
      instruction: 'O clique já faz o fetch, mas falta converter a resposta com await resposta.json() e escrever dados.total em #saida.',
      file: 'js',
      hints: [
        'Adicione const dados = await resposta.json();.',
        'Depois defina saida.textContent = dados.total;.'
      ],
      question: 'Por que precisamos de await resposta.json() após o await fetch(...)?',
      starter: {
        html: `<button id="btn">Consultar</button><output id="saida"></output>`,
        css: '',
        js: `const saida = document.querySelector('#saida');\ndocument.querySelector('#btn').onclick = async () => {\n  const resposta = await fetch('data:application/json,%7B%22total%22%3A5%7D');\n  // Converta para JSON e mostre dados.total em saida\n};`
      },
      checks: [
        check('Exibe o número 5 após clicar em Consultar', 'Consuma o JSON da resposta e escreva em #saida.', async () => {
          document.querySelector('#btn')?.click();
          await new Promise(r => setTimeout(r, 150));
          return document.querySelector('#saida')?.textContent.trim() === '5';
        })
      ]
    }
  ],

  9: [
    {
      id: 'lab9-c1',
      title: 'Desafio 01 — Completar função componente criarItem',
      objective: 'Preencher o texto do <li> dentro da função reutilizável criarItem(nome).',
      experimentRef: 'Experimento: Função componente e .map()',
      instruction: 'A lista aparece vazia porque criarItem(nome) cria o <li>, mas não coloca o texto nele. Complete a função para exibir todos os nomes do array.',
      file: 'js',
      hints: [
        'Localize criarItem(nome) na aba JavaScript.',
        'Defina item.textContent = nome; antes de return item;.'
      ],
      question: 'Qual a vantagem de usar .map(criarItem) em vez de escrever três <li> manualmente no HTML?',
      starter: {
        html: `<ul id="lista"></ul>`,
        css: '',
        js: `const nomes = ['Ana', 'Bruno', 'Carla'];\nfunction criarItem(nome) {\n  const item = document.createElement('li');\n  // Coloque nome dentro de item\n  return item;\n}\ndocument.querySelector('#lista').append(...nomes.map(criarItem));`
      },
      checks: [
        check('Renderiza Ana, Bruno e Carla em <li>', 'Todos os três nomes devem aparecer dentro de #lista.', () => {
          const items = [...document.querySelectorAll('#lista li')].map(el => el.textContent.trim());
          return items.includes('Ana') && items.includes('Bruno') && items.includes('Carla');
        })
      ]
    }
  ],

  10: [
    {
      id: 'lab10-c1',
      title: 'Desafio 01 — Corrigir cálculo de texto vs número',
      objective: 'Converter o valor do campo para número e multiplicar por 8.',
      experimentRef: 'Experimento: Erro de lógica e tipo (Number)',
      instruction: 'Ao digitar 3 e clicar em Calcular, o sistema mostra 38 em vez de 24. Corrija a operação na aba JavaScript.',
      file: 'js',
      hints: [
        'input.value retorna string ("3").',
        'Use Number(document.querySelector("#qtd").value) * 8.'
      ],
      question: 'Por que "3" + 8 resultou em "38" em JavaScript?',
      starter: {
        html: `<label>Quantidade <input id="qtd" type="number" value="3"></label><button id="calc">Calcular</button><output id="out"></output>`,
        css: '',
        js: `document.querySelector('#calc').onclick = () => {\n  const qtd = document.querySelector('#qtd').value;\n  document.querySelector('#out').textContent = qtd + 8;\n};`
      },
      checks: [
        check('Calcula corretamente 3 -> 24 e 2 -> 16', 'Converta para Number e multiplique por 8.', () => {
          const input = document.querySelector('#qtd');
          const btn = document.querySelector('#calc');
          const out = document.querySelector('#out');
          if (!input || !btn || !out) return false;
          input.value = '3'; btn.click();
          const r3 = out.textContent.trim() === '24';
          input.value = '2'; btn.click();
          const r2 = out.textContent.trim() === '16';
          return r3 && r2;
        })
      ]
    }
  ],

  11: [
    {
      id: 'lab11-c1',
      title: 'Desafio 01 — Corrigir limite máximo da reserva',
      objective: 'Ajustar a regra de fronteira para aceitar de 2 a 5 lugares.',
      experimentRef: 'Experimento: Valores de fronteira (min e max)',
      instruction: 'A regra de negócio permite apenas de 2 a 5 lugares, mas o campo está aceitando 6. Corrija o atributo max no HTML.',
      file: 'html',
      hints: [
        'Localize o <input type="number"> na aba HTML.',
        'Altere max="6" para max="5".'
      ],
      question: 'Por que testar os números 1, 2, 5 e 6 é suficiente para validar essa regra de limite?',
      starter: {
        html: `<form><label>Lugares <input id="lug" type="number" min="2" max="6" required></label><button>Reservar</button></form>`,
        css: '',
        js: ''
      },
      checks: [
        check('Aceita 2 e 5; recusa 1 e 6', 'Verifique os valores de fronteira no #lug.', () => {
          const el = document.querySelector('#lug');
          if (!el) return false;
          el.value = '1'; const r1 = !el.checkValidity();
          el.value = '2'; const r2 = el.checkValidity();
          el.value = '5'; const r5 = el.checkValidity();
          el.value = '6'; const r6 = !el.checkValidity();
          return r1 && r2 && r5 && r6;
        })
      ]
    }
  ],

  12: [
    {
      id: 'lab12-c1',
      title: 'Desafio 01 — Evitar duplicação ao atualizar oficinas',
      objective: 'Limpar o contêiner #oficinas antes de renderizar os cartões novamente.',
      experimentRef: 'Experimento: Limpar antes de redesenhar (innerHTML = "")',
      instruction: 'Sempre que a função exibirOficinas() é chamada de novo, os cartões antigos continuam na tela. Adicione #oficinas.innerHTML = "" antes do laço.',
      file: 'js',
      hints: [
        'Localize a função exibirOficinas(nomes) na aba JavaScript.',
        'Antes de nomes.forEach(...), adicione catalogo.innerHTML = "";.'
      ],
      question: 'O que acontece na interface quando esquecemos de limpar o contêiner antes de redesenhar?',
      starter: {
        html: `<main><h1>Oficinas</h1><section id="catalogo"></section></main>`,
        css: '',
        js: `window.exibirOficinas = function(nomes) {\n  const catalogo = document.querySelector('#catalogo');\n  // Limpe os cartões antigos aqui\n  nomes.forEach(nome => {\n    const card = document.createElement('article');\n    const h2 = document.createElement('h2');\n    h2.textContent = nome;\n    card.append(h2);\n    catalogo.append(card);\n  });\n};\nexibirOficinas(['HTML', 'CSS']);`
      },
      checks: [
        check('Segunda chamada substitui os cartões antigos', 'Chamar exibirOficinas(["JS"]) deve deixar apenas 1 cartão.', () => {
          if (typeof window.exibirOficinas !== 'function') return false;
          window.exibirOficinas(['JS']);
          const titles = [...document.querySelectorAll('#catalogo article h2')].map(el => el.textContent.trim());
          return titles.length === 1 && titles[0] === 'JS';
        })
      ]
    }
  ]
};
