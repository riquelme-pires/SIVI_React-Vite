const pluginUrl = 'https://vlibras.gov.br/app/vlibras-plugin.js'
let pendingLoad

// The official widget initializes itself and exposes its launcher as initBtn.
export function loadVLibras() {
  if (window.VLibrasWidget?.initBtn?.isConnected) return Promise.resolve()
  if (pendingLoad) return pendingLoad

  pendingLoad = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-sivi-vlibras]')
    const script = existing || document.createElement('script')
    let interval
    const timeout = window.setTimeout(fail, 20000)
    function finish() {
      window.clearTimeout(timeout)
      window.clearInterval(interval)
      script.removeEventListener('error', fail)
    }
    function fail() {
      finish()
      script.remove()
      reject(new Error('Não foi possível carregar o VLibras. Verifique a conexão e tente novamente.'))
    }
    function checkLauncher() {
      if (window.VLibrasWidget?.initBtn?.isConnected) {
        finish()
        resolve()
      }
    }
    interval = window.setInterval(checkLauncher, 200)
    script.addEventListener('error', fail, { once: true })
    if (!existing) {
      script.dataset.siviVlibras = ''
      script.src = pluginUrl
      script.async = true
      document.body.appendChild(script)
    }
  }).finally(() => { pendingLoad = undefined })
  return pendingLoad
}
