import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('renders the SIVI demo entry with buyer and supplier profiles', async () => {
  const vite = await createServer({
    configFile: './vite.config.js',
    server: { middlewareMode: true },
    appType: 'custom',
  })

  try {
    const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
    const markup = renderToStaticMarkup(React.createElement(App))

    assert.match(markup, /SISTEMA INTEGRADO DE VENDAS INDUSTRIAIS/)
    assert.match(markup, /Modo demo/)
    assert.match(markup, /Cadastre sua empresa/)
    assert.match(markup, /Cadastra-se como fornecedor/)
    assert.match(markup, /Cadastra-se como Empresa compradora/)
    assert.match(markup, /Entrar no SIVI/)
    assert.doesNotMatch(markup, /type="password"/)


    const { MetricCard } = await vite.ssrLoadModule('/src/components/MetricCard.jsx')
    const { ActivityList } = await vite.ssrLoadModule('/src/components/ActivityList.jsx')
    const zeroMetric = renderToStaticMarkup(React.createElement(MetricCard, {
      label: 'Inspeções pendentes',
      value: '0',
      detail: 'Nenhuma inspeção aguardando análise',
      status: 'Sem pendências',
    }))
    const emptyActivities = renderToStaticMarkup(React.createElement(ActivityList, { activities: [] }))

    assert.match(zeroMetric, /Sem pendências/)
    assert.match(emptyActivities, /Nenhuma atividade pendente/)
  } finally {
    await vite.close()
  }
})

test('renderiza perfil, conversa e detalhe do lote nos dois papéis', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { cloneDemoData } = await import('../src/data/demoData.js')
    const { askQuestion } = await import('../src/domain/clarifications.js')
    const { scopeSiviData } = await import('../src/domain/scopeSiviData.js')
    const { inspectLot, registerDocument } = await import('../src/domain/lotRecords.js')
    const { CompanyProfilePage } = await vite.ssrLoadModule('/src/components/pages/CompanyProfilePage.jsx')
    const { ClarificationsPage } = await vite.ssrLoadModule('/src/components/pages/ClarificationsPage.jsx')
    const { TraceabilityPage } = await vite.ssrLoadModule('/src/components/pages/TraceabilityPage.jsx')
    const buyer = { role: 'buyer', company: 'Indústria Aurora', displayName: 'Compras' }
    const supplier = { role: 'supplier', company: 'Usinagem Central', displayName: 'Engenharia' }
    let data = askQuestion(cloneDemoData(), supplier, 'dem-021', 'Qual é a revisão do desenho?')
    data = inspectLot(data, buyer, { orderId: 'order-014', result: 'Reprovado', measurement: '41 mm', note: 'Diâmetro excedente' })
    data = registerDocument(data, supplier, 'order-014', { type: 'Desenho', title: 'Desenho dimensional', reference: 'REV-C' })
    for (const session of [buyer, supplier]) {
      const props = { data: scopeSiviData(data, session), session }
      const render = (component, extra) => renderToStaticMarkup(React.createElement(component, { ...props, ...extra }))
      const profile = render(CompanyProfilePage)
      assert.match(profile, session === buyer ? /Materiais procurados/ : /Materiais fornecidos/)
      const conversation = render(ClarificationsPage, { demandId: 'dem-021' })
      assert.match(conversation, /Qual é a revisão do desenho/)
      assert.match(conversation, session === buyer ? /Publicar resposta/ : /Enviar pergunta/)
      const detail = render(TraceabilityPage, { detail: true, initialOrderId: 'order-014' })
      for (const label of ['LT-014-A', 'Resumo comercial', 'Desenho dimensional', 'REV-C', 'Diâmetro excedente', 'Registrar documento']) {
        assert.ok(detail.includes(label), label)
      }
      assert.equal(detail.includes('Enviar ação corretiva'), session === supplier)
      assert.ok(!detail.includes('LT-011-A'))
    }
  } finally {
    await vite.close()
  }
})
