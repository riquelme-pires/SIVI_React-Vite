import { useEffect, useRef, useState } from 'react'
import { categories, products } from '../../data/catalog.js'
import { makeId } from '../../domain/siviActions.js'
import { formatCurrency } from '../../domain/formatters.js'
import { EmptyState } from '../EmptyState.jsx'
import './catalog.css'

const categoryName = (id) => categories.find((category) => category.id === id)?.name || 'Outros componentes'
const photo = (item) => '/assets/catalogo/' + (item.photo || 'produto-' + item.id) + '.webp'
const normalize = (value) => value.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const suggestions = ['Flange', 'Aço inox', 'Sensor', 'Fresa']

export function CatalogPage({ stock, orders, onBuy, onPrepareDemand, onNavigate }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [selection, setSelection] = useState(null)
  const [quantity, setQuantity] = useState('')
  const checkoutHeading = useRef(null)
  const resultsHeading = useRef(null)
  const opener = useRef(null)
  const item = selection?.item
  const order = selection && orders.find((entry) => entry.id === selection.orderId)
  const terms = normalize(search.trim()).split(/\s+/).filter(Boolean)
  const matches = products.filter((product) => {
    const description = normalize([product.product, product.specifications, product.supplier, categoryName(product.category)].join(' '))
    return (!category || product.category === category) && terms.every((term) => description.includes(term))
  })

  useEffect(() => {
    if (selection) checkoutHeading.current?.focus()
    else if (opener.current) document.getElementById(opener.current)?.focus()
  }, [selection, order?.id])

  function openProduct(product) {
    opener.current = 'piece-' + product.id
    setSelection({ item: product, orderId: makeId('order') })
    setQuantity(String(product.min))
  }

  function resetFilters() {
    setSearch('')
    setCategory('')
  }

  if (item) {
    const amount = Number(quantity)
    const valid = Number.isSafeInteger(amount) && amount >= item.min && amount <= stock[item.id]
    return (
      <section className="panel parts-checkout">
        <button className="quiet-button" type="button" onClick={() => setSelection(null)}>Voltar ao catálogo</button>
        <h1 ref={checkoutHeading} tabIndex="-1">{order ? 'Pedido registrado' : item.product}</h1>
        <img className="parts-image" src={photo(item)} alt="" />
        {order ? <>
          <p><strong>{order.code}</strong> · {item.product}</p>
          <p>{order.quantity} un. · {formatCurrency(order.quantity * order.unitPrice)} · {item.supplier}</p>
          <button className="button button-primary" type="button" onClick={() => onNavigate('detalhe', order.id)}>Ver pedido e lote</button>
        </> : <>
          <p>{item.specifications}</p>
          <p>{item.supplier} · {formatCurrency(item.price)} por unidade · prazo estimado de {item.days} dias úteis</p>
          <form onSubmit={(event) => {
            event.preventDefault()
            if (valid) onBuy(item.id, amount, selection.orderId)
          }}>
            <label className="field">Quantidade
              <input type="number" min={item.min} max={stock[item.id]} step="1" required value={quantity}
                onChange={(event) => setQuantity(event.target.value)} aria-describedby="stock-note" />
            </label>
            <p className="parts-stock" id="stock-note">Mínimo de {item.min} un. · {stock[item.id]} un. disponíveis</p>
            <strong aria-live="polite">Total dos produtos · {valid ? formatCurrency(item.price * amount) : '—'}</strong>
            <div className="form-actions">
              <button className="button button-primary" type="submit" disabled={!valid}>Confirmar compra demonstrativa</button>
              <button className="quiet-button" type="button" onClick={() => onPrepareDemand(item)}>Usar na demanda</button>
            </div>
          </form>
        </>}
      </section>
    )
  }

  return (
    <div className="parts-catalog">
      <header className="parts-hero">
        <h1>Encontre peças para sua indústria</h1>
        <p>Busque por peça, material ou fornecedor.</p>
        <form className="parts-search" role="search" onSubmit={(event) => { event.preventDefault(); resultsHeading.current?.focus() }}>
          <input type="search" aria-label="Buscar no catálogo" placeholder="Produto ou fornecedor" value={search} onChange={(event) => setSearch(event.target.value)} />
          <button className="button button-primary" type="submit">Buscar</button>
        </form>
        <div className="parts-suggestions" aria-label="Sugestões de busca">
          {suggestions.map((term) => <button key={term} type="button" onClick={() => { setSearch(term); setCategory(''); resultsHeading.current?.focus() }}>{term}</button>)}
        </div>
      </header>
      <section aria-labelledby="categories-heading">
        <div className="parts-section-heading"><h2 id="categories-heading">Categorias de peças</h2>
          <button className="quiet-button" type="button" onClick={() => { resetFilters(); resultsHeading.current?.focus() }}>Ver todas as peças</button>
        </div>
        <div className="parts-categories">{categories.map((group) => (
          <button className="parts-category" type="button" key={group.id} aria-pressed={category === group.id}
            onClick={() => { setCategory(category === group.id ? '' : group.id); setSearch(''); resultsHeading.current?.focus() }}>
            <img src={'/assets/catalogo/categoria-' + group.id + '.webp'} alt="" /><span>{group.name}</span>
          </button>
        ))}</div>
      </section>
      <section aria-labelledby="parts-results">
        <div className="parts-section-heading">
          <h2 id="parts-results" ref={resultsHeading} tabIndex="-1">{category ? categoryName(category) : search.trim() ? 'Resultados da busca' : 'Peças de reposição'}</h2>
          <span aria-live="polite">{matches.length} {matches.length === 1 ? 'peça' : 'peças'}</span>
        </div>
        {matches.length ? <ul className="parts-grid">{matches.map((product) => (
          <li className="parts-product" key={product.id}>
            <img className="parts-image" src={photo(product)} alt="" loading="lazy" />
            <div className="parts-product-body">
              <span className="section-kicker">{categoryName(product.category)}</span>
              <h3>{product.product}</h3><p>{product.specifications}</p>
              <div><strong>{product.supplier}</strong><p>{stock[product.id]} un. disponíveis · mín. {product.min} un.</p></div>
              <strong className="parts-price">{formatCurrency(product.price)} <small>/ un.</small></strong>
              <button className="button button-outline" type="button" id={'piece-' + product.id} aria-label={'Ver peça: ' + product.product}
                onClick={() => openProduct(product)}>Ver peça</button>
            </div>
          </li>
        ))}</ul> : <EmptyState title="Nenhuma peça encontrada" detail="Procure outro nome ou use Ver todas as peças para limpar os filtros." />}
      </section>
    </div>
  )
}
