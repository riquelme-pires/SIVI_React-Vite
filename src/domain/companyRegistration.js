import { companiesByRole, demoCompanies } from '../data/demoCompanies.js'
import { normalizeMatchText } from './supplierMatching.js'

export const COMPANY_REGISTRY_KEY = 'sivi-companies-v1'

export function companyOptions(registrations) {
  return Object.fromEntries(Object.entries(companiesByRole).map(([role, names]) => [
    role, [...registrations.filter(item => item.role === role).map(item => item.company), ...names],
  ]))
}

function cleanCnpj(value) {
  return value.trim().replace(/[./-]/g, '').toUpperCase()
}

export function formatCnpj(value) {
  return cleanCnpj(value).replace(/^([0-9A-Z]{2})([0-9A-Z]{3})([0-9A-Z]{3})([0-9A-Z]{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}

function completeCnpj(base) {
  let id = base
  for (const length of [12, 13]) {
    let sum = 0
    for (let index = 0; index < length; index++) {
      const weight = 2 + (length - 1 - index) % 8
      sum += (id.charCodeAt(index) - 48) * weight
    }
    const remainder = sum % 11
    const digit = remainder < 2 ? 0 : 11 - remainder
    id += digit
  }
  return id
}

function validCnpj(value) {
  const id = cleanCnpj(value)
  return /^[A-Z0-9]{12}\d{2}$/.test(id) && !/^(\d)\1{13}$/.test(id) && completeCnpj(id.slice(0, 12)) === id
}

export function exampleCnpj() {
  const root = String(Math.floor(Math.random() * 100000000)).padStart(8, '0')
  return formatCnpj(completeCnpj(root + '0001'))
}

export function loginCnpjError(value, expected) {
  if (!value.trim()) return 'Informe o CNPJ da empresa.'
  if (!validCnpj(value)) return 'Confira o CNPJ e seus dois dígitos finais.'
  if (!expected || cleanCnpj(value) !== cleanCnpj(expected)) return 'O CNPJ informado não corresponde à empresa selecionada.'
  return ''
}

export function registrationFields(role) {
  const buyer = role === 'buyer'
  return [
    [
      { name: 'company', label: 'Nome da empresa', autoComplete: 'organization', max: 100, required: true },
      { name: 'cnpj', label: 'CNPJ', placeholder: 'Ex.: 12.ABC.345/01DE-35', max: 18, required: true },
      { name: 'contact', label: 'Nome do responsável', autoComplete: 'name', max: 60, required: true },
      { name: 'email', label: 'E-mail de contato', autoComplete: 'email', type: 'email', max: 120 },
    ],
    [
      { name: 'products', label: buyer ? 'Produtos que procura' : 'Produtos que fabrica ou fornece', placeholder: buyer ? 'Ex.: flanges, eixos usinados' : 'Ex.: buchas de bronze, flanges', max: 300, required: true },
      { name: 'sectors', label: buyer ? 'Setores de interesse' : 'Setores atendidos', max: 180 },
      { name: 'regions', label: buyer ? 'Regiões de compra' : 'Regiões de atendimento', max: 180 },
    ],
  ]
}

function companyKey(name) {
  return normalizeMatchText(name.trim().replace(/\s+/g, ' '))
}

export function stepErrors(role, step, draft, registrations) {
  const errors = {}
  for (const field of registrationFields(role)[step]) {
    const value = (draft[field.name] || '').trim()
    if (field.required && !value) errors[field.name] = 'Preencha este campo.'
    else if (value.length > field.max) errors[field.name] = 'Use até ' + field.max + ' caracteres.'
    else if (field.name === 'cnpj') {
      if (!validCnpj(value)) errors.cnpj = 'Confira o CNPJ e seus dois dígitos finais.'
      else if ([...demoCompanies, ...registrations].some(item => item.cnpj === cleanCnpj(value))) errors.cnpj = 'Este CNPJ já está cadastrado. Use a opção de entrar.'
    } else if (field.name === 'company' && Object.values(companyOptions(registrations)).flat().some(name => companyKey(name) === companyKey(value))) {
      errors.company = 'Já existe uma empresa com esse nome. Confira o nome ou entre pelo cadastro existente.'
    } else if (field.name === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.email = 'Informe um e-mail no formato nome@empresa.com.'
    }
  }
  return errors
}

export function readRegistrations(storage) {
  const raw = storage.getItem(COMPANY_REGISTRY_KEY)
  if (raw === null) return []
  const records = JSON.parse(raw)
  if (!Array.isArray(records) || !records.every(record => record && ['buyer', 'supplier'].includes(record.role)
    && registrationFields(record.role).flat().every(field => typeof record[field.name] === 'string'))) {
    throw new Error('Cadastro local ilegível.')
  }
  return records
}

export function persistRegistration(storage, role, draft) {
  const records = readRegistrations(storage)
  for (const step of [0, 1]) {
    const errors = stepErrors(role, step, draft, records)
    if (Object.keys(errors).length) return { step, errors }
  }
  const fields = Object.fromEntries(registrationFields(role).flat().map(({ name }) => [name, (draft[name] || '').trim()]))
  const company = { ...fields, role, cnpj: cleanCnpj(fields.cnpj) }
  const registrations = [...records, company]
  storage.setItem(COMPANY_REGISTRY_KEY, JSON.stringify(registrations))
  return { company, registrations }
}
