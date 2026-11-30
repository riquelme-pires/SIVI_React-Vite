# SIVI — Sistema Integrado de Vendas Industriais

Protótipo front-end em React + Vite para demonstrar um fluxo B2B entre empresas compradoras e fornecedores industriais: demanda → propostas → aceite → pedido → lote e qualidade → acompanhamento da entrega.

## Acesso e perfis

Ao abrir o sistema, escolha um nome, o perfil **Comprador** ou **Fornecedor** e uma empresa fictícia. O nome, o perfil e a empresa ficam salvos neste navegador pela chave sivi-demo-session-v1, então o acesso demonstrativo continua após atualizar a página. Use **Sair** para trocar de perfil ou empresa.

Esse acesso apresenta fluxos diferentes na interface. Não há senha, servidor, autenticação real ou proteção de dados; as informações continuam acessíveis no próprio navegador.

## O que dá para fazer

- **Visão geral:** acompanhar contagens calculadas a partir dos mesmos cadastros usados nas outras telas.
- **Demandas:** o comprador cadastra necessidades com especificações, quantidade e data desejada; também pode pesquisar seus registros.
- **Fornecedores / Oportunidades:** compradores consultam fornecedores demonstrativos e os termos relacionados à demanda; fornecedores veem oportunidades compatíveis com as capacidades cadastradas.
- **Propostas:** o fornecedor registra preço, prazo e condições; o comprador compara as propostas recebidas e pode aceitar uma delas para gerar o pedido relacionado.
- **Pedidos:** fornecedores informam marcos de seus pedidos; compradores acompanham as atualizações e lotes vinculados.
- **Qualidade:** compradores registram inspeções ligadas ao pedido e ao lote; fornecedores informam capacidades e equipamentos.
- **Rastreabilidade:** consulta os eventos que ligam demanda, proposta, pedido, lote e inspeção.

As etapas internas de estoque, produção e logística continuam sob responsabilidade do fornecedor. Leituras de temperatura e rotação são referências didáticas informadas manualmente, sem conexão com máquinas.

## Escopo da demonstração

Todos os nomes, valores, medições e eventos são fictícios. As ações alteram somente a demonstração neste navegador; não enviam pedidos ou propostas a empresas reais. A interface filtra registros pela empresa e pelo perfil escolhido, mas isso não é controle de acesso real.

O pareamento de oportunidades compara palavras-chave visíveis nas especificações das demandas com termos cadastrados nos perfis fictícios de fornecedores. O sistema mostra os termos coincidentes; não usa IA nem consulta fontes externas. O carregamento assíncrono usa uma função local que simula uma API para exercitar estados de carregamento, erro e nova tentativa. Não há servidor de dados, telemetria, pagamentos ou transações comerciais.

O localStorage usa sivi-demo-data-v1 para os registros e sivi-demo-session-v1 para nome, perfil e empresa. Os dados permanecem após atualizar a página neste navegador. Limpar os dados do site remove os registros criados e o perfil salvo; na próxima abertura, os exemplos iniciais são carregados e a tela de acesso volta a aparecer.

## Conceitos demonstrados nas aulas

- **Aulas 13–14:** aplicação React + Vite, componentes modulares, props, children e layout responsivo.
- **Aulas 15–16:** listas com map() e chaves estáveis, propriedades e estado compartilhado para atualizar cadastros.
- **Aula 17:** formulários controlados, validação básica e envio sem recarregar a página.
- **Aula 18:** useEffect e persistência local dos dados da demonstração.
- **Aula 19:** carregamento assíncrono local, estado de carregamento, erro e nova tentativa.
- **Aula 20:** etiquetas de status reutilizáveis com o componente StatusBadge.
- **Fluxo comercial por perfil:** acesso local demonstrativo, navegação específica para comprador/fornecedor, oportunidades por compatibilidade de termos e registros filtrados por empresa.

## Estrutura principal

~~~text
src/
├── components/
│   ├── pages/                 # Visão geral, demandas, fornecedores/oportunidades, propostas, pedidos, qualidade, rastreabilidade
│   ├── ActivityList.jsx
│   ├── Container.jsx
│   ├── EmptyState.jsx
│   ├── Footer.jsx
│   ├── GridContainer.jsx
│   ├── Header.jsx
│   ├── LoadingSpinner.jsx
│   ├── LoginPage.jsx          # Escolha de nome, perfil e empresa
│   ├── MetricCard.jsx
│   ├── OrderPipeline.jsx
│   ├── Sidebar.jsx
│   └── StatusBadge.jsx
├── data/
│   ├── demoData.js            # Cenário inicial de demonstração
│   └── suppliers.js           # Perfis e termos de capacidade fictícios
├── domain/                    # Ações, compatibilidade, escopo e formatação
├── hooks/
│   ├── useDemoSession.js      # Perfil de demonstração no localStorage
│   └── useSiviData.js         # Carregamento e persistência dos registros
├── services/siviApi.js        # Simulação local de carregamento assíncrono
├── App.jsx
├── App.css
└── index.css
public/assets/                 # Marca e mascote SIVI
~~~

## Executar localmente

Requer Node.js e npm.

~~~bash
npm install
npm run dev
~~~

Para gerar os arquivos de produção e verificar regras de estilo:

~~~bash
npm run build
npm run lint
~~~

Não são adicionadas dependências externas ao projeto.

## Fluxos do MVP acadêmico

- **Perfil da empresa** salva preferências da compradora ou capacidades do fornecedor. As coincidências exibem os termos cadastrados que aparecem no texto da demanda ou nas preferências de compra.
- **Esclarecimentos** mantém uma conversa por fornecedor e demanda. O fornecedor pergunta antes da criação do pedido, a compradora responde e ambos podem consultar o histórico.
- Em **Pedidos**, abra **Detalhe do pedido e do lote** para consultar o valor, as condições comerciais, as etapas e todas as inspeções. As empresas do pedido podem registrar documentos simulados com tipo, título e referência. Cada registro aparece na rastreabilidade.
- Em **Qualidade**, a compradora descreve o problema ao reprovar uma inspeção. No detalhe do lote, o fornecedor informa a ação corretiva e a compradora valida a resolução. Uma nova inspeção aprovada libera o lote para expedição.
- Para experimentar a correção, entre como **Indústria Aurora**, reprove a inspeção de **LT-014-A**, troque para **Usinagem Central** para responder e volte à compradora para validar. Use o mesmo navegador e endereço para manter os registros da demonstração.
