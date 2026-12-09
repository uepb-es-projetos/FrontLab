# FrontLab — Engenharia de Software II · UEPB

Laboratório prático de front-end para as turmas da manhã e da noite. O aplicativo é estático e usa o armazenamento local do navegador. Os estudantes podem usar uma instalação publicada sem conta ou ferramentas adicionais.

## Desenvolvimento

Requer Node.js 20.19+ ou 22.12+.

```sh
npm ci
npm run dev
npm test
npm run build
npx playwright install chromium
npx playwright test
```

Para usar o Chrome instalado localmente nos testes, defina a variável `FRONTLAB_BROWSER=chrome`. Os testes de navegador exercitam a compilação de produção sob o mesmo caminho relativo do GitHub Pages. O workflow na raiz do repositório publica tanto o card de acesso quanto essa compilação.

## Integração ao GitHub Pages

O diretório `dist/` é autocontido e adota caminhos relativos. No fluxo de publicação já usado pelo repositório anfitrião, copie o conteúdo de `dist/` para `frontlab/` na raiz do artefato Pages. Acrescente à página inicial existente um card com link relativo `./frontlab/`. Revise o fluxo atual antes de alterar o destino de publicação.

Os fontes dos laboratórios ficam em `src/labs.js`. Cada entrada define exemplos, código inicial, dicas e critérios. Os critérios executam no iframe de validação. Os laboratórios de responsividade e integração são validados em 375 px e 1024 px. O currículo e a rubrica também estão disponíveis no guia público.

## Uso em sala

Compartilhe o endereço publicado com as turmas da manhã e da noite. Cada estudante cadastra a identificação, desenvolve os desafios e envia individualmente o PDF e o ZIP pelo ambiente acadêmico. Oriente a turma a exportar backups quando precisar trocar de computador.

O ambiente de visualização usa um iframe de origem opaca, sem acesso ao LocalStorage do FrontLab. O laboratório de APIs usa dados locais. Os resultados automáticos representam critérios observáveis e podem ser alterados no navegador. Revise a interface, o código e a justificativa antes de atribuir a nota.

O PDF inclui códigos, resultados e reflexões. A captura da interface não está incluída na exportação. Projetos que dependam de serviços remotos ou de arquivos extras adicionados fora do editor precisam dessas dependências para funcionar após a extração.
