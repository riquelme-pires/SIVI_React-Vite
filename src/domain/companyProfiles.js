import { demoSupplierProfiles } from '../data/suppliers.js'
import { normalizeMatchText } from './supplierMatching.js'

const supplierDefaults = {
  'Metalúrgica Horizonte': { sectors: 'Metalurgia', materials: 'Aço carbono, SAE 1045, Bronze', processes: 'Usinagem CNC, Torneamento' },
  'Fundição Norte': { sectors: 'Fundição', materials: 'Bronze SAE 660, Aço carbono', processes: 'Fundição' },
  'Usinagem Central': { sectors: 'Metalurgia', materials: 'Aço SAE 1045', processes: 'Usinagem, Torneamento' },
}

export function companyProfile(data, session) {
  const supplier = session.role === 'supplier' && demoSupplierProfiles.find((item) => item.company === session.company)
  const registration = data.registrations?.find(item => item.company === session.company && item.role === session.role)
  const saved = data.companyProfiles?.find((item) => item.company === session.company && item.role === session.role)
  return {
    sectors: '', materials: '', processes: '', certifications: '', regions: '', priorities: '', keywords: '',
    ...(supplier ? { ...supplierDefaults[supplier.company], regions: supplier.region, keywords: supplier.matchTerms.join(', ') } : {}),
    ...(registration ? { sectors: registration.sectors, regions: registration.regions, products: registration.products } : {}),
    ...saved,
  }
}

export function saveCompanyProfile(data, session, fields) {
  const keys = ['sectors', 'materials', 'processes', 'certifications', 'regions', session.role === 'supplier' ? 'keywords' : 'priorities']
  const values = Object.fromEntries(keys.map((key) => [key, String(fields[key] || '').trim()]))
  const others = (data.companyProfiles || []).filter((item) => item.company !== session.company || item.role !== session.role)
  return { ...data, companyProfiles: [...others, { ...values, company: session.company, role: session.role }] }
}

function terms(...values) {
  const distinct = new Map()
  for (const value of values.flatMap((text) => text.split(/[,;\n]/)).map((term) => term.trim()).filter(Boolean)) {
    distinct.set(normalizeMatchText(value), value)
  }
  return [...distinct.values()]
}

export function supplierDirectory(data) {
  const registered = (data.registrations || []).filter(item => item.role === 'supplier').map(item => ({
    id: 'registered-' + item.company, company: item.company, approved: false, description: item.products,
  }))
  return [...demoSupplierProfiles, ...registered].map((supplier) => {
    const profile = companyProfile(data, { company: supplier.company, role: 'supplier' })
    return {
      ...supplier,
      region: profile.regions,
      capabilities: terms(profile.products || '', profile.materials, profile.processes),
      matchTerms: terms(profile.products || '', profile.keywords, profile.materials, profile.processes, profile.sectors, profile.certifications, profile.regions),
    }
  })
}
