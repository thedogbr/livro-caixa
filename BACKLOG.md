# Backlog do Livro-Caixa

Origem: analise financeira feita em 17/12/2026. Marque `[x]` ao concluir e anote a data.

## 0. Urgente

- [x] **Remover o `SEED_DATA` do `index.html`.** Concluido em 17/12/2026: removidos `SEED_DATA`, `importarSeed()`, o banner de importacao e o botao. O campo `seedImportado` continua no JSON (sem mudanca de formato), so nao e mais usado.
- [ ] A lista antiga continua no historico do git (repositorio publico). Avaliar com o dono se vale reescrever o historico ou tornar o repositorio privado (GitHub Pages em repositorio privado exige plano pago).
- [ ] Redefinir o segredo do cliente OAuth no Google Cloud (apareceu em um print de conversa). O app nao usa o segredo, entao nao quebra nada.

## 1. Registro e conciliacao (corrigir o que ja esta lancado)

Fazer junto com o dono, item a item, com aprovacao dele antes de gravar.

- [ ] Criar o tipo "transferencia entre contas": nao conta como receita, faturamento nem base de pro-labore. Hoje existem transferencias proprias lancadas como "trabalho" e recebimento, o que infla faturado e recebido.
- [ ] Conferir recebimentos de set a nov/2026 contra o extrato do BB (o BB mostra o pagador e o CPF/CNPJ em Pix, Movimentacoes Pix): ha um recebimento sem entrada no banco, um Pix lancado com data e pagador diferentes do banco, e duas datas de outubro divergentes. As contas Nubank ainda nao foram conferidas.
- [ ] Registrar as retiradas reais de pro-labore (hoje nenhuma lancada, embora haja saidas frequentes do BB para o CPF do dono).
- [ ] Preencher CPF/CNPJ dos clientes (a maioria esta em branco), vencimento dos trabalhos sem vencimento (eles nao entram nos alertas), conta dos recebimentos antigos e a forma "Outro" dos importados.

## 2. Funcionalidades (alta prioridade)

- [x] **Duas empresas (Junior e Diana):** seletor no topo, empresa por trabalho, despesa, conta e cartao, pro-labore separado e tela para separar os lancamentos antigos. Construido em 26/12/2026.
- [ ] Acesso da Diana ao app: liberar o login dela e proteger contra sobrescrita (ver secao 4) antes.
- [ ] **Conciliacao bancaria:** importar extrato do BB (CSV ou OFX) e casar cada credito com um recebimento por valor, data e CPF/CNPJ do pagador. Marcador "conciliado" no recebimento e lista de creditos sem lancamento.
- [ ] **Resultado mensal (DRE simples):** receita menos despesas, impostos e pro-labore, com margem.
- [ ] **Impostos:** cadastrar regime e aliquota, provisionar a cada recebimento, acompanhar acumulado do ano contra o limite de faturamento. Detalhes de regime e de quem emite a nota: combinar com o dono e o contador antes de implementar.
- [ ] **Nota fiscal por trabalho:** numero, data de emissao, status (emitida ou pendente), emitente.

## 3. Funcionalidades (media prioridade)

- [ ] Parcelas planejadas por trabalho (sinal e saldo com datas), com atraso calculado por parcela.
- [ ] Fluxo de caixa projetado para 30, 60 e 90 dias: a receber por vencimento menos despesas fixas e impostos.
- [ ] Tipo de servico (casamento, formatura, corporativo, arquitetura etc.) e custos por trabalho (deslocamento, assistente, album/fotolivro revendido) para ver margem por segmento.
- [ ] Regua de cobranca: botao que gera a mensagem pronta para trabalhos atrasados.
- [ ] Despesas: categorias com sugestao automatica pela descricao, separacao PF e PJ, importar as faturas de cartao que faltam, lancar impostos e tarifas bancarias.
- [ ] Painel: indicador de concentracao por cliente e prazo medio de recebimento.

## 4. Organizacao, seguranca e desenvolvimento

- [x] Os backups (manual e mensal) agora incluem `arquivosImportadosCSV`. Concluido em 26/12/2026.
- [ ] Lixeira ou desfazer na exclusao (hoje excluir trabalho apaga recebimentos sem volta).
- [ ] Fechamento de mes (travar edicao de meses fechados).
- [ ] Aviso de duplicidade ao registrar recebimento parecido com outro.
- [ ] Historico de alteracoes (o que mudou e quando).
- [ ] Proteger contra sobrescrita com dois dispositivos abertos (checar a data de modificacao do arquivo no Drive antes de gravar e avisar).
- [ ] Publicar o app no Google (sair do modo de teste) para o login nao expirar a cada 7 dias.
- [ ] **Modo demo/local com dados ficticios** (sem login Google), para desenvolver e testar sem tocar nos dados reais e sem depender da origem autorizada no OAuth.
- [ ] Dividir o `index.html` em arquivos (estilos, dados, uma por aba) quando fizer sentido, mantendo o GitHub Pages sem build.
- [x] Botao "Salvar copia no computador" (aba Relatorios): grava uma copia completa dos dados numa pasta local escolhida (D:\Livro Caixa Backup). Concluido em 17/12/2026.
- [ ] Corrida no carregamento do login: o script do Google chama `initGis()` no `onload` e, se carregar antes do script principal, da `initGis is not defined` e o botao "Conectar ao Google Drive" pode ficar desabilitado ate recarregar. Chamar `initGis()` tambem no fim do script principal quando `window.google` ja existir.
- [ ] Trocar os travessoes que ainda aparecem nos textos do app (cerca de 40 ocorrencias, em alertas, titulos e celulas vazias) por virgula, dois pontos ou ponto.
- [ ] Testes automatizados das contas (saldo de trabalho, pro-labore, totais por mes) com dados ficticios.
