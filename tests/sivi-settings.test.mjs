import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { readAppearance } from '../src/hooks/useAppearance.js'
import { loadVLibras } from '../src/services/vlibras.js'

test('preferências aceitam os três temas e recuperam o padrão em armazenamento inválido', () => {
  try {
    for (const theme of ['light', 'dark', 'system']) {
      globalThis.window = { localStorage: { getItem: () => JSON.stringify({ theme, reduceMotion: true }) } }
      assert.deepEqual(readAppearance(), { theme, reduceMotion: true, colorBlindMode: false })
      window.localStorage.getItem = () => JSON.stringify({ theme, reduceMotion: true, colorBlindMode: true })
      assert.deepEqual(readAppearance(), { theme, reduceMotion: true, colorBlindMode: true })
    }
    window.localStorage.getItem = () => '{'
    assert.deepEqual(readAppearance(), { theme: 'light', reduceMotion: false, colorBlindMode: false })
    window.localStorage.getItem = () => '{"theme":"invalid","reduceMotion":"false"}'
    assert.deepEqual(readAppearance(), { theme: 'light', reduceMotion: false, colorBlindMode: false })
  } finally { delete globalThis.window }
})

test('configurações disponíveis nos dois perfis com os dados da conta e os controles acessíveis', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
  try {
    const { SettingsPage } = await server.ssrLoadModule('/src/components/pages/SettingsPage.jsx')
    const { Sidebar } = await server.ssrLoadModule('/src/components/Sidebar.jsx')
    for (const [role, company] of [['buyer', 'Indústria Aurora'], ['supplier', 'Fundição Norte']]) {
      const session = { displayName: 'Ari', role, company }
      const sidebar = renderToStaticMarkup(createElement(Sidebar, { session, activeItem: 'configuracoes' }))
      const [groups, settings] = sidebar.split('class="nav-group nav-settings"')
      assert.ok(!groups.includes('Configurações'))
      assert.match(settings, /aria-current="page".*<span>Configurações<\/span>/s)
      assert.equal((sidebar.match(/class="menu-icon"/g) || []).length, (sidebar.match(/<button/g) || []).length)
      const page = renderToStaticMarkup(createElement(SettingsPage, {
        session, appearance: { theme: 'dark', reduceMotion: true, colorBlindMode: true }, librasStatus: 'error',
      }))
      assert.match(page, /value="Ari"/)
      assert.ok(page.includes('selected="">' + company))
      assert.match(page, /checked="" value="dark"/)
      assert.match(page, /Modo para daltonismo/)
      assert.match(page, /aria-label="Exemplos de status"/)
      assert.match(page, /Tentar carregar novamente/)
    }
  } finally { await server.close() }
})

test('VLibras usa um carregamento por vez e permite nova tentativa após erro de rede', async () => {
  const scripts = []
  let current
  globalThis.document = {
    querySelector: () => current,
    createElement() {
      const element = new EventTarget()
      element.dataset = {}
      element.remove = () => { current = null }
      return element
    },
    body: { appendChild(element) { current = element; scripts.push(element) } },
  }
  globalThis.window = { setInterval, clearInterval, setTimeout, clearTimeout }
  try {
    const initial = loadVLibras()
    assert.equal(loadVLibras(), initial)
    assert.equal(current.src, 'https://vlibras.gov.br/app/vlibras-plugin.js')
    current.dispatchEvent(new Event('error'))
    await assert.rejects(initial)
    assert.equal(current, null)
    const retry = loadVLibras()
    window.VLibrasWidget = { initBtn: { isConnected: true } }
    await retry
    await loadVLibras()
    assert.equal(scripts.length, 2)
  } finally {
    delete globalThis.document
    delete globalThis.window
  }
})
