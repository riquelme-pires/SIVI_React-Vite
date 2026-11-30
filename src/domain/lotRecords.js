import { addTimelineEvent, makeId, recordInspection } from './siviActions.js'

export const documentTypes = ['Certificado', 'Desenho', 'Comprovante']
export function inspectLot(data, session, fields) {
  const order = data.orders.find((item) => item.id === fields.orderId)
  if (session.role !== 'buyer' || order?.buyer !== session.company || !fields.measurement.trim()) return data
  if (fields.result === 'Reprovado' && !fields.note.trim()) return data
  const result = recordInspection(data, fields)
  if (result === data || fields.result !== 'Reprovado') return result
  const inspection = result.inspections.find((item) => item.orderId === order.id && !data.inspections.includes(item))
  return openIssue(result, session, inspection.id, fields.note)
}

function changeOrder(data, session, orderId, change) {
  const order = data.orders.find((item) => item.id === orderId)
  if (!order || !['supplier', 'buyer'].includes(session.role) || order[session.role] !== session.company) return data
  const updated = change(order)
  if (updated === order) return data
  return { ...data, orders: data.orders.map((item) => item === order ? updated : item) }
}

export function registerDocument(data, session, orderId, fields) {
  const title = fields.title.trim()
  const reference = fields.reference.trim()
  if (!title || !reference || !documentTypes.includes(fields.type)) return data
  return changeOrder(data, session, orderId, (order) => {
    const entry = { id: makeId('doc'), type: fields.type, title, reference, author: session.company, at: new Date().toISOString() }
    return addTimelineEvent({ ...order, documents: [...(order.documents || []), entry] },
      'Documento do lote registrado', [entry.type, title, reference, session.company].join(' · '))
  })
}

export function openIssue(data, session, inspectionId, text) {
  const problem = text.trim()
  const inspection = data.inspections.find((item) => item.id === inspectionId)
  if (session.role !== 'buyer' || !problem || inspection?.result !== 'Reprovado') return data
  return changeOrder(data, session, inspection.orderId, (order) => {
    const issues = order.issues || []
    if (issues.some((item) => item.inspectionId === inspectionId)) return order
    const issue = { id: makeId('nc'), inspectionId, problem, status: 'Aberta', at: new Date().toISOString() }
    return addTimelineEvent({ ...order, issues: [...issues, issue] }, 'Não conformidade aberta', inspection.code + ' · ' + problem)
  })
}

export function respondToIssue(data, session, orderId, issueId, text) {
  const correction = text.trim()
  if (session.role !== 'supplier' || !correction) return data
  return changeOrder(data, session, orderId, (order) => {
    const issue = order.issues?.find((item) => item.id === issueId && item.status === 'Aberta')
    if (!issue) return order
    const updated = { ...issue, correction, respondedAt: new Date().toISOString(), status: 'Aguardando validação' }
    return addTimelineEvent({ ...order, issues: order.issues.map((item) => item === issue ? updated : item) },
      'Ação corretiva informada', session.company + ' · ' + correction)
  })
}

export function resolveIssue(data, session, orderId, issueId) {
  if (session.role !== 'buyer') return data
  return changeOrder(data, session, orderId, (order) => {
    const issue = order.issues?.find((item) => item.id === issueId && item.status === 'Aguardando validação')
    if (!issue) return order
    const updated = { ...issue, status: 'Resolvida', resolvedAt: new Date().toISOString() }
    return addTimelineEvent({ ...order, issues: order.issues.map((item) => item === issue ? updated : item) },
      'Não conformidade resolvida', session.company + ' · ' + issue.problem)
  })
}
