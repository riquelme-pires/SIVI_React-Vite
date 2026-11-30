const toneByStatus = {
  Operacional: 'success',
  Aprovado: 'success',
  Entregue: 'success',
  'Liberado para expedição': 'success',
  Resolvida: 'success',
  'Aguardando validação': 'warning',
  Recebida: 'neutral',
  Aberta: 'neutral',
  'Em cotação': 'info',
  'Em produção': 'info',
  'Em reavaliação': 'info',
  'Aguardando programação': 'info',
  'Aguardando inspeção': 'warning',
  Pendente: 'warning',
  Alerta: 'warning',
  'Aguardando correção': 'danger',
  Crítico: 'danger',
  Reprovado: 'danger',
  Atrasada: 'danger',
  Aceita: 'success',
  'Pedido criado': 'success',
  'Em transporte': 'info',
  'Não selecionada': 'neutral',
}

export function StatusBadge({ status, tone }) {
  const resolvedTone = tone || toneByStatus[status] || 'neutral'
  return <span className={'status-badge status-' + resolvedTone}>{status}</span>
}
