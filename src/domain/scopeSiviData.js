import { supplierDirectory } from './companyProfiles.js'
import { findMatchingDemands } from './supplierMatching.js'

export function scopeSiviData(data, session, registrations = []) {
  if (!data || !session) return data

  if (session.role === 'buyer') {
    const demands = data.demands.filter((demand) => demand.buyer === session.company)
    const demandIds = new Set(demands.map((demand) => demand.id))
    const proposals = data.proposals.filter((proposal) => demandIds.has(proposal.demandId))
    const orders = data.orders.filter((order) => order.buyer === session.company)
    const orderIds = new Set(orders.map((order) => order.id))
    return {
      ...data,
      registrations: registrations.filter(item => item.company === session.company || item.role === 'supplier')
        .map(item => item.company === session.company ? item : {
          company: item.company, role: item.role, products: item.products, sectors: item.sectors, regions: item.regions,
        }),
      companyProfiles: (data.companyProfiles || []).filter((profile) => profile.role === 'supplier' || profile.company === session.company),
      demands,
      proposals,
      orders,
      inspections: data.inspections.filter((inspection) => orderIds.has(inspection.orderId)),
      supplierResources: data.supplierResources.filter((resource) => orderIds.has(resource.linkedOrderId)),
    }
  }

  const proposals = data.proposals.filter((proposal) => proposal.supplier === session.company)
  const orders = data.orders.filter((order) => order.supplier === session.company)
  const relatedDemandIds = new Set([
    ...proposals.map((proposal) => proposal.demandId),
    ...orders.map((order) => order.demandId),
  ])
  const ownRegistrations = registrations.filter(item => item.company === session.company && item.role === session.role)
  const profile = supplierDirectory({ ...data, registrations: ownRegistrations }).find((item) => item.company === session.company)
  const opportunities = profile ? findMatchingDemands(data.demands, profile).map((item) => item.demand) : []
  const opportunityIds = new Set(opportunities.map((demand) => demand.id))
  const demands = data.demands.filter((demand) => (
    relatedDemandIds.has(demand.id) || opportunityIds.has(demand.id) || demand.questions?.some((item) => item.supplier === session.company)
  )).map((demand) => ({ ...demand, questions: (demand.questions || []).filter((item) => item.supplier === session.company) }))
  const orderIds = new Set(orders.map((order) => order.id))

  return {
    ...data,
    registrations: ownRegistrations,
    companyProfiles: (data.companyProfiles || []).filter((profile) => profile.role === 'supplier' && profile.company === session.company),
    demands,
    proposals,
    orders,
    inspections: data.inspections.filter((inspection) => orderIds.has(inspection.orderId)),
    supplierResources: data.supplierResources.filter((resource) => resource.supplier === session.company),
  }
}
