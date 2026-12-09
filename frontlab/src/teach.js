/**
 * Conteúdo didático estruturado da área "1. Aprender" (Ensino) para os 12 laboratórios.
 * Cada conceito explica: o que é, para que serve, como aparece no código,
 * qual comportamento produz, o que acontece quando é removido e como restaurar.
 */

const concept = (name, experimentId, what, why, code, behavior, removed, restore) =>
  ({ name, experimentId, what, why, code, behavior, removed, restore });

export const teachByLab = {
  1: [
    concept(
      'Campo obrigatório (required)',
      'lab1-required',
      'É uma palavrinha que você coloca no campo para dizer: "não pode deixar em branco".',
      'Evitar que a pessoa envie o formulário esquecendo de preencher uma informação importante.',
      '<input id="nome" required>',
      'Se tentar enviar com o campo vazio, o navegador trava e avisa para preencher.',
      'O formulário deixa enviar mesmo com o campo vazio.',
      'Escreva required de novo dentro da tag <input>.'
    ),
    concept(
      'Tipo de campo (type="email")',
      'lab1-email',
      'É um aviso para o navegador dizendo que aquele campo espera um e-mail.',
      'Conferir sozinho se o que foi digitado tem @ e formato de e-mail.',
      '<input id="email" type="email">',
      'Se digitar algo sem @, o navegador não deixa enviar.',
      'Se trocar para type="text", qualquer texto sem @ passa.',
      'Coloque type="email" dentro do <input>.'
    ),
    concept(
      'Ligar o texto ao campo (label + for + id)',
      'lab1-label',
      'É a ligação entre o nome do campo (<label>) e a caixinha de digitar (<input>).',
      'Quando você clica no nome (ex: "Nome"), o cursor já pula para dentro da caixinha. Também ajuda quem usa leitor de tela.',
      '<label for="nome">Nome</label>\n<input id="nome">',
      'Clicar na palavra "Nome" já deixa a caixinha pronta para digitar.',
      'Clicar na palavra "Nome" não faz nada.',
      'Deixe o for="..." do <label> igualzinho ao id="..." do <input>.'
    ),
    concept(
      'Texto alternativo em imagens (alt)',
      'lab1-image',
      'É uma frase curta que descreve o que aparece na imagem.',
      'Se a imagem não carregar, o texto aparece no lugar. Pessoas com deficiência visual também ouvem essa descrição.',
      '<img src="brasao.png" alt="Brasão da UEPB">',
      'Mesmo se a imagem quebrar, dá para saber o que era.',
      'Se a imagem falhar, fica só um ícone quebrado sem explicação.',
      'Coloque alt="Descrição da imagem" dentro da tag <img>.'
    )
  ],
  2: [
    concept(
      'Espaços e borda (padding, border e margin)',
      'lab2-boxmodel',
      'Toda caixinha na tela tem espaço por dentro (padding), borda (border) e espaço por fora (margin).',
      'Deixar o texto respirar dentro do cartão e afastar um cartão do outro.',
      '.card { padding: 20px; border: 2px solid #651327; margin: 12px; }',
      'O texto fica afastado da borda e o cartão não gruda nos vizinhos.',
      'Se zerar o padding, o texto fica colado na borda.',
      'Aumente os números de padding, border e margin.'
    ),
    concept(
      'Cantos arredondados e cor ao passar o mouse (:hover)',
      'lab2-finish',
      'border-radius arredonda os cantos; :hover muda a cor quando o mouse passa em cima.',
      'Deixar botões e cartões mais bonitos e mostrar que dá para clicar.',
      '.cta { border-radius: 8px; }\n.cta:hover { background: #2f6fde; }',
      'Os cantos ficam suaves e o botão muda de cor com o mouse.',
      'Com border-radius: 0 os cantos ficam retos; sem :hover o botão não reage ao mouse.',
      'Coloque border-radius: 8px e a regra :hover de volta.'
    )
  ],
  3: [
    concept(
      'Colocar lado a lado com Flexbox (display: flex)',
      'lab3-flex',
      'Um jeito simples de colocar os cartões lado a lado (em linha) ou um embaixo do outro (em coluna).',
      'Alinhar menus e cartões sem precisar fazer contas difíceis.',
      '.cards { display: flex; justify-content: space-between; gap: 12px; }',
      'Os cartões ficam na mesma linha com espaço entre eles.',
      'Se trocar para display: block, os cartões caem um embaixo do outro.',
      'Coloque display: flex no bloco que guarda os cartões.'
    ),
    concept(
      'Organizar em grade com CSS Grid (display: grid)',
      'lab3-grid',
      'Um jeito de dividir a tela em colunas e linhas certinhas, como uma tabela.',
      'Montar vitrines e painéis com 2 ou 3 colunas iguais.',
      '.cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }',
      'Os cartões se ajeitam sozinhos em 2 colunas iguais.',
      'Sem display: grid, tudo volta para 1 coluna só.',
      'Coloque display: grid e grid-template-columns de volta.'
    )
  ],
  4: [
    concept(
      'Media Queries e Largura Fluida',
      'lab4-responsive',
      'Regras CSS condicionais (@media) combinadas com larguras flexíveis (100% e max-width).',
      'Adaptar a mesma página para celular (375 px), tablet (768 px) e computador (1024 px).',
      '.grade { display: grid; grid-template-columns: 1fr; }\n@media (min-width: 650px) { .grade { grid-template-columns: 1fr 1fr; } }',
      'Exibe 1 coluna no celular e várias colunas em telas maiores, sem barra horizontal.',
      'Sem @media ou com width fixo grande, o conteúdo transborda no celular.',
      'Remova larguras fixas maiores que a tela e mantenha @media (min-width: ...).'
    )
  ],
  5: [
    concept(
      'Eventos, Condicionais e DOM',
      'lab5-events',
      'Ouvintes de clique (addEventListener), variáveis, condicionais (if) e atualização de texto/classes no DOM.',
      'Fazer a página reagir às ações do usuário sem recarregar o navegador.',
      'btn.addEventListener("click", () => {\n  if (vagas > 0) { vagas--; contador.textContent = vagas; }\n});',
      'Cada clique reduz o contador e atualiza o número visível imediatamente.',
      'Sem addEventListener o botão não faz nada; sem if o contador fica negativo; sem textContent a tela não muda.',
      'Mantenha o listener, a condição if e a atualização de textContent.'
    )
  ],
  6: [
    concept(
      'preventDefault() e Regras de Negócio',
      'lab6-validation',
      'Método que cancela o recarregamento padrão do formulário para que o JavaScript valide os dados.',
      'Exibir mensagens claras de erro ou confirmação na própria página.',
      'form.addEventListener("submit", (e) => { e.preventDefault(); /* validar */ });',
      'Intercepta o envio, valida e-mail/idade e mostra o feedback colorido.',
      'Sem preventDefault(), a página recarrega e perde o estado do formulário.',
      'Chame e.preventDefault() no início da função de submit.'
    )
  ],
  7: [
    concept(
      'Foco Visível e Semântica Acessível',
      'lab7-a11y',
      'Indicação visual de foco (:focus), uso de <label>, alt e <button> nativo.',
      'Permitir que qualquer pessoa navegue usando apenas o teclado (Tab/Enter) ou leitor de tela.',
      'a:focus, input:focus { outline: 3px solid #2f6fde; }',
      'Destaca claramente o elemento ativo ao pressionar Tab.',
      'outline: none oculta onde o foco está; <div> no lugar de <button> não responde ao teclado.',
      'Substitua outline: none por um contorno sólido e use elementos nativos.'
    )
  ],
  8: [
    concept(
      'fetch(), JSON e try/catch',
      'lab8-api',
      'API assíncrona do navegador para buscar dados externos e tratar respostas ou falhas.',
      'Carregar informações dinâmicas e informar estados de carregamento, sucesso e erro.',
      'try { const r = await fetch(url); const dados = await r.json(); } catch (e) { /* erro */ }',
      'Busca os dados em JSON e atualiza a lista na tela.',
      'Sem .json() os dados não são lidos; sem try/catch uma falha quebra a execução.',
      'Mantenha await resposta.json() dentro de um bloco try/catch.'
    )
  ],
  9: [
    concept(
      'Função Componente e .map()',
      'lab9-components',
      'Função reutilizável que recebe um objeto de dados e retorna um elemento pronto.',
      'Evitar duplicação de HTML (princípio DRY) e facilitar manutenção em um único lugar.',
      'function criarCartao(item) { /* cria elemento */ }\nvitrine.append(...produtos.map(criarCartao));',
      'Gera automaticamente um cartão para cada item do array.',
      'Sem .map() os dados não viram elementos na tela.',
      'Passe a função componente para array.map(criarCartao).'
    )
  ],
  10: [
    concept(
      'Depuração de Tipos e Variáveis',
      'lab10-debug',
      'Identificação de erros de execução (ReferenceError) e de lógica (concatenação de texto) usando o Console.',
      'Localizar rapidamente a causa de cálculos errados ou scripts quebrados.',
      'const total = Number(campo.value) * 8;',
      'Converte o texto do input em número antes de multiplicar.',
      'Sem Number(), "3" + 8 resulta em "38"; variável com nome errado gera ReferenceError.',
      'Leia a linha do erro no Console e converta entradas com Number().'
    )
  ],
  11: [
    concept(
      'Testes de Fronteira (min e max)',
      'lab11-tests',
      'Verificação sistemática dos valores exatamente nos limites aceitos e logo fora deles.',
      'Descobrir regras mal configuradas antes de o sistema ir para produção.',
      '<input type="number" min="2" max="5" required>',
      'Aceita 2 e 5; rejeita 1 e 6.',
      'Um max="6" errado permite reservas acima do limite sem avisar o usuário.',
      'Ajuste min e max para os valores exatos da regra de negócio.'
    )
  ],
  12: [
    concept(
      'Limpeza de Estado e Integração',
      'lab12-integrator',
      'Limpar o contêiner (innerHTML = "") antes de renderizar novamente a lista de componentes.',
      'Evitar cartões duplicados quando os dados são atualizados ou filtrados.',
      'catalogo.innerHTML = "";\noficinas.forEach(renderCard);',
      'Substitui os cartões anteriores pelos novos dados de forma limpa.',
      'Sem limpar o contêiner, cada atualização duplica todos os cartões na tela.',
      'Adicione catalogo.innerHTML = "" antes de inserir os novos elementos.'
    )
  ]
};
