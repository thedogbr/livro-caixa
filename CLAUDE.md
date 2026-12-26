# Livro-Caixa

App web de controle financeiro de um fotografo freelancer (PJ), usado por uma pessoa so. Recebimentos, valores em aberto, clientes com dados para nota fiscal, trabalhos, relatorios, pro-labore, despesas (com importacao de fatura de cartao) e tarefas com agenda.

- Idioma do app e das conversas: portugues do Brasil.
- Nunca usar travessao (o caractere longo) em textos escritos para o dono, nem nos textos do app. Usar virgula, dois pontos ou ponto.
- Publicado em https://thedogbr.github.io/livro-caixa/ (GitHub Pages, branch `main`, raiz do repositorio).

## Regra de ouro: este repositorio e PUBLICO

Nunca commitar dados reais: backups JSON, `livro-caixa-dados.json`, CSV de fatura, tokens, segredo do cliente OAuth, nomes de clientes, valores ou extratos. O `.gitignore` cobre os padroes comuns, mas confira o `git diff --staged` antes de cada commit. Os dados de verdade ficam so no Google Drive do dono.

## Estrutura

```
index.html          o app inteiro (HTML + CSS + JS puro, sem framework, sem build)
scripts/check.mjs   valida a sintaxe do JS embutido (node scripts/check.mjs)
CLAUDE.md           este arquivo
BACKLOG.md          pendencias e melhorias, por prioridade
```

Nao existe build nem dependencia npm. Bibliotecas externas por CDN: Google Identity Services, jsPDF 2.5.1 (cdnjs) e Google Fonts (Fraunces, IBM Plex Sans, IBM Plex Mono).

## Como validar e publicar

1. Editar `index.html`.
2. `node scripts/check.mjs` (precisa passar).
3. Commit e `git push origin main`. O GitHub Pages publica em 1 a 2 minutos.
4. O dono recarrega com Ctrl+F5.

Se mudar `DRIVE_SCOPE`, o dono precisa limpar o localStorage (`localStorage.clear()` no console) e reconectar o Google, senao o token antigo continua sem a permissao nova.

## Armazenamento e login

- Dados: um unico arquivo JSON, `livro-caixa-dados.json`, dentro da pasta `Livro-Caixa` do Google Drive do dono. Subpastas: `Backups` e `Faturas Cartão`. Tudo e localizado por NOME (constantes `APP_FOLDER_NAME` e `DATA_FILE_NAME`), sem IDs fixos.
- Login: Google Identity Services, token client (fluxo implicito). Constante `GOOGLE_CLIENT_ID` no topo do script. O app nao usa segredo de cliente.
- Escopos (`DRIVE_SCOPE`): `drive.file`, `drive.readonly` (para enxergar CSV de fatura que o dono salva na pasta, que o app nao criou) e `calendar.events`.
- Token cacheado em `localStorage` (`lc-token`, cerca de 1 hora) e flag `lc-authed`.
- O app Google esta em modo de teste: o login expira a cada cerca de 7 dias e so o e-mail do dono esta autorizado.
- Navegador do dono e o Edge: a protecao contra rastreamento dele bloqueia o login silencioso do Google. Exige excecoes para `thedogbr.github.io` e `accounts.google.com`.
- Teste local: a origem `localhost` provavelmente NAO esta autorizada no cliente OAuth, entao o login falha fora do endereco publicado. Ver BACKLOG ("modo demo").
- Copia no computador: botao "Salvar copia no computador" (aba Relatorios, junto dos botoes de backup) grava `livro-caixa-copia-AAAA-MM-DD-HHhMM.json` numa pasta local escolhida pelo dono (ele usa `D:\Livro Caixa Backup`), pela File System Access API (Edge/Chrome). A pasta fica guardada no IndexedDB `livro-caixa-local` deste navegador; "Trocar pasta" escolhe outra. So grava no computador, nunca no Drive. Mesmo formato do arquivo de dados, mais `exportadoEm`.
- Gravacao: `saveAll()` regrava o arquivo inteiro (ultima gravacao vence). Dois dispositivos abertos ao mesmo tempo podem sobrescrever um ao outro.

## Modelo de dados (`state` e o JSON do Drive)

- `clientes[]`: id, nome, documento (CPF/CNPJ), ie, email, telefone, endereco, cidade, uf, cep, observacoes
- `trabalhos[]`: id, clienteId, descricao, valor, dataEmissao, vencimento, observacoes
- `recebimentos[]`: id, trabalhoId, valor, data, forma, contaId
- `contas[]`: id, nome (padrao em `CONTAS_PADRAO`; o dono cria outras em "Gerenciar contas")
- `tarefas[]`: id, titulo, prazo, feito, criadoEm, concluidoEm
- `retiradas[]`: id, valor, data, contaId, observacoes (pro-labore)
- `despesas[]`: id, descricao, valor, data, tipo ('fixo' | 'variavel'), categoria, cartaoId, origem ('manual' | 'csv'), arquivoOrigem. Valor negativo = estorno ou credito.
- `cartoes[]`: id, nome, diaFechamento
- `arquivosImportadosCSV[]`: nomes de CSV ja importados
- `configProLabore`: { percentualPadrao, percentuais: {"AAAA-MM": n}, mesInicio: "AAAA-MM" }
- `seedImportado`: boolean legado (a importacao inicial da planilha ja foi feita e o codigo dela foi removido). Continua sendo lido e gravado so para nao mudar o formato do arquivo.

- `empresasConfiguradas`: boolean. `configProLaboreDiana`: mesmo formato de `configProLabore` (que e a do Junior). So sao gravados depois da separacao.
- `empresaId` ('junior' | 'diana', constante `EMPRESAS`): campo opcional em `trabalhos`, `despesas`, `retiradas`, `contas` e `cartoes`. O recebimento NAO tem empresa propria: segue a do trabalho (`empresaDoRecebimento`).

Datas sao strings ISO `AAAA-MM-DD`. Ao criar `Date` a partir delas use `new Date(iso + 'T00:00:00')` para nao deslocar um dia por fuso. Ids vem de `uid()`.

Ao criar campo novo: ele deve ser opcional, com valor padrao no `bootAfterAuth()` (que carrega o JSON), porque o arquivo do Drive ja existe com o formato antigo. Incluir o campo em `dadosParaSalvar()`, usado por `saveAll()` e por todos os backups, senao ele nao e salvo.

## Mapa do codigo (`index.html`, secoes marcadas por `/* ============ NOME ============ */`)

STATE, CONFIGURACAO DO GOOGLE DRIVE (login, `driveFetch`, `driveLoad`, `driveSave`, `bootAfterAuth`, `saveAll`), BACKUPS NO GOOGLE DRIVE, PASTA VIGIADA DE FATURAS (CSV), IMPORTACAO DE CSV DE FATURA, HELPERS, EMPRESAS (Junior e Diana), RENDER SHELL (`render()`), PAINEL, CLIENTES, CONSOLIDACAO DE ANIVERSARIOS/CASAMENTOS, TRABALHOS, RECEBIMENTOS, RELATORIOS, PRO-LABORE, DESPESAS, PDF, BACKUP, COPIA NO COMPUTADOR (pasta local), TAREFAS & AGENDA (Google Calendar), MODAL SHELL, EVENT WIRING (`attachViewHandlers`).

Use busca por nome de funcao em vez de numero de linha, que muda.

## Convencoes

- Cada aba tem uma funcao `renderXxx()` que devolve uma string de HTML (template string). `render()` redesenha a aba atual e `attachViewHandlers()` religa os eventos depois de cada render.
- Campo de busca: ao digitar, grava no `state`, chama `render()` e devolve o foco ao campo com o cursor no fim (ver `busca-trabalhos` e `busca-recebimentos`).
- Mensagens: usar `showAlert()` e `showConfirm()` (modais proprios, assincronos). Nunca `alert()` ou `confirm()` nativos.
- Salvar: alterar o `state`, chamar `await saveAll()`; se falhar, restaurar a copia de seguranca do array e avisar (padrao nos formularios de trabalho e recebimento).
- Dinheiro: `formatBRL()`. Datas: `formatDate()`. Texto vindo de dados dentro de HTML: sempre `escapeHtml()`.
- Visual: tema escuro, variaveis CSS em `:root` (`--ink*`, `--brass`, `--moss`, `--rust`, `--paper*`). Manter esse vocabulario.
- Edicoes pequenas e cirurgicas. O arquivo e grande: nao reescrever o que nao precisa.

## Regras de negocio ja decididas pelo dono

- Duas empresas, Junior e Diana, com seletor no topo (Junior, Diana, As duas juntas). Nas telas, usar `trabalhosVis()`, `recebimentosVis()`, `despesasVis()`, `retiradasVis()`, `cartoesVis()`, `contasVis()` e `configPL()`, nunca `state.xxx` direto para listar ou somar. Clientes e tarefas sao compartilhados. Pro-labore nunca soma as duas.
- Enquanto `empresasConfiguradas` for false o app funciona sem filtro; o dono inicia a separacao pelo Painel (`openSepararEmpresasModal`), que faz backup no Drive antes e so grava depois de ele conferir.
- Conta de uma empresa recebendo trabalho da outra: avisar, mas aceitar. O valor conta para a empresa do trabalho.
- Excluir um trabalho tambem exclui os recebimentos dele (nunca deixar recebimento orfao), com aviso mostrando quantidade e total.
- Pro-labore: sugerido = recebido no mes x percentual do mes (padrao 30%). So vale a partir de `mesInicio`. O percentual muda mes a mes.
- Recebimento exige conta. Valor acima do saldo do trabalho pede confirmacao.
- Importacao de CSV de fatura: itens de valor negativo vem desmarcados; "Estorno de compra (Nome)" e pareado automaticamente com a compra original e ambos ficam de fora. Cada despesa importada leva `arquivoOrigem`, o que permite "Esquecer" o arquivo ou excluir as despesas dele em massa.
- Cliente generico: os clientes "Aniversario" e "Casamento" agrupam varios trabalhos; o nome da pessoa vai na descricao do trabalho.
- Nao automatizar acesso ao extrato do banco do dono (sem Open Finance nem engenharia reversa). O caminho aceito e importar arquivos exportados por ele.
- O app so roda com a pagina aberta; nada acontece em segundo plano.

## Como trabalhar com o dono

- Ele nao e programador. Explicar o resultado em linguagem simples, dizer o que mudou na tela.
- Antes de mudar o formato dos dados ou excluir algo, avisar e pedir confirmacao.
- Depois de publicar, dizer em uma frase o que mudou e lembrar do Ctrl+F5.
- Prioridades e ideias em `BACKLOG.md`. Mantenha esse arquivo atualizado ao concluir ou acrescentar itens.
