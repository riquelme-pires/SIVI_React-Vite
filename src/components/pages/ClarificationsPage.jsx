import { PageHeading } from '../PageHeading.jsx'
import { EmptyState } from '../EmptyState.jsx'
import { TextEntry } from '../TextEntry.jsx'
import { formatDateTime } from '../../domain/formatters.js'

export function ClarificationsPage({ data, session, demandId, onSelect, onAsk, onAnswer }) {
  const demand = data.demands.find((item) => item.id === demandId)
    || data.demands.find((item) => item.status !== 'Pedido criado') || data.demands[0]
  const supplier = session.role === 'supplier'
  return <>
    <PageHeading eyebrow="DEMANDAS" title="Esclarecimentos da demanda" description="Cada conversa reúne a compradora e o fornecedor que enviou a pergunta." />
    {!demand ? <EmptyState title="Nenhuma demanda disponível" detail="As conversas aparecem nas demandas vinculadas à sua empresa." /> :
      <section className="panel form-panel" key={demand.id}>
        <label className="field">Demanda
          <select value={demand.id} onChange={(event) => onSelect(event.target.value)}>
            {data.demands.map((item) => <option key={item.id} value={item.id}>{item.code} · {item.product}</option>)}
          </select>
        </label>
        <div className="record-card"><strong>{demand.product}</strong><p className="record-description">{demand.specifications}</p>
          <div className="record-meta"><span>{demand.buyer}</span><span>{demand.status}</span></div></div>
        {supplier && demand.status !== 'Pedido criado' &&
          <TextEntry label="Sua pergunta à compradora" button="Enviar pergunta" onSave={(text) => onAsk(demand.id, text)} />}
        <div className="panel-heading"><h2>Histórico de perguntas e respostas</h2></div>
        {demand.questions?.length ? <ol className="record-list">
          {demand.questions.map((item) => <li className="record-card conversation" key={item.id}>
            <div className="record-meta"><strong>{item.supplier}</strong><span>{item.author} · {formatDateTime(item.at)}</span></div>
            <p>{item.question}</p>
            {item.answer ? <div className="reply"><div className="record-meta"><strong>{demand.buyer}</strong><span>{item.answeredBy} · {formatDateTime(item.answeredAt)}</span></div><p>{item.answer}</p></div>
              : supplier ? <small>Aguardando resposta da compradora.</small>
              : <TextEntry label="Resposta da compradora" button="Publicar resposta" onSave={(text) => onAnswer(demand.id, item.id, text)} />}
          </li>)}
        </ol> : <p className="role-note-box">Nenhuma pergunta registrada nesta demanda.</p>}
      </section>}
  </>
}
