import { availableUnits, products } from '../data/catalog.js'

const now = () => new Date().toISOString()
export const makeId = (kind) => kind + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7)

function nextCode(items, prefix) {
  const year = new Date().getFullYear()
  const expression = new RegExp('^' + prefix + '-' + year + '-(\\d+)$')
  const max = items.reduce((highest, item) => {
    const match = item.code && item.code.match(expression)
    return match ? Math.max(highest, Number(match[1])) : highest
  }, 0)
  return prefix + '-' + year + '-' + String(max + 1).padStart(3, '0')
}

export function addTimelineEvent(order, title, detail, at = now()) {
  const event = { id: makeId('event'), title, detail, at }
  return { ...order, timeline: [...(order.timeline || []), event] }
}

export function createDemand(data, fields) {
  const demand = {
    id: makeId('demand'),
    code: nextCode(data.demands, 'DEM'),
    buyer: fields.buyer.trim(),
    product: fields.product.trim(),
    specifications: fields.specifications.trim(),
    quantity: Number(fields.quantity),
    unit: fields.unit,
    deadline: fields.deadline,
    status: 'Aberta',
    createdAt: now(),
  }
  return { ...data, demands: [demand, ...data.demands] }
}

export function createProposal(data, fields) {
  const demand = data.demands.find((item) => item.id === fields.demandId)
  if (!demand || demand.status === 'Pedido criado') return data

  const proposal = {
    id: makeId('proposal'),
    code: nextCode(data.proposals, 'PROP'),
    demandId: demand.id,
    supplier: fields.supplier.trim(),
    unitPrice: Number(fields.unitPrice),
    leadTimeDays: Number(fields.leadTimeDays),
    paymentTerms: fields.paymentTerms.trim(),
    validity: fields.validity,
    status: 'Recebida',
    createdAt: now(),
    note: fields.note.trim(),
  }

  return {
    ...data,
    proposals: [proposal, ...data.proposals],
    demands: data.demands.map((item) => (
      item.id === demand.id && item.status === 'Aberta'
        ? { ...item, status: 'Em cotação' }
        : item
    )),
  }
}

export function buyCatalogItem(data, session, itemId, quantity, orderId) {
  const item = products.find((product) => product.id === itemId)
  if (!item || session.role !== 'buyer' || !orderId || data.orders.some((order) => order.id === orderId)) return data
  if (!Number.isSafeInteger(quantity) || quantity < item.min || quantity > availableUnits(item, data.orders)) return data

  const createdAt = now()
  const delivery = new Date(createdAt)
  for (let days = 0; days < item.days;) {
    delivery.setDate(delivery.getDate() + 1)
    if (![0, 6].includes(delivery.getDay())) days++
  }
  const code = nextCode(data.orders, 'PED')
  const order = addTimelineEvent({
    id: orderId, code, catalogItemId: item.id, buyer: session.company, supplier: item.supplier,
    product: item.product, quantity, unit: 'un.', unitPrice: item.price, leadTimeDays: item.days,
    lot: 'LT-' + code.slice(-3) + '-A', stage: 'Aguardando programação', createdAt,
    expectedAt: [delivery.getFullYear(), String(delivery.getMonth() + 1).padStart(2, '0'), String(delivery.getDate()).padStart(2, '0')].join('-'),
  }, 'Compra pelo catálogo', session.company + ' confirmou a compra demonstrativa de ' + quantity + ' un. de ' + item.product + '.', createdAt)
  return { ...data, orders: [order, ...data.orders] }
}

export function acceptProposal(data, proposalId) {
  const proposal = data.proposals.find((item) => item.id === proposalId)
  if (!proposal || proposal.status !== 'Recebida') return data
  if (data.orders.some((order) => order.proposalId === proposalId)) return data

  const demand = data.demands.find((item) => item.id === proposal.demandId)
  if (!demand || demand.status === 'Pedido criado') return data

  const acceptedAt = now()
  const code = nextCode(data.orders, 'PED')
  const lot = 'LT-' + code.slice(-3) + '-A'
  const relatedProposals = data.proposals.filter((item) => item.demandId === demand.id)
  const timeline = [
    {
      id: makeId('event'),
      title: 'Demanda publicada',
      detail: demand.code + ' · ' + demand.product,
      at: demand.createdAt,
    },
    ...relatedProposals.map((item) => ({
      id: makeId('event'),
      title: 'Proposta recebida',
      detail: item.supplier + ' · ' + item.code,
      at: item.createdAt,
    })),
    {
      id: makeId('event'),
      title: 'Proposta aceita',
      detail: proposal.supplier + ' · condições registradas pela compradora',
      at: acceptedAt,
    },
    {
      id: makeId('event'),
      title: 'Pedido confirmado',
      detail: code + ' · lote ' + lot,
      at: acceptedAt,
    },
  ]

  const order = {
    id: makeId('order'),
    code,
    demandId: demand.id,
    proposalId: proposal.id,
    buyer: demand.buyer,
    supplier: proposal.supplier,
    product: demand.product,
    quantity: demand.quantity,
    unit: demand.unit,
    lot,
    stage: 'Aguardando programação',
    expectedAt: demand.deadline,
    createdAt: acceptedAt,
    timeline,
  }

  return {
    ...data,
    demands: data.demands.map((item) => (
      item.id === demand.id ? { ...item, status: 'Pedido criado' } : item
    )),
    proposals: data.proposals.map((item) => {
      if (item.demandId !== demand.id) return item
      return item.id === proposal.id
        ? { ...item, status: 'Aceita', acceptedAt }
        : { ...item, status: 'Não selecionada' }
    }),
    orders: [order, ...data.orders],
  }
}

const nextStageByCurrent = {
  'Aguardando programação': 'Em produção',
  'Em produção': 'Aguardando inspeção',
  'Aguardando correção': 'Em produção',
  'Liberado para expedição': 'Em transporte',
  'Em transporte': 'Entregue',
}

export function advanceOrderStage(data, orderId) {
  const current = data.orders.find((order) => order.id === orderId)
  const nextStage = current && nextStageByCurrent[current.stage]
  if (!nextStage) return data

  return {
    ...data,
    orders: data.orders.map((order) => {
      if (order.id !== orderId) return order
      return addTimelineEvent(
        { ...order, stage: nextStage },
        nextStage === 'Em produção' ? 'Produção atualizada' : 'Etapa do pedido atualizada',
        nextStage + ' · informação demonstrativa registrada pelo fornecedor',
      )
    }),
  }
}

export function confirmReceipt(data, session, orderId) {
  const order = data.orders.find((item) => item.id === orderId)
  if (!order || session.role !== 'buyer' || session.company !== order.buyer || order.stage !== 'Entregue' || order.receivedAt) return data

  const receivedAt = now()
  const received = addTimelineEvent({ ...order, receivedAt }, 'Recebimento confirmado',
    order.buyer + ' confirmou o recebimento integral do lote ' + order.lot + '.', receivedAt)
  return { ...data, orders: data.orders.map((item) => item.id === orderId ? received : item) }
}

export function recordInspection(data, fields) {
  const order = data.orders.find((item) => item.id === fields.orderId)
  if (!order || !['Aguardando inspeção', 'Aguardando correção'].includes(order.stage)) return data

  const result = fields.result
  if (!['Aprovado', 'Reprovado'].includes(result)) return data
  if (result === 'Aprovado' && order.issues?.some((issue) => issue.status !== 'Resolvida')) return data

  const pendingInspection = data.inspections.find((item) => item.orderId === order.id && item.result === 'Pendente')
  const inspection = pendingInspection
    ? {
        ...pendingInspection,
        result,
        measurement: fields.measurement.trim(),
        note: fields.note.trim(),
        createdAt: now(),
      }
    : {
        id: makeId('inspection'),
        code: nextCode(data.inspections, 'INS'),
        orderId: order.id,
        lot: order.lot,
        result,
        measurement: fields.measurement.trim(),
        note: fields.note.trim(),
        createdAt: now(),
      }
  const newStage = result === 'Aprovado' ? 'Liberado para expedição' : 'Aguardando correção'
  const title = result === 'Aprovado' ? 'Inspeção aprovada' : 'Inspeção requer correção'
  const detail = order.lot + ' · ' + inspection.measurement
  const inspections = pendingInspection
    ? data.inspections.map((item) => item.id === pendingInspection.id ? inspection : item)
    : [inspection, ...data.inspections]

  return {
    ...data,
    inspections,
    orders: data.orders.map((item) => (
      item.id === order.id ? addTimelineEvent({ ...item, stage: newStage }, title, detail) : item
    )),
  }
}

export function addSupplierResource(data, fields) {
  const temperature = Number(fields.temperature)
  const linkedOrder = data.orders.find((order) => order.id === fields.linkedOrderId)
  const resource = {
    id: makeId('resource'),
    supplier: linkedOrder ? linkedOrder.supplier : fields.supplier.trim(),
    name: fields.name.trim(),
    type: fields.type.trim(),
    temperature,
    rpm: Number(fields.rpm),
    status: temperature > 90 ? 'Crítico' : temperature > 80 ? 'Alerta' : 'Operacional',
    maintenanceCount: 0,
    linkedOrderId: linkedOrder ? linkedOrder.id : '',
    reportedAt: now(),
  }
  return {
    ...data,
    supplierResources: [resource, ...data.supplierResources],
    orders: linkedOrder
      ? data.orders.map((order) => (
          order.id === linkedOrder.id
            ? addTimelineEvent(order, 'Capacidade informada pelo fornecedor', resource.name + ' · ' + resource.type)
            : order
        ))
      : data.orders,
  }
}

export function recordResourceReview(data, resourceId) {
  const resource = data.supplierResources.find((item) => item.id === resourceId)
  if (!resource) return data
  const reviewedAt = now()

  return {
    ...data,
    supplierResources: data.supplierResources.map((item) => (
      item.id === resourceId
        ? { ...item, status: 'Em reavaliação', maintenanceCount: item.maintenanceCount + 1, reportedAt: reviewedAt }
        : item
    )),
    orders: resource.linkedOrderId
      ? data.orders.map((order) => (
          order.id === resource.linkedOrderId
            ? addTimelineEvent(order, 'Revisão de recurso informada', resource.name + ' · ' + resource.supplier)
            : order
        ))
      : data.orders,
  }
}
