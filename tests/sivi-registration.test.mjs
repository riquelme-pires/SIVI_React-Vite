import assert from 'node:assert/strict'
import test from 'node:test'
import { cloneDemoData } from '../src/data/demoData.js'
import { demoCompanies } from '../src/data/demoCompanies.js'
import { companyOptions, exampleCnpj, formatCnpj, loginCnpjError, persistRegistration, readRegistrations, stepErrors } from '../src/domain/companyRegistration.js'
import { companyProfile, supplierDirectory } from '../src/domain/companyProfiles.js'
import { scopeSiviData } from '../src/domain/scopeSiviData.js'
import { askQuestion } from '../src/domain/clarifications.js'

function memoryStorage() {
  const store = new Map()
  return { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) }
}
const supplier = { company: ' Fábrica Modelo ', contact: 'Ana', cnpj: '12.abc.345/01de-35', email: 'ana@example.com',
  products: 'Flange, bucha', sectors: 'Indústria', regions: 'Minas Gerais' }
const buyer = { company: 'Compras Modelo', contact: 'Lia', cnpj: '11.222.333/0001-81', products: 'Flange' }

test('o login exige o CNPJ da empresa selecionada, com ou sem pontuação', () => {
  const saved = persistRegistration(memoryStorage(), 'supplier', supplier).company
  assert.equal(loginCnpjError(supplier.cnpj, saved.cnpj), '')
  assert.equal(loginCnpjError('12abc34501de35', saved.cnpj), '')
  for (const input of ['', '1234', buyer.cnpj]) assert.ok(loginCnpjError(input, saved.cnpj))
  assert.ok(loginCnpjError(supplier.cnpj, undefined))
  assert.equal(new Set(demoCompanies.map(item => item.cnpj)).size, demoCompanies.length)
  for (const demo of demoCompanies) {
    assert.equal(loginCnpjError(formatCnpj(demo.cnpj), demo.cnpj), '')
    assert.ok(stepErrors('buyer', 0, { ...buyer, cnpj: demo.cnpj }, []).cnpj)
  }
})

test('cadastros locais reaparecem no perfil correspondente e preservam as empresas de exemplo', () => {
  const storage = memoryStorage()
  const first = persistRegistration(storage, 'supplier', supplier).company
  assert.equal(first.company, supplier.company.trim())
  assert.equal(formatCnpj(first.cnpj), '12.ABC.345/01DE-35')
  assert.equal(persistRegistration(storage, 'buyer', buyer).company.cnpj, '11222333000181')
  const records = readRegistrations(storage)
  const options = companyOptions(records)
  assert.ok(options.supplier.includes(first.company) && options.supplier.includes('Usinagem Central'))
  assert.ok(options.buyer.includes(buyer.company) && !options.buyer.includes(first.company))
  const data = cloneDemoData()
  const view = scopeSiviData(data, first, records)
  assert.equal(companyProfile(view, first).sectors, supplier.sectors)
  assert.ok(view.demands.length)
  assert.equal(askQuestion(data, first, view.demands[0].id, 'Qual o material?', records)
    .demands.find(item => item.id === view.demands[0].id).questions.at(-1).supplier, first.company)
  const buying = scopeSiviData(data, { role: 'buyer', company: buyer.company }, records)
  assert.equal(buying.demands.length, 0)
  assert.equal(buying.registrations.find(item => item.company === first.company).contact, undefined)
  assert.ok(supplierDirectory(buying).find(item => item.company === first.company).matchTerms.includes('Flange'))
})

test('campos inválidos, nomes e CNPJs duplicados não sobrescrevem o cadastro original', () => {
  const storage = memoryStorage()
  persistRegistration(storage, 'supplier', supplier)
  const snapshot = readRegistrations(storage)
  assert.ok(persistRegistration(storage, 'buyer', { ...buyer, cnpj: '12ABC34501DE35' }).errors.cnpj)
  assert.ok(persistRegistration(storage, 'buyer', { ...buyer, company: ' FABRICA   MODELO ' }).errors.company)
  assert.ok(persistRegistration(storage, 'buyer', { ...buyer, company: 'industria aurora' }).errors.company)
  assert.ok(persistRegistration(storage, 'buyer', { ...buyer, products: '  ' }).errors.products)
  for (const cnpj of ['12ABC34501DE34', '00.000.000/0000-00', '123']) {
    assert.ok(stepErrors('buyer', 0, { ...buyer, cnpj }, []).cnpj)
  }
  assert.equal(stepErrors('buyer', 0, { ...buyer, cnpj: exampleCnpj() }, []).cnpj, undefined)
  assert.deepEqual(readRegistrations(storage), snapshot)
  assert.throws(() => persistRegistration({ ...storage, setItem() { throw Error('quota') } }, 'buyer', buyer), /quota/)
  assert.deepEqual(readRegistrations(storage), snapshot)
})
