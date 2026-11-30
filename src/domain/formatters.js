export function formatDate(value) {
  if (!value) return 'Sem data definida'
  const dateValue = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00' : value
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' }).format(date)
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value) || 0)
}

export function formatQuantity(quantity, unit) {
  return new Intl.NumberFormat('pt-BR').format(Number(quantity) || 0) + ' ' + unit
}

export function createOrderProgress(stage) {
  const steps = [
    'Aguardando programação',
    'Em produção',
    'Aguardando inspeção',
    'Liberado para expedição',
    'Em transporte',
    'Entregue',
  ]
  if (stage === 'Aguardando correção') return 2
  return Math.max(0, steps.indexOf(stage))
}

export function formatDateTime(value) {
  if (!value) return 'Data não informada'
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
}
