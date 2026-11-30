# Especificação de Requisitos — SIVI

**Produto:** SIVI — Sistema Integrado de Vendas Industriais  
**Implementação de referência:** aplicação web em React e Vite (`SIVI - React_Vite`)  
**Versão do documento:** 1.0  
**Data:** 30/11/2026  
**Status:** requisitos derivados do protótipo existente

## 1. Propósito

Este documento descreve os requisitos observáveis do SIVI implementado neste repositório. O sistema demonstra uma jornada B2B industrial entre empresas compradoras e fornecedoras: cadastro e entrada demonstrativos, descoberta de oportunidades, demandas, propostas, pedidos, qualidade, recebimento e rastreabilidade.

A implementação atual é um protótipo front-end acadêmico. Ela permite exercitar os fluxos com dados fictícios persistidos no navegador; não opera como marketplace ou sistema comercial real. Os requisitos abaixo especificam esse escopo atual, não uma futura plataforma de produção.

## 2. Escopo do produto

### 2.1 Dentro do escopo

- Aplicação web de página única, com navegação sem recarregamento entre as áreas.
- Dois papéis demonstrativos: **Comprador** e **Fornecedor**.
- Empresas de exemplo e cadastro local de novas empresas.
- Visão geral contextualizada pelo papel selecionado.
- Catálogo de peças demonstrativo para compradores.
- Criação e pesquisa de demandas de compra.
- Descoberta de fornecedores/oportunidades por compatibilidade explicável de palavras-chave.
- Registro de propostas, comparação e aceite demonstrativo.
- Acompanhamento de pedidos e atualização de marcos pelo fornecedor.
- Registro de inspeções, tratamento de não conformidades, documentos do lote e confirmação de recebimento.
- Consulta da rastreabilidade de demanda ou compra de catálogo até pedido, lote, inspeção e documentos relacionados.
- Perfil empresarial, preferências visuais e acessibilidade disponíveis nas configurações.
- Persistência local de cadastro, perfil, sessão demonstrativa, preferências e registros da demonstração.

### 2.2 Fora do escopo e limites explícitos

- Backend, API de produção, banco de dados remoto ou sincronização entre dispositivos.
- Autenticação, autorização, isolamento ou proteção de dados em nível de segurança real. Os papéis apenas orientam a interface e o escopo demonstrativo.
- Envio de propostas, pedidos, mensagens ou documentos a empresas reais.
- Pagamento, faturamento, assinatura eletrônica ou fechamento de transações.
- Telemetria, integração com máquinas, sensores, estoque ou sistemas ERP/MES. Leituras de temperatura e rotação são preenchidas manualmente como dados didáticos.
- Inteligência artificial ou pesquisa externa para recomendar fornecedores. A compatibilidade é calculada localmente por termos textuais.
- Validade jurídica ou técnica de certificados, inspeções, CNPJs, documentos e demais informações inseridas.

## 3. Usuários e permissões demonstrativas

| Papel | Objetivos principais | Ações apresentadas no protótipo |
|---|---|---|
| Comprador | Informar necessidades, encontrar fornecedores, comparar condições e acompanhar lotes | Gerenciar demandas; consultar catálogo; buscar fornecedores; consultar e aceitar propostas; registrar inspeções; responder/validar não conformidades; consultar documentos e rastreabilidade; confirmar recebimento; editar preferências de compra |
| Fornecedor | Encontrar oportunidades e informar condições e marcos de execução | Consultar oportunidades compatíveis; enviar propostas; atualizar etapas do pedido; informar capacidades/recursos; responder não conformidades; registrar documentos; editar capacidades de fornecimento |

As limitações de ação são regras de interface e validações locais, não controles de acesso confiáveis.

## 4. Requisitos funcionais

### RF-01 — Acesso demonstrativo

O sistema deve permitir entrar diretamente na demonstração como comprador ou fornecedor, escolhendo as empresas de exemplo disponíveis.

### RF-02 — Cadastro de empresa

O sistema deve oferecer cadastro local de empresa compradora ou fornecedora em etapas de identificação, perfil de compra/fornecimento e revisão. Deve validar campos obrigatórios, formato e dígitos verificadores do CNPJ, duplicidade de CNPJ e nome de empresa, formato de e-mail informado e limites de caracteres. Após salvar, a empresa deve estar disponível na entrada deste navegador.

### RF-03 — Entrada por cadastro

O sistema deve permitir selecionar papel e empresa, validar o CNPJ correspondente e exigir nome de exibição. O cadastro e a entrada são demonstrativos e não usam senha.

### RF-04 — Persistência de sessão e saída

O sistema deve restaurar o papel e a empresa selecionados após atualização da página. Deve permitir sair e voltar à tela inicial para trocar a empresa ou o papel.

### RF-05 — Navegação contextual

O sistema deve exibir menus adequados ao papel selecionado e permitir abrir painel, perfil, configurações e áreas pertinentes de compras, vendas, qualidade, lotes e entregas sem recarregar a página.

### RF-06 — Visão geral

O sistema deve mostrar indicadores e alertas calculados dos registros existentes, incluindo demandas/oportunidades, propostas, pedidos em andamento, inspeções pendentes e pontos de atenção de prazo ou recursos informados. Deve oferecer acesso às áreas relacionadas.

### RF-07 — Catálogo demonstrativo

O comprador deve poder pesquisar peças por texto, filtrar por categoria, consultar especificações, fornecedor, preço, disponibilidade e quantidade mínima. Deve poder iniciar uma demanda com dados do produto ou registrar uma compra demonstrativa respeitando quantidade mínima e disponibilidade. A compra deve criar um pedido e lote relacionados.

### RF-08 — Gestão de demandas

O comprador deve poder registrar produto/serviço, especificações, quantidade, unidade e data desejada. O sistema deve listar as demandas da empresa, apresentar seus estados e permitir pesquisa por código, produto, empresa ou estado.

### RF-09 — Compatibilidade de fornecedores e oportunidades

O comprador deve consultar fornecedores relacionados a uma demanda, com os termos coincidentes visíveis. O fornecedor deve consultar demandas abertas relacionadas aos termos de seu perfil. O cálculo deve normalizar texto e comparar palavras-chave cadastradas com informações das demandas e perfis; a interface deve explicar esse método como demonstrativo.

### RF-10 — Perfil empresarial

O usuário deve poder editar e salvar campos de preferências de compra ou capacidades de fornecimento, incluindo setores, regiões, materiais, processos, certificações e termos/requisitos. A tela deve exibir os dados de cadastro disponíveis e correspondências encontradas no cenário demonstrativo.

### RF-11 — Esclarecimentos

O fornecedor deve poder registrar pergunta relacionada a uma demanda e a compradora deve poder responder. As partes relacionadas devem consultar o histórico demonstrativo vinculado àquela demanda, incluindo autor e estado da conversa.

### RF-12 — Propostas

O fornecedor deve poder preparar proposta para oportunidade compatível informando preço unitário, prazo, condição de pagamento, validade e observação opcional. O comprador deve consultar e comparar as propostas relacionadas às demandas da empresa. O aceite de proposta recebida deve criar um pedido vinculado e indicar propostas não selecionadas para a mesma demanda.

### RF-13 — Pedidos e etapas

O comprador e o fornecedor devem poder consultar os pedidos relacionados às suas empresas. O fornecedor deve informar os marcos previstos do fluxo: aguardando programação, em produção, aguardando inspeção, aguardando correção, liberado para expedição, em transporte e entregue. O sistema deve exibir lote, quantidade, previsão e histórico cronológico. As alterações devem ser identificadas como atualizações demonstrativas do fornecedor.

### RF-14 — Qualidade e inspeções

O comprador deve poder registrar inspeção vinculada a pedido e lote, informando resultado, critério/medição e observação. A reprovação deve exigir descrição do problema e levar o pedido ao estado aguardando correção. A aprovação deve liberar o lote para expedição, desde que não exista não conformidade aberta.

### RF-15 — Não conformidades e ação corretiva

Após reprovação, o comprador deve poder abrir/registrar uma não conformidade. O fornecedor deve registrar uma ação corretiva e o comprador deve poder validar a resolução. Enquanto houver questão aberta, o sistema deve impedir aprovação da inspeção. Uma nova inspeção aprovada após a resolução deve permitir seguir para expedição.

### RF-16 — Recursos produtivos informados

O fornecedor deve poder informar equipamento/recurso, tipo de capacidade, temperatura, rotação e, opcionalmente, pedido relacionado. O sistema deve classificar a leitura informada em estados demonstrativos, permitir registrar revisão simulada e exibir alerta para valores de temperatura acima dos limites definidos no protótipo. Esses dados não devem ser apresentados como telemetria real.

### RF-17 — Documentos do lote

As empresas relacionadas ao pedido devem poder registrar referência documental de tipo Certificado, Desenho ou Comprovante, com título e referência. O registro deve aparecer vinculado ao pedido/lote e no histórico de rastreabilidade. O protótipo armazena referências simuladas, não arquivos validados.

### RF-18 — Rastreabilidade

O sistema deve permitir localizar pedidos por texto e selecionar um pedido/lote para consultar a linha do tempo e seus vínculos. Quando houver dados disponíveis, deve relacionar demanda, proposta ou origem no catálogo, pedido, marcos, inspeções, não conformidades e documentos.

### RF-19 — Recebimento

O comprador deve consultar pedidos liberados, em transporte ou entregues. Quando o fornecedor informar entrega, deve poder confirmar recebimento integral. A confirmação deve atualizar o pedido e sua linha do tempo.

### RF-20 — Configurações de aparência e acessibilidade

O usuário deve poder escolher tema claro, escuro ou do sistema, reduzir animações e ativar modo para daltonismo. As preferências devem ser aplicadas à interface e persistidas neste navegador. Deve existir controle para carregar a integração VLibras quando disponível, com indicação de carregamento, sucesso ou erro.

### RF-21 — Estados de interface

O sistema deve apresentar estados de carregamento, erro com tentativa de recarga, listas vazias, confirmação de ações e validação de formulários. A ausência de dados não deve impedir o uso das demais áreas disponíveis.

### RF-22 — Identificação do ambiente

O sistema deve identificar registros, ações e leituras como demonstrativos, locais, didáticos ou simulados onde isso for relevante para que não sejam confundidos com operações reais.

## 5. Regras de negócio

1. Uma demanda pertence à empresa compradora que a criou e começa no estado **Aberta**.
2. O registro da primeira proposta pode alterar o estado da demanda para **Em cotação**.
3. Uma demanda com pedido criado não deve aceitar novas propostas nem gerar outro pedido por aceite duplicado.
4. Aceitar uma proposta cria um pedido e um lote vinculados; as demais propostas daquela demanda passam a **Não selecionada**.
5. A compatibilidade de fornecedores é calculada por coincidência de termos do perfil e da especificação, sem pontuação de IA ou consulta externa.
6. Somente pedidos em etapas elegíveis para inspeção podem receber inspeção; inspeção reprovada exige justificativa.
7. Não conformidade aberta impede aprovação. O fluxo exige ação corretiva do fornecedor e validação pelo comprador antes de nova aprovação.
8. O fornecedor informa etapas operacionais; o comprador registra inspeção e confirma recebimento após etapa **Entregue**.
9. Compra de catálogo deve respeitar disponibilidade e quantidade mínima do produto e gerar pedido demonstrativo.
10. Dados são filtrados pela sessão escolhida no front-end, mas podem ser lidos ou alterados no navegador; isso não representa isolamento seguro.
11. Limpar os dados do site remove sessão, cadastros, configurações e alterações locais. Dados iniciais da demonstração voltam a ser carregados.

## 6. Requisitos não funcionais

### RNF-01 — Plataforma e execução

A aplicação deve ser executável em navegador moderno como SPA construída com React e Vite. O projeto deve oferecer os comandos npm disponíveis para desenvolvimento, build, lint e preview.

### RNF-02 — Responsividade

O layout deve se adaptar a telas desktop e estreitas, preservando navegação, leitura de registros e uso dos formulários sem rolagem horizontal global desnecessária.

### RNF-03 — Acessibilidade

Controles devem ter rótulos associados, mensagens de validação compreensíveis e indicação textual de estado. A navegação por teclado e o foco nas telas/etapas principais devem ser mantidos. Cor não deve ser o único meio de comunicar estado. O usuário deve poder reduzir movimento e acionar recursos de acessibilidade disponíveis.

### RNF-04 — Persistência e tolerância a falhas

O sistema deve continuar utilizável durante a sessão se `localStorage` estiver indisponível, ainda que não possa garantir persistência. Dados salvos ilegíveis devem permitir retorno aos dados iniciais da demonstração. O carregamento local deve exibir estado de erro e opção de nova tentativa quando aplicável.

### RNF-05 — Privacidade e segurança do escopo

O protótipo deve informar que não há autenticação real nem proteção de dados. Não deve usar nomes, valores, medições ou transações como se fossem reais. O armazenamento é local ao navegador e não deve ser interpretado como armazenamento seguro.

### RNF-06 — Manutenibilidade

A interface deve manter componentes e páginas React organizados por responsabilidade, lógica de domínio separada dos componentes visuais e atualização imutável do estado compartilhado.

### RNF-07 — Dependências

A implementação atual deve permanecer baseada nas dependências declaradas pelo projeto, sem pressupor serviços externos necessários para os fluxos locais. VLibras é carregado sob demanda e depende de disponibilidade externa do recurso.

## 7. Dados principais

O modelo demonstrativo contém, no mínimo:

- **Sessão:** nome de exibição, papel, empresa e início da sessão.
- **Empresa:** nome, CNPJ, papel, responsável, e-mail opcional, produtos, setores e regiões.
- **Perfil empresarial:** setores, materiais, processos, certificações, regiões, prioridades ou termos de compatibilidade.
- **Demanda:** código, compradora, produto, especificações, quantidade, unidade, prazo desejado, situação e data de criação.
- **Proposta:** código, demanda, fornecedor, preço unitário, prazo, condição de pagamento, validade, situação e observação.
- **Pedido:** código, demanda/proposta ou item de catálogo, compradora, fornecedor, produto, quantidade, lote, situação, previsão, recebimento e linha do tempo.
- **Inspeção:** código, pedido/lote, resultado, medição, observação e data.
- **Não conformidade:** problema, estado, resposta/ação corretiva, validação e datas relacionadas.
- **Documento:** tipo, título e referência vinculados ao pedido/lote.
- **Recurso de fornecedor:** empresa, equipamento, tipo, temperatura, rotação, estado, revisões, pedido opcional e data informada.
- **Esclarecimento:** demanda, pergunta, resposta, participantes e estado.
- **Preferências:** tema, redução de movimento e modo para daltonismo.

## 8. Critérios de aceite do escopo atual

- Um usuário consegue entrar nos dois papéis de demonstração e o menu muda conforme o papel.
- É possível cadastrar uma empresa, sair, selecioná-la e entrar com o CNPJ cadastrado no mesmo navegador.
- Um comprador consegue criar uma demanda; um fornecedor com termos relacionados consegue encontrá-la e registrar proposta.
- O comprador consegue comparar e aceitar uma proposta, criando pedido e lote rastreáveis.
- O fornecedor consegue avançar etapas; o comprador consegue reprovar, acompanhar a não conformidade, validar ação corretiva, aprovar nova inspeção e confirmar recebimento após entrega.
- Comprador consegue consultar catálogo, filtrar peças e criar uma compra demonstrativa dentro dos limites de estoque e quantidade mínima.
- Perfil, preferências e registros continuam após recarregar a página no mesmo navegador quando o armazenamento local funciona.
- A tela de rastreabilidade apresenta os eventos e vínculos disponíveis para o pedido selecionado.
- Estados de carregamento, erro/recarga, listas vazias, mensagens de sucesso e validações são apresentados nas situações correspondentes.
- A interface identifica a natureza fictícia/local da demonstração e não sugere transações ou telemetria reais.
- A navegação e as telas permanecem utilizáveis em layout responsivo, teclado e configurações de acessibilidade presentes no protótipo.

## 9. Restrições e decisões de implementação observadas

- Tecnologias: React 19 e Vite 8, com JavaScript/JSX e CSS.
- Os registros e a sessão são mantidos em `localStorage`, sob chaves versionadas do SIVI.
- O carregamento assíncrono dos dados é uma simulação local.
- Os dados base e o catálogo são definidos no próprio projeto.
- A interface opera em português do Brasil, inclusive formatação de moeda, quantidade e datas.
- Os papéis são escolhidos no navegador e não são verificados por serviço de identidade.

## 10. Pontos a definir antes de uma versão de produção

Este documento não presume respostas para decisões ainda fora do protótipo:

- Identidade corporativa, autenticação, recuperação de acesso e autorização por empresa/usuário.
- Backend, banco de dados, retenção, auditoria, backup e sincronização.
- Regras comerciais reais para aceite, cancelamento, revisão de propostas, estoque e entrega parcial.
- Validação de empresas e documentos, proteção de informações comerciais e requisitos legais aplicáveis.
- Integrações com ERP, logística, pagamentos, certificados, fornecedores de identidade ou máquinas.
- Métricas de desempenho, disponibilidade, volume, monitoramento e suporte operacional.
- Regras formais de acessibilidade e navegadores suportados para implantação.

## 11. Referências no repositório

- `README.md` — escopo e limites da demonstração e instruções de execução.
- `src/App.jsx` — navegação, composição de páginas e ações compartilhadas.
- `src/domain/` — regras de domínio, compatibilidade, registros e formatação.
- `src/components/pages/` — requisitos funcionais materializados nas telas.
- `src/hooks/` e `src/services/` — sessão, persistência, aparência e carregamento local.
- `tests/` — cenários automatizados de painel, cadastro, configurações e fluxos do MVP.
- `docs/superpowers/specs/` — decisões de design anteriores do protótipo.
