# Documentação do Software — Sistema de Pedidos (Cliente-Servidor)

| Campo | Valor |
|---|---|
| **Versão do documento** | 1.2 |
| **Data** | 26/11/2026 |
| **Autor(es)** | Bianca Alves, Beatriz Feitosa, Felipe Penha, Henrique Gonzalez, Matheus Sivero, Miguel Moreira |
| **Status** | Revisado — sistema implementado; execução formal dos testes pendente |
| **Aprovado por** | *(a preencher — professor/avaliador da disciplina)* |

## Histórico de Revisões

| Versão | Data | Autor | Descrição da alteração |
|---|---|---|---|
| 1.0 | 18/09/2026 | Miguel Moreira | Criação do documento a partir de levantamento de requisitos |
| 1.0.1 | 02/10/2026 | Bianca Alves | Detalhamento dos requisitos funcionais e das regras de negócio |
| 1.0.2 | 16/10/2026 | Beatriz Feitosa | Inclusão dos requisitos não funcionais e das considerações sobre a LGPD |
| 1.0.3 | 30/10/2026 | Felipe Penha | Elaboração dos diagramas e da visão arquitetural |
| 1.0.4 | 06/11/2026 | Henrique Gonzalez | Elaboração do plano de testes manuais |
| 1.0.5 | 13/11/2026 | Matheus Sivero | Revisão do glossário e das decisões de arquitetura |
| 1.1 | 22/11/2026 | Equipe de desenvolvimento | Atualização após a implementação: stack definida (MySQL, Express, Vite, Tailwind CSS); carrinho persistido no banco; endereço no cadastro; cancelamento exclusivo do cliente; novos RF-20, RNF-09 e RN-09 a RN-11; modelo de dados (6.6) e endpoints (6.13); ADR-07 a ADR-12; casos de teste CT-22 a CT-36; matriz de rastreabilidade completa; correção do sumário e da numeração das seções 10 e 11 |
| 1.2 | 26/11/2026 | Equipe do projeto | Reorganização do conteúdo no modelo padrão de documentação e atualização da lista de autores |

---

## Sumário

1. [Visão Geral](#1-visão-geral)
2. [Escopo do Projeto](#2-escopo-do-projeto)
3. [Requisitos Funcionais](#3-requisitos-funcionais)
4. [Requisitos Não Funcionais](#4-requisitos-não-funcionais)
5. [Regras de Negócio](#5-regras-de-negócio)
6. [Projeto e Arquitetura do Software](#6-projeto-e-arquitetura-do-software)
7. [Plano e Casos de Teste](#7-plano-e-casos-de-teste)
8. [Matriz de Rastreabilidade](#8-matriz-de-rastreabilidade-requisitos-x-testes-x-código-fonte)
9. [Glossário](#9-glossário)
10. [Anexos e Referências](#10-anexos-e-referências)

---

## 1. Visão Geral

### 1.1 Propósito do documento
Este documento descreve os requisitos, regras de negócio, arquitetura e plano de testes de um **Sistema de Pedidos** com arquitetura **cliente-servidor**, desenvolvido com finalidade acadêmica/didática. Destina-se ao próprio grupo de desenvolvimento e a eventuais avaliadores (professores) do projeto.

### 1.2 Descrição resumida do sistema
Sistema web de pedidos composto por um **cliente** (front-end em **React**, com Vite, React Router e Tailwind CSS, executado no navegador) e um **servidor** (back-end em **Node.js** com Express, expondo uma **API REST**), com persistência em banco de dados **relacional (MySQL)**. O sistema possui dois perfis de acesso: **Cliente** (usuário final, que navega pelo catálogo, monta o carrinho e finaliza pedidos com pagamento simulado) e **Administrador** (responsável por gerenciar produtos, processar pedidos e atualizar seus status).

### 1.3 Stakeholders

| Nome / Papel | Responsabilidade | Contato |
|---|---|---|
| Bianca Alves, Beatriz Feitosa, Felipe Penha, Henrique Gonzalez, Matheus Sivero, Miguel Moreira | Desenvolvimento completo do sistema (grupo) — front-end, back-end e documentação | |
| Professor / Avaliador | Avaliação do projeto acadêmico | |
| Cliente (perfil de usuário) | Ator do sistema: navega, compra e acompanha pedidos | |
| Administrador (perfil de usuário) | Ator do sistema: gerencia produtos e pedidos | |

---

## 2. Escopo do Projeto

### 2.1 Objetivos do projeto
- Praticar o desenvolvimento de uma aplicação **cliente-servidor** completa, com front-end e back-end separados se comunicando via API REST.
- Implementar um fluxo de e-commerce simplificado: catálogo → carrinho → checkout (pagamento simulado) → acompanhamento de pedido.
- Praticar conceitos de autenticação, autorização por perfil (cliente/admin) e persistência em banco relacional.
- Servir como material de estudo/portfólio didático do grupo.

### 2.2 Dentro do escopo (In Scope)
**Perfil Cliente:**
- Cadastro de novo usuário cliente, com endereço de entrega (CEP, número e complemento) *(item identificado como necessário — ver observação ao final da lista)*.
- Login e logout do cliente.
- Visualização do catálogo de produtos (com busca por nome) e dos detalhes de cada produto.
- Adição, remoção e atualização de quantidade de itens no carrinho, que fica persistido no banco de dados.
- Finalização de pedido, com **pagamento simulado** (sem integração com gateway real).
- Consulta ao histórico de pedidos e ao status atual de cada um.
- Cancelamento de pedido, restrito a pedidos ainda no status "Pendente" *(item identificado como necessário — ver observação).*

**Perfil Administrador:**
- Login/autenticação do administrador, com perfil distinto do cliente.
- Gerenciamento de produtos: cadastro, edição e inativação/reativação (sem exclusão física).
- Controle de estoque (quantidade disponível) por produto.
- Processamento e listagem dos pedidos recebidos, com filtro por status e dados do cliente (incluindo o endereço de entrega).
- Cálculo automático do total do pedido, feito no servidor.
- Atualização do status do pedido (Pendente → Confirmado → Entregue). O cancelamento é feito exclusivamente pelo cliente, enquanto o pedido estiver "Pendente".

> **Observação:** os itens marcados acima como "identificados como necessários" não constavam explicitamente no escopo informado pelo grupo, mas foram adicionados por serem pré-requisitos técnicos ou de consistência para o restante do fluxo funcionar (ex.: não é possível haver "login do cliente" sem uma forma de criar essa conta antes). A lista completa desses itens pode ser consultada na coluna "Origem / Solicitante" das tabelas de requisitos funcionais (seção 3.1) e de regras de negócio (seção 5.1).

### 2.3 Fora do escopo (Out of Scope)
- Integração com gateway de pagamento real (Stripe, PagSeguro, Mercado Pago etc.) — o pagamento é **simulado**.
- Cálculo de frete e integração com transportadoras.
- Aplicativo mobile nativo (o sistema é web e **responsivo**, mas não há aplicativo nativo).
- Recuperação de senha por e-mail (fluxo de "esqueci minha senha") — pode ser tratado em versão futura.
- Notificações por e-mail/SMS sobre mudança de status do pedido.
- Testes automatizados (unitários/integração) — apenas testes manuais, conforme definido pelo grupo.
- Múltiplos administradores com níveis de permissão diferentes (haverá apenas um perfil "admin" genérico).
- Cancelamento de pedido pelo administrador (apenas o cliente cancela, enquanto o pedido estiver "Pendente").
- Exclusão física de produtos (a remoção é feita por inativação).
- Edição dos dados cadastrais do cliente (incluindo o endereço) após o cadastro.
- Renovação de sessão (refresh token) e paginação do catálogo.
- Upload de imagens de produtos (é informada apenas a URL da imagem).

### 2.4 Premissas
- O grupo possui ambiente com Node.js (versão 20 ou superior) e MySQL 8 (ou MariaDB compatível, como o fornecido pelo XAMPP) instalados/configurados para desenvolvimento.
- O sistema será executado em ambiente local/de desenvolvimento, sem necessidade de infraestrutura de produção.
- Haverá conexão de rede local entre cliente (navegador) e servidor (API), mesmo em ambiente de desenvolvimento.
- Os dados cadastrados (usuários, produtos) serão fictícios, sem uso de dados pessoais reais.

### 2.5 Restrições
- Arquitetura obrigatoriamente **cliente-servidor**: front-end (React) e back-end (Node.js/API REST) desacoplados.
- Comunicação entre cliente e servidor via **API REST** (não GraphQL, não WebSocket).
- Banco de dados **relacional** (MySQL).
- Sem testes automatizados; validação por testes manuais roteirizados (seção 7).
- Prazo de entrega vinculado ao cronograma da disciplina acadêmica *(data específica a definir pelo grupo)*.

### 2.6 Riscos identificados

| ID | Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|---|
| R-01 | Ausência de testes automatizados pode deixar passar regressões ao alterar o back-end | Média | Médio | Elaborar roteiro de testes manuais (seção 7) e executá-lo a cada alteração relevante |
| R-02 | Cálculo do total do pedido feito de forma inconsistente (ex.: confiar em valor enviado pelo cliente) pode gerar total incorreto ou vulnerabilidade | Média | Alto | Total deve ser **sempre recalculado no servidor** a partir do catálogo (RN-05) |
| R-03 | Falta de controle de estoque no carrinho pode permitir pedidos de produtos indisponíveis | Média | Médio | Validar estoque no momento de adicionar ao carrinho e novamente no checkout (RN-02, RN-03) |
| R-04 | Ausência de fluxo de cadastro de cliente inviabiliza o login (dependência não coberta no escopo original) | Alta | Alto | Incluído como requisito RF-01 nesta documentação |
| R-05 | Cliente ou administrador acessando rotas fora do seu perfil (ex.: cliente chamando endpoint de admin) | Média | Alto | Middleware de autorização por perfil no back-end, validando o token em toda rota protegida (RNF-04) |
| R-06 | Prazo acadêmico apertado pode levar à entrega de funcionalidades incompletas | Média | Médio | Priorizar fluxo principal (login → catálogo → carrinho → checkout → status) antes de itens secundários |
| R-07 | Compras simultâneas do último item em estoque podem gerar estoque negativo ou pedidos inconsistentes | Média | Alto | Checkout executado em transação, com bloqueio das linhas dos produtos (`SELECT ... FOR UPDATE`) e nova validação de estoque (RN-02, RNF-02) |
| R-08 | Cancelamento pelo cliente e atualização de status pelo administrador ocorrendo ao mesmo tempo sobre o mesmo pedido | Baixa | Médio | Cancelamento e mudança de status em transação com bloqueio do pedido; a transição só é aceita se for válida no momento (RN-07) |

### 2.7 Entregáveis
- Código-fonte do back-end (API REST em Node.js/Express), na pasta `server`.
- Código-fonte do front-end (aplicação React com Vite), na pasta `client`.
- Script de criação do banco de dados (`server/database/schema.sql`) e script de carga inicial (`server/database/seed.js`, que cria a conta de administrador e produtos de exemplo).
- Arquivos `.env.example` do back-end e do front-end.
- Esta documentação de software.

---

## 3. Requisitos Funcionais

> Requisitos funcionais descrevem **o que** o sistema deve fazer.

### Convenção de ID
`RF-XX` (Requisito Funcional número XX)

### 3.1 Lista de Requisitos Funcionais

| ID | Descrição | Prioridade | Origem / Solicitante | Status |
|---|---|---|---|---|
| RF-01 | O sistema deve permitir o cadastro de um novo usuário cliente (nome, e-mail, senha e endereço de entrega: CEP, número e complemento opcional). | Alta | Identificado como necessário (pré-requisito do login) | Concluído |
| RF-02 | O sistema deve permitir que o cliente realize login com e-mail e senha. | Alta | Grupo | Concluído |
| RF-03 | O sistema deve permitir que o cliente visualize a lista de produtos disponíveis (catálogo), com busca por nome; produtos inativos não são exibidos e produtos sem estoque são sinalizados como "Esgotado". | Alta | Grupo | Concluído |
| RF-04 | O sistema deve permitir que o cliente visualize os detalhes de um produto específico. | Média | Identificado como necessário (complementa RF-03) | Concluído |
| RF-05 | O sistema deve permitir que o cliente adicione produtos ao carrinho de compras, que é persistido no servidor. | Alta | Grupo | Concluído |
| RF-06 | O sistema deve permitir que o cliente remova produtos do carrinho ou altere a quantidade de um item. | Alta | Identificado como necessário (complementa o carrinho) | Concluído |
| RF-07 | O sistema deve exibir o carrinho com os itens selecionados e o valor total calculado. | Alta | Grupo | Concluído |
| RF-08 | O sistema deve permitir que o cliente finalize o pedido (checkout), com etapa de **pagamento simulado**. | Alta | Grupo | Concluído |
| RF-09 | O sistema deve permitir que o cliente consulte o histórico de seus pedidos (data, itens com o preço da compra e total) e o status atual de cada um. | Alta | Grupo | Concluído |
| RF-10 | O sistema deve permitir que o cliente cancele um pedido, desde que este esteja com status "Pendente". | Média | Identificado como necessário (contrapartida do status "Cancelado") | Concluído |
| RF-11 | O sistema deve permitir que o administrador realize login/autenticação, com perfil distinto do cliente. | Alta | Grupo | Concluído |
| RF-12 | O sistema deve permitir que o administrador cadastre novos produtos (nome, descrição, preço, estoque e URL de imagem opcional). | Alta | Grupo | Concluído |
| RF-13 | O sistema deve permitir que o administrador edite produtos existentes. | Alta | Grupo | Concluído |
| RF-14 | O sistema deve permitir que o administrador inative (e reative) produtos, sem exclusão física, preservando o histórico de pedidos. | Média | Grupo | Concluído |
| RF-15 | O sistema deve permitir que o administrador controle o estoque (quantidade disponível) de cada produto, informando a quantidade total. | Alta | Grupo | Concluído |
| RF-16 | O sistema deve permitir que o administrador visualize e processe a lista de pedidos recebidos, com filtro por status e dados do cliente (nome, e-mail e endereço de entrega). | Alta | Grupo | Concluído |
| RF-17 | O sistema deve calcular automaticamente o total do pedido no servidor, a partir dos itens e preços do catálogo. | Alta | Grupo | Concluído |
| RF-18 | O sistema deve permitir que o administrador atualize o status do pedido (Pendente → Confirmado → Entregue). O cancelamento é exclusivo do cliente (RF-10). | Alta | Grupo | Concluído |
| RF-19 | O sistema deve restringir o acesso às funcionalidades administrativas apenas a usuários autenticados com perfil "Administrador" e às funcionalidades de compra (carrinho e pedidos do cliente) apenas ao perfil "Cliente". | Alta | Identificado como necessário (segurança de perfis) | Concluído |
| RF-20 | O sistema deve permitir que o usuário autenticado encerre a sessão (logout). | Média | Identificado como necessário (encerramento de sessão) | Concluído |

### 3.2 Detalhamento de Requisitos

#### RF-01 — Cadastro de usuário cliente
- **Descrição:** O sistema deve permitir que um novo cliente crie uma conta informando nome, e-mail, senha e endereço de entrega (CEP, número e complemento opcional).
- **Ator(es):** Cliente (não autenticado)
- **Pré-condições:** E-mail ainda não cadastrado no sistema.
- **Fluxo principal:**
  1. Usuário acessa a tela de cadastro.
  2. Usuário informa nome, e-mail, senha, CEP, número e, opcionalmente, complemento.
  3. Sistema valida os dados (RN-01, RN-09) e verifica se o e-mail já existe.
  4. Sistema cria a conta com senha armazenada de forma segura (hash) e cria o carrinho vazio do cliente.
  5. Sistema confirma o cadastro e direciona para o login.
- **Fluxos alternativos / exceções:**
  - E-mail já cadastrado → sistema exibe mensagem de erro (HTTP 409).
  - Senha fora dos critérios mínimos (RN-01) → sistema exibe mensagem de erro.
  - Campo obrigatório ausente ou e-mail em formato inválido → sistema exibe mensagem de erro (RN-09).
- **Pós-condições:** Novo usuário cliente (e seu carrinho) criado no banco de dados.
- **Critérios de aceite:**
  - [ ] Cadastro com dados válidos é concluído com sucesso.
  - [ ] Cadastro com e-mail duplicado é rejeitado com mensagem clara.
  - [ ] Senha é armazenada com hash, nunca em texto puro.
  - [ ] Endereço (CEP, número e complemento) é gravado junto com a conta.
- **Requisitos relacionados:** RF-02, RNF-04, RN-01, RN-09

#### RF-02 — Login do cliente
- **Descrição:** O sistema deve autenticar o cliente a partir de e-mail e senha, retornando um token de sessão (JWT, com validade de 2 horas) com o perfil "cliente".
- **Ator(es):** Cliente
- **Pré-condições:** Cliente previamente cadastrado (RF-01).
- **Fluxo principal:**
  1. Cliente informa e-mail e senha na tela de login.
  2. Sistema valida as credenciais.
  3. Sistema gera e retorna um token de autenticação contendo o perfil do usuário.
  4. Cliente é redirecionado para a página de catálogo.
- **Fluxos alternativos / exceções:**
  - Credenciais inválidas → sistema exibe mensagem de erro, sem indicar se o erro é no e-mail ou na senha.
- **Pós-condições:** Cliente autenticado, com token válido para requisições subsequentes.
- **Critérios de aceite:**
  - [ ] Login com credenciais válidas retorna token e redireciona ao catálogo.
  - [ ] Login com credenciais inválidas é rejeitado com mensagem genérica.
- **Requisitos relacionados:** RF-01, RNF-04

#### RF-03 — Catálogo de produtos
- **Descrição:** O sistema deve permitir que o cliente visualize a lista de produtos disponíveis, com busca por nome; produtos inativos não são exibidos e produtos sem estoque são sinalizados como "Esgotado".
- **Ator(es):** Cliente (a consulta à API é pública)
- **Pré-condições:** Aplicação em execução.
- **Fluxo principal:**
  1. Usuário acessa o catálogo.
  2. Sistema exibe os produtos ativos.
  3. Opcionalmente, usuário busca por nome e o sistema filtra a lista.
- **Fluxos alternativos / exceções:**
  - Busca sem resultados → sistema exibe "Nenhum produto encontrado.".
- **Pós-condições:** Lista de produtos exibida.
- **Critérios de aceite:**
  - [ ] Produtos inativos não aparecem no catálogo.
  - [ ] Produto sem estoque é sinalizado como "Esgotado".
  - [ ] A busca por parte do nome filtra a lista.
- **Requisitos relacionados:** RF-04, RN-10

#### RF-04 — Detalhes do produto
- **Descrição:** O sistema deve permitir que o cliente visualize os detalhes de um produto específico.
- **Ator(es):** Cliente (a consulta à API é pública)
- **Pré-condições:** Produto cadastrado e ativo.
- **Fluxo principal:**
  1. Usuário seleciona um produto no catálogo.
  2. Sistema exibe os detalhes do produto.
- **Fluxos alternativos / exceções:**
  - Produto inativo ou inexistente → sistema informa "Produto não encontrado" (HTTP 404).
  - Produto sem estoque → exibido como "Esgotado", sem formulário de compra.
- **Pós-condições:** Detalhes do produto exibidos.
- **Critérios de aceite:**
  - [ ] Detalhes correspondem ao produto selecionado.
  - [ ] Produto esgotado não pode ser adicionado ao carrinho pela página.
- **Requisitos relacionados:** RF-03, RF-05, RN-10

#### RF-05 a RF-07 — Carrinho de compras
- **Descrição:** O sistema deve permitir montar um carrinho com produtos do catálogo, respeitando o estoque disponível, exibindo o total calculado. O carrinho é persistido no banco de dados e vinculado ao cliente autenticado.
- **Ator(es):** Cliente autenticado
- **Pré-condições:** Cliente logado; catálogo com produtos disponíveis.
- **Fluxo principal:**
  1. Cliente seleciona um produto e informa a quantidade desejada.
  2. Sistema valida se há estoque suficiente, somando a quantidade já existente no carrinho (RN-02).
  3. Sistema adiciona o item ao carrinho (ou soma à quantidade, se já existir).
  4. Sistema recalcula e exibe o total do carrinho.
  5. Na tela do carrinho, o cliente pode aumentar, diminuir ou remover itens, ou esvaziar o carrinho; o total é recalculado a cada alteração.
- **Fluxos alternativos / exceções:**
  - Quantidade solicitada (somada à já existente no carrinho) maior que o estoque disponível → sistema exibe mensagem de erro (HTTP 409) e não adiciona/atualiza o item.
  - Produto inativo ou inexistente → sistema rejeita (HTTP 404).
  - Quantidade que não seja um número inteiro maior ou igual a 1 → sistema rejeita (HTTP 400, RN-09).
  - Item que ficou sem estoque suficiente depois de adicionado (ex.: o administrador reduziu o estoque) → item é sinalizado como indisponível e a finalização é bloqueada até o ajuste.
- **Pós-condições:** Carrinho atualizado com os itens e total correntes.
- **Critérios de aceite:**
  - [ ] Total do carrinho reflete corretamente soma de (preço unitário × quantidade) de todos os itens.
  - [ ] Não é possível adicionar quantidade maior que o estoque disponível.
  - [ ] Item sem estoque suficiente é sinalizado no carrinho e impede a finalização.
- **Requisitos relacionados:** RF-15, RN-02, RN-05, RN-09

#### RF-08 — Finalização de pedido (checkout com pagamento simulado)
- **Descrição:** O sistema deve permitir que o cliente finalize o pedido a partir do carrinho, simulando uma etapa de pagamento (sem integração real).
- **Ator(es):** Cliente autenticado
- **Pré-condições:** Carrinho com ao menos um item.
- **Fluxo principal:**
  1. Cliente confirma o carrinho e avança para o checkout.
  2. Sistema exibe resumo do pedido, total (calculado no servidor), endereço de entrega (o do cadastro) e o campo de cartão fictício.
  3. Cliente confirma o "pagamento" (simulado — aprovação automática, exceto cartão terminado em 0000, que simula recusa; RN-11).
  4. Em uma única transação, o sistema revalida o estoque (com bloqueio das linhas dos produtos), calcula o total no servidor (RN-05), cria o pedido com status inicial "Pendente", grava os itens com o preço unitário da compra (RN-06) e decrementa o estoque correspondente (RN-03).
  5. Sistema esvazia o carrinho e exibe a confirmação do pedido ao cliente.
- **Fluxos alternativos / exceções:**
  - Algum item do carrinho ficou sem estoque suficiente (ou foi inativado) entre a montagem do carrinho e o checkout → sistema informa o(s) item(ns) afetado(s) (HTTP 409); nenhum pedido é criado e o carrinho é mantido.
  - Pagamento recusado (cartão terminado em 0000) → sistema informa a recusa (HTTP 402); nenhum pedido é criado e carrinho e estoque permanecem inalterados.
  - Carrinho vazio → sistema rejeita a finalização (HTTP 400).
  - Qualquer valor de total enviado na requisição é ignorado (RN-05).
- **Pós-condições:** Pedido criado no banco, com status "Pendente"; estoque atualizado; carrinho vazio.
- **Critérios de aceite:**
  - [ ] Pedido é criado corretamente com os itens, quantidades e total do carrinho.
  - [ ] Estoque dos produtos é decrementado após a finalização.
  - [ ] Falta de estoque de última hora é tratada sem gerar pedido inconsistente.
  - [ ] Pagamento recusado não altera carrinho nem estoque.
  - [ ] Clique duplo no botão de confirmação gera um único pedido.
- **Requisitos relacionados:** RF-05 a RF-07, RF-17, RN-02, RN-03, RN-05, RN-06, RN-11

#### RF-09 — Consulta de histórico e status de pedidos
- **Descrição:** O sistema deve permitir que o cliente visualize a lista de seus pedidos anteriores, com data, itens (com o preço unitário da época da compra), total e status atual.
- **Ator(es):** Cliente autenticado
- **Pré-condições:** Cliente possui ao menos um pedido registrado (ou lista vazia na primeira consulta).
- **Fluxo principal:**
  1. Cliente acessa "Meus pedidos".
  2. Sistema busca e exibe todos os pedidos vinculados ao cliente autenticado.
- **Fluxos alternativos / exceções:**
  - Cliente sem pedidos → sistema exibe mensagem informando que não há pedidos.
- **Pós-condições:** Lista de pedidos exibida ao cliente.
- **Critérios de aceite:**
  - [ ] Cliente só visualiza seus próprios pedidos (nunca de outros clientes).
  - [ ] Status exibido reflete o valor atual no banco de dados.
  - [ ] Cliente que tenta acessar o pedido de outro cliente recebe acesso negado (HTTP 403).
- **Requisitos relacionados:** RF-18, RNF-04

#### RF-10 — Cancelamento de pedido pelo cliente
- **Descrição:** O sistema deve permitir que o cliente cancele um pedido próprio, desde que ainda esteja no status "Pendente".
- **Ator(es):** Cliente autenticado
- **Pré-condições:** Pedido pertence ao cliente e está com status "Pendente".
- **Fluxo principal:**
  1. Cliente seleciona um pedido pendente em "Meus pedidos".
  2. Cliente confirma o cancelamento.
  3. Sistema, em uma única transação, atualiza o status do pedido para "Cancelado" e devolve os itens ao estoque (RN-08).
- **Fluxos alternativos / exceções:**
  - Pedido já não está mais "Pendente" (ex.: já Confirmado/Entregue) → sistema impede o cancelamento e informa o motivo.
- **Pós-condições:** Pedido marcado como "Cancelado"; estoque estornado.
- **Critérios de aceite:**
  - [ ] Cancelamento só é permitido para pedidos "Pendentes".
  - [ ] Estoque dos itens do pedido cancelado é devolvido corretamente.
- **Requisitos relacionados:** RF-18, RN-04, RN-07

#### RF-11 — Login/autenticação do administrador
- **Descrição:** O sistema deve autenticar o administrador com e-mail e senha, retornando um token com o perfil "administrador".
- **Ator(es):** Administrador
- **Pré-condições:** Conta de administrador previamente existente no banco (criada via seed/script, fora do escopo de autoatendimento).
- **Fluxo principal:** Análogo ao RF-02, distinguindo-se pelo perfil retornado no token; após o login, o administrador é direcionado ao painel de pedidos.
- **Fluxos alternativos / exceções:** Credenciais inválidas → mensagem de erro genérica.
- **Pós-condições:** Administrador autenticado, com token contendo perfil "administrador".
- **Critérios de aceite:**
  - [ ] Token gerado para administrador contém o perfil correto.
  - [ ] Rotas administrativas exigem esse perfil (RF-19).
- **Requisitos relacionados:** RF-19, RNF-04

#### RF-12 a RF-15 — Gerenciamento de produtos e estoque
- **Descrição:** O sistema deve permitir que o administrador cadastre, edite, inative/reative produtos e controle a quantidade em estoque de cada um.
- **Ator(es):** Administrador autenticado
- **Pré-condições:** Administrador logado.
- **Fluxo principal:**
  1. Administrador acessa o painel de produtos (lista com todos os produtos, ativos e inativos, e busca por nome).
  2. Administrador cadastra um novo produto (nome, descrição, preço, estoque inicial e URL de imagem opcional) ou seleciona um produto existente para editar, ajustar o estoque (informando a quantidade total), inativar ou reativar.
  3. Sistema valida os dados (RN-09) e persiste as alterações.
- **Fluxos alternativos / exceções:**
  - Dados inválidos (nome vazio, preço menor ou igual a zero, estoque negativo ou não inteiro) → sistema rejeita com mensagem de erro (HTTP 400).
  - Inativação de produto → o produto nunca é removido fisicamente (RN-10): deixa de aparecer no catálogo e não pode ser adicionado ao carrinho, mas os pedidos anteriores continuam exibindo o produto; pode ser reativado.
- **Pós-condições:** Catálogo de produtos atualizado.
- **Critérios de aceite:**
  - [ ] Produto cadastrado aparece corretamente no catálogo do cliente.
  - [ ] Estoque atualizado pelo administrador reflete corretamente nas validações do carrinho.
  - [ ] Produto inativado some do catálogo, mas permanece no histórico de pedidos e na lista do administrador.
- **Requisitos relacionados:** RF-03, RF-05, RN-02, RN-09, RN-10

#### RF-16 a RF-18 — Processamento de pedidos e atualização de status
- **Descrição:** O sistema deve permitir que o administrador visualize todos os pedidos recebidos (com dados do cliente, endereço de entrega e filtro por status) e avance o status de cada um no fluxo Pendente → Confirmado → Entregue. O cancelamento não é feito pelo administrador, apenas pelo cliente (RF-10).
- **Ator(es):** Administrador autenticado
- **Pré-condições:** Existem pedidos registrados no sistema.
- **Fluxo principal:**
  1. Administrador acessa a lista de pedidos (e, opcionalmente, filtra por status).
  2. Administrador seleciona um pedido e aciona a próxima etapa do fluxo ("Confirmar pedido" ou "Marcar como entregue").
  3. Sistema, em transação com bloqueio do pedido, valida se a transição de status é permitida (RN-07) e persiste a alteração.
- **Fluxos alternativos / exceções:**
  - Tentativa de transição de status inválida (ex.: de "Entregue" para "Pendente", de "Pendente" direto para "Entregue" ou qualquer tentativa de "Cancelado") → sistema rejeita com mensagem de erro (HTTP 409).
  - Status inexistente → sistema rejeita (HTTP 400).
  - Pedido alterado por outro ator no meio tempo (ex.: o cliente cancelou) → sistema rejeita (HTTP 409) e a lista é recarregada com o status real.
- **Pós-condições:** Status do pedido atualizado; cliente passa a visualizar o novo status em RF-09.
- **Critérios de aceite:**
  - [ ] Apenas transições de status válidas (RN-07) são aceitas.
  - [ ] Total do pedido (RF-17) é sempre o valor calculado no momento da finalização, não recalculado a cada consulta.
  - [ ] Administrador não consegue cancelar pedidos.
- **Requisitos relacionados:** RF-09, RF-10, RN-04, RN-06, RN-07

#### RF-19 — Restrição de acesso por perfil
- **Descrição:** O sistema deve garantir que rotas administrativas (produtos, processamento de pedidos) só sejam acessíveis a usuários autenticados com perfil "Administrador", e rotas de cliente (carrinho e pedidos) só a usuários autenticados com perfil "Cliente". No front-end, as telas protegidas redirecionam o usuário sem permissão; a autorização definitiva é sempre feita no servidor.
- **Ator(es):** Sistema (validação automática em cada requisição)
- **Pré-condições:** Requisição chega ao servidor com ou sem token de autenticação.
- **Fluxo principal:**
  1. Sistema intercepta a requisição (middleware de autenticação/autorização).
  2. Sistema valida o token e extrai o perfil do usuário.
  3. Sistema verifica se o perfil tem permissão para a rota solicitada.
  4. Em caso positivo, a requisição prossegue; caso contrário, é rejeitada.
- **Fluxos alternativos / exceções:**
  - Token ausente, inválido ou expirado → sistema retorna erro de não autorizado (HTTP 401).
  - Perfil sem permissão para a rota → sistema retorna erro de acesso proibido (HTTP 403).
- **Pós-condições:** Acesso concedido ou negado conforme o perfil.
- **Critérios de aceite:**
  - [ ] Cliente não consegue acessar rotas administrativas, mesmo autenticado.
  - [ ] Requisições sem token válido são sempre rejeitadas em rotas protegidas.
  - [ ] Administrador não consegue usar carrinho e checkout (HTTP 403).
- **Requisitos relacionados:** RF-02, RF-11, RNF-04

#### RF-20 — Encerramento de sessão (logout)
- **Descrição:** O sistema deve permitir que o usuário autenticado encerre a sessão.
- **Ator(es):** Cliente e Administrador autenticados
- **Pré-condições:** Usuário logado.
- **Fluxo principal:**
  1. Usuário aciona "Sair" no menu.
  2. Sistema remove o token e os dados do usuário armazenados no navegador e redireciona para a tela de login.
- **Fluxos alternativos / exceções:**
  - Token expirado (validade de 2 horas) → ao receber HTTP 401 em uma requisição autenticada, o sistema encerra a sessão automaticamente.
- **Pós-condições:** Usuário deslogado; rotas protegidas deixam de ser acessíveis.
- **Critérios de aceite:**
  - [ ] Após "Sair", o menu volta ao modo visitante e as rotas protegidas redirecionam para o login.
- **Requisitos relacionados:** RF-02, RF-11, RF-19

---

## 4. Requisitos Não Funcionais

> Requisitos não funcionais descrevem **como** o sistema deve se comportar. As categorias seguem o modelo de qualidade da **ISO/IEC 25010**, complementado por requisitos de **conformidade legal (LGPD)**.

### Convenção de ID
`RNF-XX` (Requisito Não Funcional número XX)

### 4.1 Categorias segundo ISO/IEC 25010

A ISO/IEC 25010 define 8 características de qualidade de produto de software. Use-as para classificar cada RNF:

| Característica ISO 25010 | Subcaracterísticas | Descrição |
|---|---|---|
| **Adequação Funcional** | Completude, Corretude, Pertinência funcional | O quanto o sistema atende às funções especificadas e às necessidades reais. |
| **Eficiência de Desempenho** | Comportamento temporal, Utilização de recursos, Capacidade | Desempenho relativo à quantidade de recursos usados (tempo de resposta, throughput, uso de CPU/memória). |
| **Compatibilidade** | Coexistência, Interoperabilidade | Capacidade de coexistir com outros sistemas e trocar informações com eles. |
| **Usabilidade** | Reconhecibilidade, Aprendizagem, Operabilidade, Proteção contra erros, Estética, Acessibilidade | Facilidade de uso e aprendizado pelo usuário. |
| **Confiabilidade** | Maturidade, Disponibilidade, Tolerância a falhas, Recuperabilidade | Capacidade de manter um nível de desempenho sob condições especificadas. |
| **Segurança** | Confidencialidade, Integridade, Não repúdio, Responsabilização (accountability), Autenticidade | Proteção de informações e dados contra acesso não autorizado. |
| **Manutenibilidade** | Modularidade, Reusabilidade, Analisabilidade, Modificabilidade, Testabilidade | Facilidade de modificar e evoluir o software. |
| **Portabilidade** | Adaptabilidade, Instalabilidade, Substituibilidade | Facilidade de transferir o software entre ambientes. |

### 4.2 Lista de Requisitos Não Funcionais

| ID | Característica ISO 25010 | Subcaracterística | Descrição | Critério de aceite / Métrica | Prioridade |
|---|---|---|---|---|---|
| RNF-01 | Eficiência de Desempenho | Comportamento temporal | As requisições à API (listar produtos, carrinho, checkout) devem responder rapidamente em ambiente de desenvolvimento. | Resposta perceptivelmente rápida (< 2s) em ambiente local | Média |
| RNF-02 | Confiabilidade | Tolerância a falhas | O sistema não deve permitir a criação de um pedido em estado inconsistente (ex.: item sem estoque, total divergente), inclusive em acessos simultâneos: checkout, cancelamento e mudança de status devem ser executados em transações com bloqueio de linhas. | Nenhuma inconsistência entre pedido criado e estoque/total nos testes da seção 7 (incluindo CT-22, CT-23 e CT-29) | Alta |
| RNF-03 | Usabilidade | Operabilidade | As telas de catálogo, carrinho e checkout devem ser claras o suficiente para uso sem necessidade de manual. | Grupo consegue operar o fluxo completo sem consulta externa | Média |
| RNF-04 | Segurança | Confidencialidade / Autenticidade | Senhas de cliente e administrador devem ser armazenadas com hash (nunca em texto puro); acesso a rotas deve ser controlado por token (JWT com validade de 2 horas) e perfil. | Uso de biblioteca de hash (bcryptjs) + middleware de autenticação/autorização em todas as rotas protegidas | Alta |
| RNF-05 | Manutenibilidade | Modularidade | O back-end deve ser organizado em camadas (rotas, controllers, serviços, acesso a dados), mesmo sendo uma aplicação única (sem microsserviços). | Estrutura de pastas separando essas responsabilidades (seção 6.11) | Média |
| RNF-06 | Compatibilidade | Interoperabilidade | A API deve expor endpoints REST em formato JSON, consumíveis pelo front-end React e testáveis por ferramentas externas (ex.: Postman/Insomnia/Thunder Client). | Endpoints documentados (seção 6.13) e testáveis via ferramenta HTTP externa | Média |
| RNF-07 | Portabilidade | Adaptabilidade | O sistema deve poder ser executado em diferentes máquinas de desenvolvimento a partir de variáveis de ambiente (ex.: host, porta e credenciais do banco, segredo do JWT, URL da API). | Uso de arquivos `.env` (com modelos `.env.example`) para configuração sensível/variável, no back-end e no front-end | Média |
| RNF-08 | Adequação Funcional | Corretude | O total do pedido deve sempre corresponder à soma correta dos itens, calculado no servidor — nunca confiando em valor vindo do cliente. | Testes de checkout (seção 7) validam total correto mesmo com manipulação do front-end | Alta |
| RNF-09 | Usabilidade | Operabilidade | As telas do cliente e do administrador devem ser responsivas, funcionando em telas de computador e de celular, sem rolagem horizontal da página. | Telas principais verificadas com a janela estreita (CT-34) | Média |

### 4.3 Conformidade com a LGPD (Lei nº 13.709/2018)

Conforme informado pelo grupo, o sistema utilizará apenas **dados fictícios/genéricos** de usuários (clientes e administrador), sem dados pessoais reais. Por esse motivo, os requisitos RNF-L01 a RNF-L10 do template original **não são obrigatórios** nesta entrega acadêmica.

Ainda assim, como o sistema **estrutural e conceitualmente** trata dados que seriam pessoais em um cenário real (nome, e-mail, senha, endereço de entrega e pedidos), recomenda-se manter, por boa prática, os seguintes pontos mínimos, já cobertos pelos requisitos funcionais e não funcionais acima:
- Senhas armazenadas com hash, nunca em texto puro (RNF-04).
- Controle de acesso por perfil, evitando que um cliente veja dados de outro (RF-09, RF-19).

Caso o projeto evolua para uso com dados reais de usuários (fora do contexto acadêmico), esta seção deve ser revisitada e os requisitos RNF-L01 a RNF-L10 (finalidade, consentimento, minimização, direitos do titular, segurança e sigilo, retenção, registro de operações, notificação de incidentes, privacy by design, transferência internacional) devem ser reincorporados e detalhados.

### 4.4 Mapeamento RNF × ISO 25010 × LGPD

| ID | Categoria | Referência normativa | Requisito(s) funcional(is) relacionado(s) |
|---|---|---|---|
| RNF-01 | Eficiência de Desempenho (ISO 25010) | ISO/IEC 25010 | RF-03, RF-05 a RF-08 |
| RNF-02 | Confiabilidade (ISO 25010) | ISO/IEC 25010 | RF-08, RF-10, RF-18 |
| RNF-03 | Usabilidade (ISO 25010) | ISO/IEC 25010 | RF-03, RF-05 a RF-08 |
| RNF-04 | Segurança (ISO 25010) | LGPD Art. 46 (boa prática; ver seção 4.3) | RF-01, RF-02, RF-11, RF-19, RF-20 |
| RNF-05 | Manutenibilidade (ISO 25010) | ISO/IEC 25010 | Todos |
| RNF-06 | Compatibilidade (ISO 25010) | ISO/IEC 25010 | Todos os que usam a API |
| RNF-07 | Portabilidade (ISO 25010) | ISO/IEC 25010 | Todos |
| RNF-08 | Adequação Funcional (ISO 25010) | ISO/IEC 25010 | RF-07, RF-08, RF-17 |
| RNF-09 | Usabilidade (ISO 25010) | ISO/IEC 25010 | RF-01 a RF-18 (telas) |

---

## 5. Regras de Negócio

> Regras de negócio são políticas, restrições ou lógicas que independem de uma funcionalidade específica.

### Convenção de ID
`RN-XX` (Regra de Negócio número XX)

### 5.1 Lista de Regras de Negócio

| ID | Descrição | Origem | Requisitos relacionados |
|---|---|---|---|
| RN-01 | A senha do usuário (cliente ou administrador) deve ter no mínimo 8 caracteres. | Identificado como necessário | RF-01, RF-11 |
| RN-02 | Não é permitido adicionar ao carrinho, ou finalizar um pedido com, quantidade maior do que o estoque disponível do produto. A validação considera a quantidade já existente no carrinho e é repetida no checkout. | Grupo | RF-05, RF-08, RF-15 |
| RN-03 | Ao finalizar um pedido (checkout), o estoque dos produtos envolvidos deve ser decrementado na mesma quantidade solicitada. | Identificado como necessário | RF-08, RF-15 |
| RN-04 | Um pedido só pode ser cancelado pelo cliente enquanto estiver com status "Pendente". | Grupo | RF-10, RF-18 |
| RN-05 | O total do pedido deve ser sempre recalculado no servidor a partir do preço atual dos produtos no catálogo, nunca aceito diretamente do cliente. | Identificado como necessário (segurança/consistência) | RF-07, RF-08, RF-17 |
| RN-06 | O total de um pedido já finalizado é fixado no momento da criação e não deve ser recalculado a partir de mudanças futuras de preço do produto. Para isso, o preço unitário de cada item é gravado no pedido no momento da compra. | Identificado como necessário (consistência histórica) | RF-17, RF-18 |
| RN-07 | O status do pedido deve seguir obrigatoriamente o fluxo: Pendente → Confirmado → Entregue. As transições para Confirmado e Entregue são feitas apenas pelo administrador; a transição para Cancelado é feita apenas pelo cliente e somente a partir de "Pendente". "Entregue" e "Cancelado" são estados finais. Qualquer outra transição não é permitida (ver seção 5.2). | Grupo | RF-10, RF-18 |
| RN-08 | Ao cancelar um pedido (pelo cliente, enquanto "Pendente"), os itens do pedido devem ter seu estoque devolvido. | Identificado como necessário (consistência de estoque) | RF-10, RF-18 |
| RN-09 | Validação de dados: nome, e-mail, senha, CEP e número são obrigatórios no cadastro; o e-mail deve ter formato válido e ser único (sem diferenciar maiúsculas de minúsculas); o produto deve ter nome, preço maior que zero (duas casas decimais) e estoque inteiro maior ou igual a zero; a quantidade no carrinho deve ser inteira e maior ou igual a 1. | Identificado como necessário | RF-01, RF-05, RF-06, RF-12, RF-13 |
| RN-10 | Produtos não são excluídos fisicamente: a remoção é feita por inativação. Produto inativo não aparece no catálogo, não pode ser adicionado ao carrinho nem finalizado em pedido, mas permanece no histórico de pedidos e na lista do administrador, podendo ser reativado. | Identificado como necessário (preservação do histórico) | RF-03, RF-14 |
| RN-11 | Pagamento simulado: o pagamento é aprovado automaticamente, exceto quando o cartão fictício informado termina em "0000", caso em que é recusado e nenhum pedido é criado. | Identificado como necessário (permitir testar o fluxo de recusa) | RF-08 |

### 5.2 Transições de status do pedido (RN-07)

| Status atual | Próximo status permitido | Quem executa | Efeito |
|---|---|---|---|
| Pendente | Confirmado | Administrador | — |
| Pendente | Cancelado | Cliente (dono do pedido) | Estoque devolvido (RN-08) |
| Confirmado | Entregue | Administrador | — |
| Entregue | — (estado final) | — | — |
| Cancelado | — (estado final) | — | — |

---

## 6. Projeto e Arquitetura do Software

### 6.1 Diagrama de casos de uso

**Versão Mermaid**

```mermaid
flowchart LR
  U["Usuário"]
  C["Cliente"]
  A["Administrador"]
  C -- "é um" --> U
  A -- "é um" --> U

  subgraph SISTEMA["Sistema de Pedidos"]
    direction LR
    LOGIN(["Autenticar-se<br/>RF-02, RF-11"])

    CAD(["Cadastrar-se<br/>RF-01"])
    CAT(["Visualizar catálogo<br/>RF-03"])
    DET(["Visualizar detalhes do produto<br/>RF-04"])
    ADD(["Adicionar produto ao carrinho<br/>RF-05"])
    ALT(["Alterar / remover item do carrinho<br/>RF-06"])
    CAR(["Visualizar carrinho e total<br/>RF-07"])
    FIN(["Finalizar pedido<br/>RF-08"])
    HIS(["Consultar histórico e status<br/>RF-09"])
    CANC(["Cancelar pedido<br/>RF-10"])

    EST(["Validar estoque<br/>RN-02"])
    TOT(["Calcular total no servidor<br/>RF-17"])
    PAG(["Efetuar pagamento simulado"])
    DEV(["Devolver estoque<br/>RN-08"])

    PCAD(["Cadastrar produto<br/>RF-12"])
    PED(["Editar produto<br/>RF-13"])
    PREM(["Remover produto<br/>RF-14"])
    PINA(["Inativar produto"])
    PEST(["Controlar estoque<br/>RF-15"])
    PLIS(["Listar pedidos recebidos<br/>RF-16"])
    PSTA(["Atualizar status do pedido<br/>RF-18"])
    TRANS(["Validar transição de status<br/>RN-07"])
  end

  U --- LOGIN
  C --- CAD & CAT & DET & ADD & ALT & CAR & FIN & HIS & CANC
  A --- PCAD & PED & PREM & PEST & PLIS & PSTA

  ADD -. "«include»" .-> EST
  ALT -. "«include»" .-> EST
  FIN -. "«include»" .-> EST
  FIN -. "«include»" .-> TOT
  FIN -. "«include»" .-> PAG
  CANC -. "«include»" .-> DEV
  PSTA -. "«include»" .-> TRANS
  PINA -. "«extend» [produto vinculado a pedidos]" .-> PREM
```

**Versão PlantUML**

```plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam shadowing false
skinparam usecase {
  BackgroundColor #FFFFFF
  BorderColor #333333
}

actor "Usuário" as U
actor "Cliente" as C
actor "Administrador" as A
U <|-- C
U <|-- A

rectangle "Sistema de Pedidos" {
  usecase "Autenticar-se\n(RF-02, RF-11)" as UC_LOGIN

  usecase "Cadastrar-se\n(RF-01)" as UC_CAD
  usecase "Visualizar catálogo\n(RF-03)" as UC_CAT
  usecase "Visualizar detalhes\ndo produto (RF-04)" as UC_DET
  usecase "Adicionar produto\nao carrinho (RF-05)" as UC_ADD
  usecase "Alterar / remover item\ndo carrinho (RF-06)" as UC_ALT
  usecase "Visualizar carrinho\ne total (RF-07)" as UC_CAR
  usecase "Finalizar pedido\n(RF-08)" as UC_FIN
  usecase "Consultar histórico\ne status (RF-09)" as UC_HIS
  usecase "Cancelar pedido\n(RF-10)" as UC_CANC

  usecase "Validar estoque\n(RN-02)" as UC_EST
  usecase "Calcular total\nno servidor (RF-17)" as UC_TOT
  usecase "Efetuar pagamento\nsimulado" as UC_PAG
  usecase "Devolver estoque\n(RN-08)" as UC_DEV

  usecase "Cadastrar produto\n(RF-12)" as UC_PCAD
  usecase "Editar produto\n(RF-13)" as UC_PED
  usecase "Remover produto\n(RF-14)" as UC_PREM
  usecase "Inativar produto" as UC_PINA
  usecase "Controlar estoque\n(RF-15)" as UC_PEST
  usecase "Listar pedidos\nrecebidos (RF-16)" as UC_PLIS
  usecase "Atualizar status\ndo pedido (RF-18)" as UC_PSTA
  usecase "Validar transição\nde status (RN-07)" as UC_TRANS
}

U --> UC_LOGIN

C --> UC_CAD
C --> UC_CAT
C --> UC_DET
C --> UC_ADD
C --> UC_ALT
C --> UC_CAR
C --> UC_FIN
C --> UC_HIS
C --> UC_CANC

A --> UC_PCAD
A --> UC_PED
A --> UC_PREM
A --> UC_PEST
A --> UC_PLIS
A --> UC_PSTA

UC_ADD ..> UC_EST : <<include>>
UC_ALT ..> UC_EST : <<include>>
UC_FIN ..> UC_EST : <<include>>
UC_FIN ..> UC_TOT : <<include>>
UC_FIN ..> UC_PAG : <<include>>
UC_CANC ..> UC_DEV : <<include>>
UC_PSTA ..> UC_TRANS : <<include>>
UC_PINA ..> UC_PREM : <<extend>>\n[produto vinculado\na pedidos]
@enduml
````

**Descrição dos atores**

| Ator | Descrição | Casos de uso associados |
|---|---|---|
| Cliente | Ator do sistema: navega, compra e acompanha pedidos | UC-01 a UC-10: Autenticar-se, Cadastrar-se, Visualizar catálogo, Visualizar detalhes do produto, Adicionar produto ao carrinho, Alterar / remover item do carrinho, Visualizar carrinho e total, Finalizar pedido, Consultar histórico e status, Cancelar pedido |
| Administrador | Ator do sistema: gerencia produtos e pedidos | UC-01, UC-11 a UC-16: Autenticar-se, Cadastrar produto, Editar produto, Remover produto, Controlar estoque, Listar pedidos recebidos, Atualizar status do pedido |

**Lista de casos de uso**

| ID | Caso de uso | Ator(es) | Requisito(s) funcional(is) relacionado(s) |
|---|---|---|---|
| UC-01 | Autenticar-se | Cliente, Administrador | RF-02, RF-11 |
| UC-02 | Cadastrar-se | Cliente | RF-01 |
| UC-03 | Visualizar catálogo | Cliente | RF-03 |
| UC-04 | Visualizar detalhes do produto | Cliente | RF-04 |
| UC-05 | Adicionar produto ao carrinho | Cliente | RF-05 |
| UC-06 | Alterar / remover item do carrinho | Cliente | RF-06 |
| UC-07 | Visualizar carrinho e total | Cliente | RF-07 |
| UC-08 | Finalizar pedido | Cliente | RF-08 |
| UC-09 | Consultar histórico e status | Cliente | RF-09 |
| UC-10 | Cancelar pedido | Cliente | RF-10 |
| UC-11 | Cadastrar produto | Administrador | RF-12 |
| UC-12 | Editar produto | Administrador | RF-13 |
| UC-13 | Remover produto | Administrador | RF-14 |
| UC-14 | Controlar estoque | Administrador | RF-15 |
| UC-15 | Listar pedidos recebidos | Administrador | RF-16 |
| UC-16 | Atualizar status do pedido | Administrador | RF-18 |

### 6.2 Visão arquitetural

Arquitetura **cliente-servidor**, com front-end e back-end desacoplados:
- **Cliente:** Single Page Application em **React** (Vite, React Router e Tailwind CSS), executada no navegador, consumindo a API do servidor. As telas de cliente e de administrador são protegidas por perfil também no front-end (a autorização definitiva é feita no servidor).
- **Servidor:** aplicação **Node.js** com **Express**, expondo uma **API REST** organizada internamente em camadas (rotas → middlewares → controllers → serviços → acesso a dados), sem uso de microsserviços — o back-end é uma aplicação única.
- **Persistência:** banco de dados **relacional MySQL**, acessado com o driver `mysql2` (SQL direto, sem ORM).

### 6.3 Diagrama de arquitetura (visão geral)

```mermaid
flowchart TB
  subgraph CLI["CLIENTE — React (navegador)"]
    direction TB
    P["pages"] --> C["components"] --> CS["services<br/>(chamadas à API)"]
  end

  subgraph SRV["SERVIDOR — Node.js (API REST)"]
    direction TB
    R["Camada de Rotas<br/>routes"]
    M["Middlewares<br/>autenticação JWT + perfil"]
    CT["Camada de Controllers<br/>controllers"]
    SV["Camada de Serviços / Regras de Negócio<br/>services — RN-02 a RN-08<br/>Autenticação • Pagamento simulado"]
    RP["Camada de Acesso a Dados<br/>models / repositories"]
    R --> M --> CT --> SV --> RP
  end

  DB[("Banco de Dados Relacional<br/>PostgreSQL / MySQL")]

  CS -- "HTTP / JSON (REST)" --> R
  RP -- "SQL" --> DB
```

Em resumo, o caminho de uma requisição é:

`Cliente (React) → HTTP/JSON → Rotas → Middlewares (JWT e perfil) → Controllers → Serviços (regras de negócio) → Models (SQL) → MySQL`

### 6.4 Componentes / Módulos

| Componente | Responsabilidade | Tecnologia |
|---|---|---|
| Front-end (Cliente) | Interface do cliente e do administrador; consumo da API REST; rotas protegidas por perfil | React, Vite, React Router, Tailwind CSS |
| API / Back-end | Regras de negócio, autenticação/autorização, orquestração das operações | Node.js, Express |
| Banco de Dados | Persistência de usuários, produtos, carrinhos, pedidos e itens de pedido | MySQL |
| Módulo de Autenticação | Cadastro, login, geração e validação de token (JWT), controle de perfil (cliente/admin) | Node.js (jsonwebtoken + bcryptjs) |
| Módulo de Pagamento Simulado | Simula aprovação ou recusa de pagamento no checkout, sem gateway real (`server/src/utils/payment.js`) | Node.js (lógica interna) |

### 6.5 Stack tecnológica

| Camada | Tecnologia / Ferramenta | Versão |
|---|---|---|
| Front-end | React | Conforme `client/package.json` |
| Build / servidor de desenvolvimento do front-end | Vite | Conforme `client/package.json` |
| Estilização | Tailwind CSS (plugin `@tailwindcss/vite`) | 4.x |
| Roteamento do front-end | React Router (`react-router-dom`) | Conforme `client/package.json` |
| Back-end | Node.js | 20 ou superior (desenvolvido com a versão 24) |
| Framework do back-end | Express | Conforme `server/package.json` |
| Banco de Dados | MySQL (ou MariaDB compatível, como o do XAMPP) | 8.x |
| Acesso a dados | `mysql2` (SQL direto, com transações) | Conforme `server/package.json` |
| Autenticação | JWT (`jsonwebtoken`) + hash de senha (`bcryptjs`) | Conforme `server/package.json` |
| Teste manual da API | Thunder Client (VS Code) ou Postman | — |
| CI/CD | Não aplicável (projeto acadêmico, execução local) | — |

### 6.6 Modelo de dados

Modelo relacional implementado em `server/database/schema.sql` (MySQL, mecanismo InnoDB). Nomes de tabelas e colunas estão em inglês; a primeira coluna indica a classe correspondente do diagrama de classes (seção 6.7). O diagrama entidade-relacionamento (DER) está ao final desta seção.

| Tabela (classe) | Colunas principais | Chaves e restrições |
|---|---|---|
| `users` (Usuario) | id, name, email, password_hash, role (`CUSTOMER` ou `ADMIN`), zip_code, address_number, address_complement, created_at | PK `id`; `email` único |
| `products` (Produto) | id, name, description, price, stock, image_url, active, created_at | PK `id`; `price` > 0; `stock` ≥ 0; `active` 1/0 (inativação) |
| `carts` (Carrinho) | id, user_id | PK `id`; FK `user_id` → `users`; um carrinho por usuário (`user_id` único) |
| `cart_items` (ItemCarrinho) | id, cart_id, product_id, quantity | PK `id`; FK `cart_id` → `carts` (exclusão em cascata); FK `product_id` → `products`; (`cart_id`, `product_id`) único; `quantity` ≥ 1 |
| `orders` (Pedido) | id, user_id, status (`PENDING`, `CONFIRMED`, `DELIVERED`, `CANCELLED`), total, created_at | PK `id`; FK `user_id` → `users` |
| `order_items` (ItemPedido) | id, order_id, product_id, quantity, unit_price | PK `id`; FK `order_id` → `orders` (exclusão em cascata); FK `product_id` → `products`; `quantity` ≥ 1 |

Observações:
- `order_items.unit_price` guarda o preço do produto no momento da compra e `orders.total` guarda o total fixado na criação do pedido (RN-06).
- Correspondência dos valores: `PENDING` = Pendente, `CONFIRMED` = Confirmado, `DELIVERED` = Entregue, `CANCELLED` = Cancelado; `CUSTOMER` = Cliente, `ADMIN` = Administrador.
- O endereço de entrega fica na tabela `users` (CEP, número e complemento).
- A conta de administrador e os produtos de exemplo são criados por `server/database/seed.js`.

**Diagrama entidade-relacionamento (DER)**

```mermaid
erDiagram
    users ||--o| carts : possui
    users ||--o{ orders : realiza
    carts ||--o{ cart_items : contem
    orders ||--|{ order_items : contem
    products ||--o{ cart_items : referenciado
    products ||--o{ order_items : referenciado
    users {
        int id PK
        string name
        string email UK
        string password_hash
        string role
        string zip_code
        string address_number
        string address_complement
        datetime created_at
    }
    products {
        int id PK
        string name
        string description
        decimal price
        int stock
        string image_url
        boolean active
        datetime created_at
    }
    carts {
        int id PK
        int user_id FK, UK
    }
    cart_items {
        int id PK
        int cart_id FK
        int product_id FK
        int quantity
    }
    orders {
        int id PK
        int user_id FK
        string status
        decimal total
        datetime created_at
    }
    order_items {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
    }
```

### 6.7 Diagrama de classes

```mermaid
classDiagram
  direction LR

  class Usuario {
    -int id
    -string nome
    -string email
    -string senhaHash
    -Perfil perfil
    +validarSenha(string senha) bool
  }
  class Produto {
    -int id
    -string nome
    -string descricao
    -decimal preco
    -int estoque
    -bool ativo
    +temEstoque(int qtd) bool
    +decrementarEstoque(int qtd) void
    +devolverEstoque(int qtd) void
    +inativar() void
  }
  class Carrinho {
    +adicionarItem(Produto p, int qtd) void
    +alterarQuantidade(Produto p, int qtd) void
    +removerItem(Produto p) void
    +calcularTotal() decimal
  }
  class ItemCarrinho {
    -int quantidade
    +subtotal() decimal
  }
  class Pedido {
    -int id
    -date dataCriacao
    -StatusPedido status
    -decimal total
    +calcularTotal() decimal
    +cancelar() void
    +atualizarStatus(StatusPedido novo) void
  }
  class ItemPedido {
    -int quantidade
    -decimal precoUnitario
    +subtotal() decimal
  }
  class Perfil {
    <<enumeration>>
    CLIENTE
    ADMINISTRADOR
  }
  class StatusPedido {
    <<enumeration>>
    PENDENTE
    CONFIRMADO
    ENTREGUE
    CANCELADO
  }

  Usuario "1" --> "0..*" Pedido : realiza
  Usuario "1" --> "0..1" Carrinho : possui
  Carrinho "1" *-- "0..*" ItemCarrinho : contém
  Pedido "1" *-- "1..*" ItemPedido : contém
  ItemCarrinho "0..*" --> "1" Produto : refere-se a
  ItemPedido "0..*" --> "1" Produto : refere-se a
  Usuario --> Perfil
  Pedido --> StatusPedido
```

**Descrição das principais classes**

| Classe | Responsabilidade | Requisito(s) relacionado(s) |
|---|---|---|
| Usuario | Dados e perfil do usuário; validação de senha | RF-01, RF-02, RF-11, RN-01 |
| Produto | Dados do produto, controle de estoque e inativação | RF-03, RF-04, RF-12 a RF-15, RN-02, RN-10 |
| Carrinho | Adiciona, altera e remove itens; calcula o total | RF-05 a RF-07, RN-02 |
| ItemCarrinho | Quantidade e subtotal de um produto no carrinho | RF-05 a RF-07 |
| Pedido | Total, status, cancelamento e transições | RF-08 a RF-10, RF-17, RF-18, RN-04, RN-06, RN-07 |
| ItemPedido | Quantidade, preço unitário da compra e subtotal | RF-08, RF-09, RN-06 |
| Perfil | Enumeração dos perfis de acesso | RF-19 |
| StatusPedido | Enumeração dos status do pedido | RF-18, RN-07 |

### 6.8 Diagrama de sequência

```mermaid
sequenceDiagram
  autonumber
  actor U as Cliente
  participant F as Front-end (React)
  participant A as authMiddleware
  participant C as PedidoController
  participant S as PedidoService
  participant PG as PagamentoSimulado
  participant DB as Banco de Dados

  U->>F: confirma carrinho e avança para o checkout
  F->>A: POST /pedidos (itens + token JWT)
  A->>A: valida token e perfil "cliente"
  alt token ausente, inválido ou expirado
    A-->>F: 401 Não autorizado
    F-->>U: exibe erro de autenticação
  else perfil sem permissão
    A-->>F: 403 Acesso proibido
  else acesso permitido
    A->>C: repassa requisição
    C->>S: finalizarPedido(clienteId, itens)
    S->>DB: busca produtos (preço atual e estoque)
    DB-->>S: produtos
    S->>S: calcularTotal(itens) — ignora total enviado pelo cliente (RN-05)
    alt estoque insuficiente em algum item (RN-02)
      S-->>C: erro de estoque (item afetado)
      C-->>F: resposta de erro
      F-->>U: informa item afetado e pede ajuste do carrinho
    else estoque suficiente
      S->>PG: aprovarPagamento(total)
      PG-->>S: pagamento aprovado (simulado)
      S->>DB: cria pedido "Pendente" + itens, fixa total (RN-06) e decrementa estoque (RN-03)
      DB-->>S: pedido criado
      S-->>C: pedido
      C-->>F: 201 Pedido criado
      F->>F: esvazia o carrinho
      F-->>U: exibe confirmação do pedido
    end
  end
```

### 6.9 Padrões de projeto (GoF) utilizados

*(não informado na documentação original)*

### 6.10 Decisões de arquitetura (ADR resumido)

| ID | Decisão | Contexto | Alternativas consideradas | Justificativa |
|---|---|---|---|---|
| ADR-01 | Utilizar arquitetura cliente-servidor com API REST | Requisito definido pelo grupo | GraphQL, WebSocket | REST é mais simples de implementar e testar para o escopo acadêmico definido |
| ADR-02 | Utilizar React no front-end, com Vite, React Router e Tailwind CSS | Escolha do grupo | Vue, Angular | Familiaridade do grupo e ampla documentação; Vite para desenvolvimento rápido, Tailwind para estilização responsiva e React Router para as rotas protegidas por perfil |
| ADR-03 | Utilizar Node.js com Express no back-end | Escolha do grupo | Java (Spring Boot), Python (Django/Flask) | Escolha do grupo; permite uso de JavaScript em toda a stack |
| ADR-04 | Utilizar banco de dados relacional MySQL | Necessidade de integridade referencial entre pedidos, itens e produtos | PostgreSQL, MongoDB (NoSQL) | Dados possuem relacionamento claro (pedido → itens → produtos), favorecendo modelo relacional; MySQL escolhido pelo grupo, com transações e bloqueio de linhas (InnoDB) |
| ADR-05 | Não utilizar testes automatizados | Escolha do grupo, dado o prazo acadêmico | Jest, Supertest | Priorização do desenvolvimento funcional dentro do prazo da disciplina |
| ADR-06 | Recalcular total do pedido sempre no servidor | Risco de manipulação do valor pelo cliente (R-02) | Aceitar total enviado pelo front-end | Garante integridade e corretude do valor cobrado (RN-05, RNF-08) |
| ADR-07 | Acessar o banco com `mysql2` e SQL direto (sem ORM) | Necessidade de controlar transações e bloqueios de forma explícita no checkout | Prisma, Knex | SQL visível e simples de explicar no contexto acadêmico; transações explícitas |
| ADR-08 | Persistir o carrinho no banco de dados (tabelas `carts` e `cart_items`) | O diagrama de classes prevê o Carrinho vinculado ao Usuário e a RN-02 precisa ser validada no servidor | Carrinho apenas no front-end (localStorage) | Estoque validado no servidor e carrinho mantido entre sessões |
| ADR-09 | Executar checkout, cancelamento e mudança de status em transações com bloqueio de linhas (`SELECT ... FOR UPDATE`) | Risco de estoque negativo e de corridas entre cliente e administrador (R-07, R-08) | Validar sem transação; controle apenas na aplicação | Garante consistência dos dados em acessos simultâneos (RNF-02) |
| ADR-10 | JWT com validade de 2 horas, guardado no `localStorage`, sem refresh token | Projeto acadêmico, execução local | Cookie httpOnly; refresh token | Simplicidade de implementação; risco aceito no contexto acadêmico |
| ADR-11 | Remover produtos por inativação (soft delete) | Produtos vinculados a pedidos não podem ser apagados sem perder o histórico | Exclusão física | Preserva o histórico de pedidos (RN-10) |
| ADR-12 | Código, rotas e status em inglês; interface e mensagens ao usuário em português | Definição do grupo para o código; público final é falante de português | Código em português | Segue a convenção de mercado para código, mantendo a interface no idioma do usuário |

### 6.11 Estrutura de pastas do projeto

```
/client (React + Vite)
  .env.example
  vite.config.js
  /src
    main.jsx, App.jsx, index.css
    /pages
      Catalog.jsx, ProductDetail.jsx, Login.jsx, Register.jsx,
      Cart.jsx, Checkout.jsx, Orders.jsx
      /admin
        AdminProducts.jsx, AdminOrders.jsx
    /components
      Navbar.jsx, ProtectedRoute.jsx, FormField.jsx, ProductCard.jsx,
      ProductForm.jsx, StatusBadge.jsx
    /contexts
      AuthContext.jsx
    /services (chamadas à API)
      api.js
    /utils
      format.js
/server (Node.js + Express)
  .env.example
  /database (schema SQL, criação do banco e carga inicial)
    schema.sql, setup.js, seed.js
  /src
    app.js, server.js
    /config (conexão com banco, variáveis de ambiente)
      db.js
    /routes
      authRoutes.js, productRoutes.js, cartRoutes.js,
      orderRoutes.js, adminOrderRoutes.js
    /middlewares (autenticação/autorização e tratamento de erros)
      authMiddleware.js, errorHandler.js
    /controllers
      authController.js, productController.js, cartController.js,
      orderController.js, adminOrderController.js
    /services (regras de negócio)
      authService.js, productService.js, cartService.js,
      orderService.js, adminOrderService.js
    /models (acesso a dados)
      userModel.js, productModel.js, cartModel.js,
      orderModel.js, adminOrderModel.js
    /utils
      AppError.js, hash.js, jwt.js, payment.js, transaction.js
/docs
  Documentacao_Sistema_Pedidos.md
```

### 6.12 Integrações externas

| Sistema externo | Finalidade | Protocolo | Observações |
|---|---|---|---|
| *(nenhuma)* | Pagamento é simulado internamente, sem gateway real | — | Ver seção 2.3 (Fora do escopo) |

### 6.13 Endpoints da API

URL base: `http://localhost:3000/api`. Formato JSON. As rotas protegidas exigem o cabeçalho `Authorization: Bearer <token>` e podem responder 401 (token ausente, inválido ou expirado) e 403 (perfil sem permissão). Erros retornam `{ "message": "..." }` com o código HTTP correspondente: 400 (dados inválidos), 402 (pagamento recusado), 404 (não encontrado) e 409 (conflito com regra de negócio).

| Método | Rota | Perfil | Descrição | Respostas |
|---|---|---|---|---|
| GET | `/health` | Público | Verifica se a API está no ar | 200 |
| POST | `/auth/register` | Público | Cadastra cliente (name, email, password, zipCode, addressNumber, addressComplement) | 201, 400, 409 |
| POST | `/auth/login` | Público | Autentica e retorna token e dados do usuário | 200, 400, 401 |
| GET | `/auth/me` | Autenticado | Dados do usuário logado | 200 |
| GET | `/products?search=` | Público | Lista produtos ativos, com busca por nome | 200 |
| GET | `/products/:id` | Público | Detalhe de um produto ativo | 200, 404 |
| GET | `/products/admin/list?search=` | Admin | Lista todos os produtos (ativos e inativos) | 200 |
| POST | `/products` | Admin | Cadastra produto | 201, 400 |
| PUT | `/products/:id` | Admin | Edita produto e estoque | 200, 400, 404 |
| DELETE | `/products/:id` | Admin | Inativa o produto (não apaga) | 204, 404 |
| GET | `/cart` | Cliente | Carrinho com itens, subtotais e total | 200 |
| POST | `/cart/items` | Cliente | Adiciona item (productId, quantity) | 201, 400, 404, 409 |
| PUT | `/cart/items/:productId` | Cliente | Define a quantidade de um item | 200, 400, 404, 409 |
| DELETE | `/cart/items/:productId` | Cliente | Remove um item | 200 |
| DELETE | `/cart` | Cliente | Esvazia o carrinho | 200 |
| POST | `/orders` | Cliente | Finaliza o carrinho (checkout); `cardLastDigits` opcional; qualquer total enviado é ignorado | 201, 400, 402, 409 |
| GET | `/orders` | Cliente | Histórico de pedidos do cliente | 200 |
| GET | `/orders/:id` | Cliente | Detalhe de um pedido próprio | 200, 403, 404 |
| PATCH | `/orders/:id/cancel` | Cliente | Cancela pedido pendente e devolve o estoque | 200, 403, 404, 409 |
| GET | `/admin/orders?status=` | Admin | Lista pedidos de todos os clientes, com filtro por status | 200, 400 |
| GET | `/admin/orders/:id` | Admin | Detalhe de qualquer pedido, com dados do cliente | 200, 404 |
| PATCH | `/admin/orders/:id/status` | Admin | Avança o status do pedido (body: status) | 200, 400, 404, 409 |

---

## 7. Plano e Casos de Teste

### 7.1 Estratégia de testes
Testes **manuais**, executados pelo grupo a cada alteração relevante no back-end ou front-end, cobrindo os fluxos principais de ambos os perfis (cliente e administrador) e as regras de negócio críticas (estoque, cálculo de total, transições de status). Os casos que dependem de chamadas diretas à API (ex.: manipulação do total, acesso com perfil errado, transições de status inválidas) são executados com uma ferramenta HTTP (Thunder Client ou Postman), usando os tokens de um cliente e do administrador.

**Testes unitários com JUnit**

Conforme a documentação original, não há testes automatizados (unitários/integração); apenas testes manuais.

### 7.2 Ambientes de teste

| Ambiente | Finalidade | URL / Acesso |
|---|---|---|
| Desenvolvimento (local) | Desenvolvimento e execução dos testes manuais pelo grupo | `http://localhost:5173` (front-end) e `http://localhost:3000/api` (API) |
| Dados de teste | Conta de administrador (`admin@orders.com`, senha definida em `seed.js`) e produtos de exemplo; clientes de teste cadastrados pelo próprio roteiro | `npm run setup` e `npm run seed` na pasta `server` |

### Convenção de ID
`CT-XX` (Caso de Teste número XX)

### 7.3 Casos de Teste

| ID | Requisito relacionado | Descrição / Cenário | Pré-condições | Passos | Resultado esperado | Status |
|---|---|---|---|---|---|---|
| CT-01 | RF-01 | Cadastro de novo cliente com dados válidos | Nenhuma | 1. Acessar cadastro 2. Informar nome, e-mail, senha, CEP e número válidos 3. Submeter | Conta criada com sucesso; redirecionamento ao login com mensagem de sucesso | A executar |
| CT-02 | RF-01, RN-01 | Cadastro com senha abaixo do mínimo de caracteres | Nenhuma | 1. Acessar cadastro 2. Informar senha com menos de 8 caracteres | Cadastro rejeitado com mensagem de erro | A executar |
| CT-03 | RF-01 | Cadastro com e-mail já existente | Cliente já cadastrado | 1. Repetir cadastro com mesmo e-mail | Cadastro rejeitado, informando e-mail já em uso | A executar |
| CT-04 | RF-02 | Login de cliente com credenciais válidas | Cliente cadastrado | 1. Acessar login 2. Informar e-mail/senha corretos 3. Recarregar a página | Login bem-sucedido, token gerado, redirecionamento ao catálogo; sessão mantida após recarregar | A executar |
| CT-05 | RF-02 | Login de cliente com senha incorreta | Cliente cadastrado | 1. Acessar login 2. Informar senha incorreta | Mensagem de erro genérica exibida | A executar |
| CT-06 | RF-03, RF-04 | Visualização do catálogo e detalhes de um produto | Produtos cadastrados | 1. Acessar catálogo 2. Selecionar um produto | Lista e detalhes exibidos corretamente | A executar |
| CT-07 | RF-05, RN-02 | Adicionar ao carrinho quantidade dentro do estoque | Produto com estoque disponível | 1. Selecionar produto 2. Informar quantidade ≤ estoque 3. Adicionar ao carrinho | Item adicionado, total do carrinho atualizado | A executar |
| CT-08 | RF-05, RN-02 | Tentar adicionar ao carrinho quantidade maior que o estoque (inclusive somando ao que já está no carrinho) | Produto com estoque limitado | 1. Selecionar produto 2. Informar quantidade > estoque, ou somar quantidades em duas adições 3. Adicionar ao carrinho | Sistema rejeita, mensagem de estoque insuficiente | A executar |
| CT-09 | RF-06, RF-07 | Remover item do carrinho e verificar recálculo do total | Carrinho com ao menos 2 itens | 1. Remover um item 2. Verificar total | Total recalculado corretamente, sem o item removido | A executar |
| CT-10 | RF-08, RN-03 | Finalizar pedido (checkout) com sucesso | Carrinho com itens dentro do estoque | 1. Ir para checkout 2. Confirmar pagamento simulado | Pedido criado com status "Pendente" e tela de confirmação; estoque decrementado; carrinho esvaziado | A executar |
| CT-11 | RF-08, RN-05 | Tentar manipular total do pedido a partir de requisição direta | Carrinho válido | 1. Enviar POST /api/orders com um total alterado manualmente (ferramenta HTTP) | Sistema ignora valor enviado e recalcula o total real no servidor | A executar |
| CT-12 | RF-09 | Consulta de histórico de pedidos do cliente | Cliente com pedidos registrados | 1. Acessar "Meus pedidos" | Lista de pedidos do próprio cliente exibida, com itens, total e status correto | A executar |
| CT-13 | RF-09, RF-19 | Cliente tenta visualizar pedidos de outro cliente | Dois clientes com pedidos distintos | 1. Autenticado como cliente A, tentar acessar pedido do cliente B | Acesso negado (HTTP 403); o histórico do cliente A não exibe pedidos do cliente B | A executar |
| CT-14 | RF-10, RN-04 | Cancelamento de pedido "Pendente" pelo cliente | Pedido do cliente com status "Pendente" | 1. Selecionar pedido pendente 2. Cancelar | Status alterado para "Cancelado"; estoque devolvido (RN-08) | A executar |
| CT-15 | RF-10, RN-04 | Tentar cancelar pedido já "Confirmado" ou "Entregue" | Pedido com status diferente de "Pendente" | 1. Tentar cancelar pedido não pendente | Sistema impede o cancelamento, com mensagem explicativa | A executar |
| CT-16 | RF-11, RF-19 | Login do administrador e acesso a rotas administrativas | Conta de administrador existente | 1. Login como administrador 2. Acessar painel de produtos e de pedidos | Acesso concedido, painéis administrativos exibidos | A executar |
| CT-17 | RF-19 | Cliente tenta acessar rota administrativa | Cliente autenticado (não admin) | 1. Autenticado como cliente, tentar acessar endpoint de gerenciamento de produtos 2. Tentar abrir as telas do admin | Acesso negado (HTTP 403 na API); telas do admin redirecionam ao catálogo | A executar |
| CT-18 | RF-12, RF-13, RF-14 | Cadastro, edição e remoção/inativação de produto pelo administrador | Administrador autenticado | 1. Cadastrar produto 2. Editar dados 3. Inativar | Produto refletido corretamente no catálogo em cada etapa | A executar |
| CT-19 | RF-15 | Atualização de estoque pelo administrador | Produto existente | 1. Alterar quantidade em estoque 2. Verificar no carrinho do cliente | Nova quantidade de estoque respeitada nas validações do carrinho | A executar |
| CT-20 | RF-16, RF-18, RN-07 | Avanço correto do status do pedido pelo administrador | Pedido com status "Pendente" | 1. Acionar "Confirmar pedido" 2. Depois acionar "Marcar como entregue" | Transições realizadas na ordem correta; cliente vê o novo status | A executar |
| CT-21 | RF-18, RN-07 | Tentar transição de status inválida (fora de ordem) | Pedido com status "Entregue" | 1. Via API, tentar alterar o status de "Entregue" para "Pendente" | Sistema rejeita a transição inválida (HTTP 409) | A executar |
| CT-22 | RF-08, RN-11 | Pagamento recusado | Carrinho com itens | 1. No checkout, informar cartão terminado em 0000 2. Confirmar | Mensagem "Pagamento recusado" (HTTP 402); nenhum pedido criado; carrinho e estoque inalterados | A executar |
| CT-23 | RF-08, RN-02, RNF-02 | Estoque esgotado entre o carrinho e o checkout | Itens no carrinho; checkout aberto | 1. Com o administrador, reduzir o estoque de um item abaixo da quantidade do carrinho 2. Confirmar o checkout | Sistema informa o item afetado (HTTP 409); nenhum pedido criado; carrinho mantido | A executar |
| CT-24 | RN-06 | Alteração de preço não afeta pedido já feito | Pedido existente | 1. Administrador altera o preço de um produto do pedido 2. Cliente abre "Meus pedidos" | Pedido mantém o preço unitário e o total da época da compra | A executar |
| CT-25 | RF-14, RN-10 | Inativação preserva histórico | Produto já comprado | 1. Administrador inativa o produto 2. Verificar catálogo, página do produto, "Meus pedidos" e lista do administrador 3. Reativar o produto | Produto some do catálogo e a página dele informa "Produto não encontrado"; permanece no histórico do cliente e na lista do administrador como "Inativo"; reativado, volta ao catálogo | A executar |
| CT-26 | RF-19, RNF-04 | Acesso sem token ou com token inválido | Nenhuma | 1. Chamar rota protegida (ex.: GET /api/orders) sem token 2. Repetir com token adulterado | HTTP 401 nos dois casos | A executar |
| CT-27 | RF-18, RN-07 | Administrador não cancela nem pula etapas | Pedido "Pendente" | 1. Via API, enviar status CANCELLED 2. Enviar DELIVERED (pulando Confirmado) 3. Enviar status inexistente | HTTP 409, 409 e 400, respectivamente; status do pedido inalterado | A executar |
| CT-28 | RF-10, RF-18, RN-07 | Corrida entre cliente e administrador (tela desatualizada) | Pedido "Pendente" aberto nas telas do cliente e do administrador | 1. Cliente cancela o pedido 2. No painel do administrador, sem recarregar, acionar "Confirmar pedido" (e, no caso inverso, o administrador confirma e o cliente tenta cancelar sem recarregar) | Ação rejeitada com mensagem (HTTP 409) e lista recarregada com o status real | A executar |
| CT-29 | RF-08, RNF-02 | Clique duplo no checkout | Carrinho com itens | 1. Clicar duas vezes rapidamente em confirmar pagamento | Apenas um pedido é criado; estoque decrementado uma única vez | A executar |
| CT-30 | RF-15, RN-02 | Estoque reduzido com item no carrinho | Item no carrinho | 1. Administrador reduz o estoque abaixo da quantidade do carrinho 2. Cliente abre o carrinho | Item sinalizado como "Estoque insuficiente"; botão "Finalizar compra" desabilitado; reduzir a quantidade libera o botão | A executar |
| CT-31 | RF-16 | Administrador lista pedidos, vê dados do cliente e filtra por status | Pedidos de status variados | 1. Abrir "Pedidos" 2. Usar cada filtro de status | Pedidos de todos os clientes exibidos com nome, e-mail, endereço, itens e total; cada filtro mostra apenas o status escolhido | A executar |
| CT-32 | RF-03 | Busca por nome e produto esgotado | Produtos cadastrados, um com estoque 0 | 1. Buscar por parte do nome 2. Buscar texto inexistente 3. Abrir o produto esgotado | Lista filtrada; mensagem "Nenhum produto encontrado."; produto esgotado com etiqueta "Esgotado" e sem formulário de compra | A executar |
| CT-33 | RF-12, RF-13, RN-09 | Dados inválidos de produto | Administrador autenticado | 1. Tentar salvar produto com nome vazio, preço 0 ou negativo, estoque negativo ou decimal | Cadastro/edição rejeitados (pelo formulário ou pela API com HTTP 400) | A executar |
| CT-34 | RNF-09 | Responsividade | Nenhuma | 1. Estreitar a janela do navegador nas telas principais (catálogo, produto, carrinho, checkout, pedidos e painéis do administrador) | Layout se adapta, sem rolagem horizontal da página | A executar |
| CT-35 | RF-20 | Logout | Usuário logado | 1. Clicar em "Sair" 2. Tentar abrir uma rota protegida | Sessão encerrada; menu volta ao modo visitante; rota protegida redireciona ao login | A executar |
| CT-36 | RF-19 | Perfil errado em rotas de cliente | Administrador autenticado | 1. Com o token do administrador, chamar GET /api/cart e POST /api/orders 2. No front-end, abrir /cart | HTTP 403 na API; /cart redireciona ao catálogo | A executar |

---

## 8. Matriz de Rastreabilidade (Requisitos x Testes x Código-fonte)

| Requisito (RF/RNF/RN) | Descrição resumida | Caso(s) de Teste | Arquivo(s) / Módulo de código | Status de implementação | Status de teste |
|---|---|---|---|---|---|
| RF-01 | Cadastro de cliente | CT-01, CT-02, CT-03 | `server/src/controllers/authController.js`, `server/src/services/authService.js`, `client/src/pages/Register.jsx` | Concluído | Pendente |
| RF-02 | Login do cliente | CT-04, CT-05 | `server/src/controllers/authController.js`, `server/src/services/authService.js`, `client/src/pages/Login.jsx`, `client/src/contexts/AuthContext.jsx` | Concluído | Pendente |
| RF-03/RF-04 | Catálogo e detalhes de produto | CT-06, CT-32 | `server/src/controllers/productController.js`, `server/src/services/productService.js`, `client/src/pages/Catalog.jsx`, `client/src/pages/ProductDetail.jsx` | Concluído | Pendente |
| RF-05/RF-06/RF-07 | Carrinho de compras | CT-07, CT-08, CT-09, CT-30 | `server/src/controllers/cartController.js`, `server/src/services/cartService.js`, `server/src/models/cartModel.js`, `client/src/pages/Cart.jsx` | Concluído | Pendente |
| RF-08 | Checkout (pagamento simulado) | CT-10, CT-11, CT-22, CT-23, CT-29 | `server/src/controllers/orderController.js`, `server/src/services/orderService.js`, `server/src/utils/payment.js`, `client/src/pages/Checkout.jsx` | Concluído | Pendente |
| RF-09 | Consulta de histórico de pedidos | CT-12, CT-13 | `server/src/controllers/orderController.js`, `server/src/services/orderService.js`, `client/src/pages/Orders.jsx` | Concluído | Pendente |
| RF-10 | Cancelamento de pedido pelo cliente | CT-14, CT-15, CT-28 | `server/src/controllers/orderController.js`, `server/src/services/orderService.js`, `client/src/pages/Orders.jsx` | Concluído | Pendente |
| RF-11 | Login do administrador | CT-16 | `server/src/controllers/authController.js`, `server/database/seed.js` | Concluído | Pendente |
| RF-12/RF-13/RF-14 | Gerenciamento de produtos | CT-18, CT-25, CT-33 | `server/src/controllers/productController.js`, `server/src/services/productService.js`, `client/src/pages/admin/AdminProducts.jsx`, `client/src/components/ProductForm.jsx` | Concluído | Pendente |
| RF-15 | Controle de estoque | CT-19, CT-30 | `server/src/services/productService.js`, `client/src/pages/admin/AdminProducts.jsx` | Concluído | Pendente |
| RF-16 | Processamento e listagem de pedidos | CT-20, CT-31 | `server/src/controllers/adminOrderController.js`, `server/src/services/adminOrderService.js`, `client/src/pages/admin/AdminOrders.jsx` | Concluído | Pendente |
| RF-17 | Total calculado no servidor | CT-10, CT-11 | `server/src/services/orderService.js` | Concluído | Pendente |
| RF-18 | Atualização de status do pedido | CT-20, CT-21, CT-27, CT-28 | `server/src/services/adminOrderService.js`, `client/src/pages/admin/AdminOrders.jsx` | Concluído | Pendente |
| RF-19 | Restrição de acesso por perfil | CT-13, CT-17, CT-26, CT-36 | `server/src/middlewares/authMiddleware.js`, `client/src/components/ProtectedRoute.jsx` | Concluído | Pendente |
| RF-20 | Logout | CT-35 | `client/src/contexts/AuthContext.jsx`, `client/src/components/Navbar.jsx` | Concluído | Pendente |
| RNF-01 | Desempenho (resposta < 2s em ambiente local) | CT-06, CT-10 | Observação durante a execução dos testes | Concluído | Pendente |
| RNF-02 | Confiabilidade (sem pedidos inconsistentes, inclusive em concorrência) | CT-22, CT-23, CT-29 | `server/src/services/orderService.js`, `server/src/utils/transaction.js` | Concluído | Pendente |
| RNF-03 | Usabilidade (fluxo claro sem manual) | CT-07, CT-08, CT-09, CT-10 | `client/src/pages/` | Concluído | Pendente |
| RNF-04 | Segurança (hash de senha, token) | CT-01, CT-04, CT-16, CT-17, CT-26 | `server/src/middlewares/authMiddleware.js`, `server/src/utils/hash.js`, `server/src/utils/jwt.js` | Concluído | Pendente |
| RNF-05 | Manutenibilidade (camadas) | Inspeção da estrutura de pastas (seção 6.11) | `server/src/` (routes, middlewares, controllers, services, models) | Concluído | Pendente |
| RNF-06 | API REST em JSON, documentada | CT-11, CT-26 | `server/src/routes/`, seção 6.13 deste documento | Concluído | Pendente |
| RNF-07 | Configuração por variáveis de ambiente | Execução em outra máquina a partir dos `.env.example` | `server/.env.example`, `client/.env.example`, `server/src/config/db.js` | Concluído | Pendente |
| RNF-08 | Corretude do cálculo do total | CT-11 | `server/src/services/orderService.js` | Concluído | Pendente |
| RNF-09 | Responsividade | CT-34 | `client/src/` (Tailwind CSS) | Concluído | Pendente |
| RN-01 | Senha com no mínimo 8 caracteres | CT-02 | `server/src/services/authService.js`, `client/src/pages/Register.jsx` | Concluído | Pendente |
| RN-02 | Validação de estoque no carrinho e no checkout | CT-08, CT-23, CT-30 | `server/src/services/cartService.js`, `server/src/services/orderService.js` | Concluído | Pendente |
| RN-03 | Decremento de estoque no checkout | CT-10 | `server/src/services/orderService.js` | Concluído | Pendente |
| RN-04 | Cancelamento restrito a "Pendente" | CT-14, CT-15 | `server/src/services/orderService.js` | Concluído | Pendente |
| RN-05 | Total recalculado no servidor | CT-11 | `server/src/services/orderService.js` | Concluído | Pendente |
| RN-06 | Total e preços fixados no pedido | CT-24 | `server/src/services/orderService.js`, `server/src/models/orderModel.js` (`order_items.unit_price`) | Concluído | Pendente |
| RN-07 | Fluxo de status obrigatório | CT-20, CT-21, CT-27, CT-28 | `server/src/services/adminOrderService.js`, `server/src/services/orderService.js` | Concluído | Pendente |
| RN-08 | Devolução de estoque ao cancelar | CT-14 | `server/src/services/orderService.js` | Concluído | Pendente |
| RN-09 | Validação de dados | CT-02, CT-03, CT-33 | `server/src/services/authService.js`, `server/src/services/productService.js`, `server/src/services/cartService.js` | Concluído | Pendente |
| RN-10 | Inativação de produtos (soft delete) | CT-18, CT-25 | `server/src/services/productService.js`, `server/src/services/cartService.js` | Concluído | Pendente |
| RN-11 | Pagamento simulado (recusa com cartão final 0000) | CT-22 | `server/src/utils/payment.js` | Concluído | Pendente |

**Legenda — Status de implementação:** Não iniciado / Em desenvolvimento / Concluído / Bloqueado
**Legenda — Status de teste:** Pendente / Em execução / Aprovado / Reprovado

> Os status de teste permanecem como "Pendente" até a execução formal do roteiro da seção 7; atualizar para "Aprovado" ou "Reprovado" conforme o resultado de cada caso.

---

## 9. Glossário

| Termo | Definição |
|---|---|
| Cliente-servidor | Estilo arquitetural em que um front-end (cliente) e um back-end (servidor) são desenvolvidos e executados separadamente, comunicando-se por rede/API. |
| API REST | Interface de comunicação entre cliente e servidor baseada em requisições HTTP e recursos identificados por URLs, geralmente trocando dados em JSON. |
| JWT (JSON Web Token) | Formato de token usado para autenticação, contendo informações do usuário (ex.: perfil) de forma verificável. |
| Perfil (role) | Categoria de usuário (ex.: cliente, administrador) que define quais funcionalidades/rotas ele pode acessar. |
| Checkout | Etapa final de um pedido, em que o cliente confirma os itens e finaliza a compra (neste projeto, com pagamento simulado). |
| Pagamento simulado | Simulação da etapa de pagamento, sem integração real com gateway financeiro, aprovando o pedido automaticamente. |
| Estoque | Quantidade disponível de um produto para venda. |
| ADR (Architecture Decision Record) | Registro de uma decisão arquitetural relevante, incluindo contexto e justificativa. |
| Inativação (soft delete) | Remoção lógica: o registro é marcado como inativo em vez de ser apagado, preservando o histórico. |
| Transação (banco de dados) | Conjunto de operações executadas de forma atômica: ou todas são gravadas, ou nenhuma. Usada no checkout, no cancelamento e na mudança de status. |
| Seed | Script de carga inicial que cria a conta de administrador e os produtos de exemplo. |
| SPA (Single Page Application) | Aplicação web carregada uma única vez no navegador, que troca de tela sem recarregar a página. |
| Token Bearer | JWT enviado no cabeçalho `Authorization` para comprovar a identidade e o perfil do usuário em cada requisição. |

---

## 10. Anexos e Referências

- Link para protótipos / wireframes: *(a preencher)*
- Link para repositório de código: https://github.com/mlm5608/Projeto_Arquitetura_Cliente-Servidor/tree/main/orders-system
- Link para backlog / board: *(a preencher, se o grupo optar por usar um)*
- Documentos de referência: ISO/IEC 25010 (características de qualidade de software)
