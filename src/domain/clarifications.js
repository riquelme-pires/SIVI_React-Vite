import { scopeSiviData } from './scopeSiviData.js'
import { makeId } from './siviActions.js'

export function askQuestion(data, session, demandId, text, registrations) {
  const question = text.trim()
  if (session.role !== 'supplier' || !question) return data
  const visible = scopeSiviData(data, session, registrations).demands.find((item) => item.id === demandId)
  if (!visible || visible.status === 'Pedido criado') return data
  const entry = { id: makeId('question'), supplier: session.company, author: session.displayName, question, at: new Date().toISOString() }
  return { ...data, demands: data.demands.map((item) => item.id === demandId
    ? { ...item, questions: [...(item.questions || []), entry] } : item) }
}

export function answerQuestion(data, session, demandId, questionId, text) {
  const answer = text.trim()
  const demand = data.demands.find((item) => item.id === demandId && item.buyer === session.company)
  const question = demand?.questions?.find((item) => item.id === questionId)
  if (session.role !== 'buyer' || !answer || !question || question.answer) return data
  const updated = { ...question, answer, answeredBy: session.displayName, answeredAt: new Date().toISOString() }
  return { ...data, demands: data.demands.map((item) => item === demand
    ? { ...item, questions: item.questions.map((entry) => entry === question ? updated : entry) } : item) }
}
