import { demoSupplierProfiles } from '../data/suppliers.js'

export function normalizeMatchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
}

export function findSupplierProfile(company) {
  return demoSupplierProfiles.find((supplier) => supplier.company === company)
}

export function matchDemandToSupplier(demand, supplier) {
  if (!demand || !supplier) return { matched: false, matchedTerms: [], matchCount: 0 }
  const demandText = normalizeMatchText([demand.product, demand.specifications].join(' '))
  const matchedTerms = supplier.matchTerms.filter((term) => demandText.includes(normalizeMatchText(term)))
  return { matched: matchedTerms.length > 0, matchedTerms, matchCount: matchedTerms.length }
}

export function findMatchingSuppliers(demand, suppliers = demoSupplierProfiles) {
  return suppliers
    .map((supplier) => ({ supplier, ...matchDemandToSupplier(demand, supplier) }))
    .sort((a, b) => b.matchCount - a.matchCount || a.supplier.company.localeCompare(b.supplier.company, 'pt-BR'))
}

export function findMatchingDemands(demands, supplier) {
  return demands
    .filter((demand) => demand.status !== 'Pedido criado')
    .map((demand) => ({ demand, ...matchDemandToSupplier(demand, supplier) }))
    .filter((item) => item.matched)
    .sort((a, b) => b.matchCount - a.matchCount)
}
