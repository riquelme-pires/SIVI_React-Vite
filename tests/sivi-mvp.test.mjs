import assert from 'node:assert/strict'
import test from 'node:test'
import { cloneDemoData } from '../src/data/demoData.js'
import { askQuestion, answerQuestion } from '../src/domain/clarifications.js'
import { companyProfile, saveCompanyProfile, supplierDirectory } from '../src/domain/companyProfiles.js'
import { scopeSiviData } from '../src/domain/scopeSiviData.js'
import { matchDemandToSupplier } from '../src/domain/supplierMatching.js'
import { inspectLot, openIssue, registerDocument, resolveIssue, respondToIssue } from '../src/domain/lotRecords.js'

const buyer = { company: 'Indústria Aurora', role: 'buyer', displayName: 'Compras' }
const supplier = { company: 'Usinagem Central', role: 'supplier', displayName: 'Operações' }
const stranger = { ...buyer, company: 'Mecânica Vale' }
const competitor = { ...supplier, company: 'Fundição Norte' }
const orderOf = (data) => data.orders.find((order) => order.id === 'order-014')

test('perfis alteram as correspondências e preservam os dados anteriores ao MVP', () => {
  const before = cloneDemoData()
  before.demands.unshift({ id: 'custom', product: 'Peça de titânio', specifications: '', status: 'Aberta', buyer: buyer.company })
  const hasOpportunity = (data) => scopeSiviData(data, supplier).demands.some((item) => item.id === 'custom')
  assert.equal(hasOpportunity(before), false)
  let data = saveCompanyProfile(before, supplier, { materials: 'Titânio' })
  data = saveCompanyProfile(data, buyer, { materials: 'Bronze', priorities: 'Entrega parcial' })
  assert.equal(hasOpportunity(data), true)
  assert.deepEqual(data.orders, before.orders)
  assert.equal(companyProfile(data, buyer).priorities, 'Entrega parcial')
  const profile = supplierDirectory(data).find((item) => item.company === supplier.company)
  assert.deepEqual(matchDemandToSupplier(data.demands[0], profile).matchedTerms, ['Titânio'])
  data = saveCompanyProfile(data, supplier, { materials: 'Alumínio' })
  assert.equal(hasOpportunity(data), false)
  assert.equal(data.companyProfiles.length, 2)
})

test('a conversa permanece com seus participantes após o fechamento da demanda', () => {
  let data = askQuestion(cloneDemoData(), supplier, 'dem-021', 'Qual a revisão do desenho?')
  const visible = (session) => scopeSiviData(data, session).demands.find((item) => item.id === 'dem-021')
  const [{ id }] = visible(buyer).questions
  assert.deepEqual(visible(competitor).questions, [])
  assert.equal(answerQuestion(data, stranger, 'dem-021', id, 'Incorreta'), data)
  data = answerQuestion(data, buyer, 'dem-021', id, 'Revisão 03')
  assert.equal(answerQuestion(data, buyer, 'dem-021', id, 'Outra resposta'), data)
  data = { ...data, demands: data.demands.map((item) => item.id === 'dem-021' ? { ...item, status: 'Pedido criado' } : item) }
  assert.equal(visible(supplier).questions[0].answer, 'Revisão 03')
  assert.equal(askQuestion(data, supplier, 'dem-021', 'Nova?'), data)
  assert.equal(visible(stranger), undefined)
})

test('reprovação, ação corretiva, validação e reinspeção respeitam os papéis', () => {
  const original = cloneDemoData()
  const fields = { orderId: 'order-014', result: 'Reprovado', note: 'Dimensão acima do limite', measurement: '41 mm' }
  assert.equal(inspectLot(original, stranger, fields), original)
  assert.equal(inspectLot(original, buyer, { ...fields, note: ' ' }), original)
  let data = inspectLot(original, buyer, fields)
  const [issue] = orderOf(data).issues
  assert.equal(issue.inspectionId, 'insp-014')
  assert.equal(openIssue(data, buyer, 'insp-014', 'Duplicada'), data)
  assert.equal(respondToIssue(data, competitor, 'order-014', issue.id, 'Usinado'), data)
  assert.equal(resolveIssue(data, buyer, 'order-014', issue.id), data)
  const approve = { ...fields, result: 'Aprovado', note: '', measurement: '40 mm' }
  assert.equal(inspectLot(data, buyer, approve), data)
  data = respondToIssue(data, supplier, 'order-014', issue.id, 'Peça retrabalhada')
  assert.equal(orderOf(data).issues[0].status, 'Aguardando validação')
  assert.equal(resolveIssue(data, supplier, 'order-014', issue.id), data)
  data = resolveIssue(data, buyer, 'order-014', issue.id)
  assert.equal(orderOf(data).stage, 'Aguardando correção')
  data = inspectLot(data, buyer, approve)
  assert.equal(orderOf(data).stage, 'Liberado para expedição')
  assert.equal(orderOf(data).issues[0].status, 'Resolvida')
  assert.equal(data.inspections.filter((item) => item.orderId === 'order-014').length, 2)
})

test('documentos e histórico ficam restritos ao pedido e ao lote escolhido', () => {
  const original = cloneDemoData()
  const fields = { type: 'Desenho', title: 'Eixo do redutor', reference: 'REV-03' }
  assert.equal(registerDocument(original, stranger, 'order-014', fields), original)
  let data = registerDocument(original, supplier, 'order-014', fields)
  data = registerDocument(data, buyer, 'order-014', { ...fields, type: 'Comprovante' })
  assert.equal(orderOf(data).documents.length, 2)
  assert.match(orderOf(data).timeline.at(-1).detail, /REV-03/)
  assert.equal(scopeSiviData(data, competitor).orders.some((item) => item.id === 'order-014'), false)
  assert.deepEqual(orderOf(scopeSiviData(data, buyer)).documents, orderOf(scopeSiviData(data, supplier)).documents)
})
