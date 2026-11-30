import { TextEntry } from './TextEntry.jsx'
import { StatusBadge } from './StatusBadge.jsx'
import { formatDateTime } from '../domain/formatters.js'

export function LotQuality({ order, inspections, session, onOpen, onRespond, onResolve }) {
  const buyer = session.role === 'buyer'
  return <section className="panel form-panel">
    <div className="panel-heading"><h2>Inspeções e não conformidades</h2></div>
    {inspections.length ? <ul className="record-list">{inspections.map((inspection) => {
      const issue = order.issues?.find((item) => item.inspectionId === inspection.id)
      return <li className="record-card" key={inspection.id}>
        <div className="record-heading"><strong>{inspection.code}</strong><StatusBadge status={inspection.result} /></div>
        <p className="record-description">{inspection.measurement}</p>
        {inspection.note && inspection.note !== issue?.problem && <p>{inspection.note}</p>}
        <small>{formatDateTime(inspection.createdAt)}</small>
        {issue ? <div className="reply">
          <div className="record-heading"><h3>Não conformidade</h3><StatusBadge status={issue.status} /></div>
          <p>{issue.problem}</p>
          {issue.correction && <div><strong>Ação corretiva · {order.supplier}</strong><p>{issue.correction}</p><small>{formatDateTime(issue.respondedAt)}</small></div>}
          {issue.status === 'Aberta' && !buyer && <TextEntry label="Ação corretiva realizada" button="Enviar ação corretiva" onSave={(text) => onRespond(order.id, issue.id, text)} />}
          {issue.status === 'Aguardando validação' && buyer && <button className="button button-primary" onClick={() => onResolve(order.id, issue.id)}>Validar correção e resolver</button>}
          {issue.resolvedAt && <p>Resolução validada por {order.buyer} em {formatDateTime(issue.resolvedAt)}.</p>}
        </div> : inspection.result === 'Reprovado' && buyer &&
          <TextEntry label="Problema identificado" button="Abrir não conformidade" onSave={(text) => onOpen(inspection.id, text)} />}
      </li>
    })}</ul> : <p className="role-note-box">Nenhuma inspeção registrada neste lote.</p>}
  </section>
}
