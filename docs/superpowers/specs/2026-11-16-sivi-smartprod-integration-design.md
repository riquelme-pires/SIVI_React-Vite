# SIVI SmartProd lessons integration — Design

## Intent

Turn the existing SIVI demonstration dashboard into an interactive front-end prototype that demonstrates SmartProd lessons 13–20 while keeping the TCC product centered on industrial B2B sales. The target is the existing React/Vite project at `C:\Users\Aluno\Desktop\SIVI - React_Vite`.

## Goals

- Make Visão geral, Demandas, Propostas, Pedidos, Qualidade, and Rastreabilidade functional views in the existing navigation.
- Demonstrate component composition, lists with stable keys and props, shared and local state, controlled forms, immutable updates, async loading/error/retry, `useEffect`, local persistence, and reusable status badges.
- Keep all records fictional and visibly marked as demonstration data. Persist only in this browser with `localStorage`; do not imply a real API or commercial transaction.
- Link demand, proposal, accepted order, supplier-reported execution stage, lot, quality inspection, and traceability in one connected demo flow.
- Place supplier equipment readings in the context of reported production capability and order/lot quality, not as an independent factory monitoring product.
- Use the supplied palette (`#000000`, `#233D4D`, `#FE7F2D`, `#EAECF0`) and the supplied fox assets with responsive layout.

## Non-goals and boundaries

No backend, authentication, real supplier/buyer permissions, external API, real IoT telemetry, generated QR verification, payment, or real marketplace transaction. The async service is explicitly a local mock for the lesson. Form submissions change only demo data stored in this browser. Supplier-reported production information remains attributed to the supplier.

## Approaches considered

1. **Extend the current SIVI menu into connected functional views (chosen):** fits the request, reuses the existing shell, and maps every lesson concept to demand-to-order work.
2. Put the SmartProd machine monitor in a separate module/page: simpler lesson demonstration, but splits the user journey and weakens the SIVI sales context.
3. Connect to a real or remote API: outside the available project scope and would require backend and account decisions; the lesson asks for a simulated API.

## Architecture

`App` owns active view and shared domain actions. A data hook loads demo seed data asynchronously or restores a saved browser snapshot, and persists subsequent changes. Focused page components render demand/proposal/order/quality/traceability workflows. Reusable `StatusBadge` and `LoadingSpinner` keep repeated presentation consistent. The overview derives its counts from the same shared data. A supplier resource record may be referenced in execution/quality details but is not represented as live telemetry.

## Visual direction

Use navy for navigation and structural emphasis, orange for primary actions and active states, black for key text, and light gray for the canvas; white cards and restrained semantic colors keep records readable. Use the fox head in the brand lockup, the full mascot in the overview, and the standing mascot in loading/empty feedback where it adds clarity.

## Acceptance criteria

- Every navigation item changes the visible page without a full-page reload.
- A new demand can be submitted; a proposal can be added and accepted; acceptance creates a linked order; order stage and lot quality can be updated; traceability reflects those linked events.
- Data survives reload in the same browser and is explicitly identified as a local demonstration.
- The app demonstrates async loading, an error/retry state, controlled form fields, lifted state, `.map()` with stable keys, local effect-based persistence/title update, and a reusable textual status badge.
- The app retains the SIVI industrial-sales vocabulary and responsive behavior and uses all supplied brand assets and exact palette values.

## Complemento: acesso demonstrativo e compatibilidade de fornecedores

A versão seguinte inclui uma entrada demonstrativa que deixa selecionar perfil de Comprador ou Fornecedor e uma empresa do cenário. Somente nome, perfil e empresa ficam em localStorage; senha não é solicitada nem armazenada. A interface adapta menu e ações ao perfil, sem alegar autenticação ou segurança reais.

A tela Fornecedores e compatibilidade completa o passo de match entre demanda e proposta. Compradores consultam fornecedores aprovados e termos de capacidade relacionados à demanda; fornecedores consultam oportunidades abertas compatíveis com seus termos cadastrados. A compatibilidade é uma regra local explicável por palavras-chave, sem IA ou consulta externa. Os papéis filtram os registros fictícios por empresa e escondem ações incompatíveis com o fluxo demonstrativo.
