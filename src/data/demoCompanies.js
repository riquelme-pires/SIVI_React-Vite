export const demoCompanies = [
  { role: 'buyer', company: 'Indústria Aurora', cnpj: '85000001000199' },
  { role: 'buyer', company: 'Mecânica Vale', cnpj: '85000002000133' },
  { role: 'supplier', company: 'Metalúrgica Horizonte', cnpj: '85000003000188' },
  { role: 'supplier', company: 'Fundição Norte', cnpj: '85000004000122' },
  { role: 'supplier', company: 'Usinagem Central', cnpj: '85000005000177' },
]

export const companiesByRole = Object.fromEntries(['buyer', 'supplier'].map(role => [
  role, demoCompanies.filter(item => item.role === role).map(item => item.company),
]))
