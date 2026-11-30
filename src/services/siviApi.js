import { cloneDemoData } from '../data/demoData.js'

export async function loadDemoData() {
  await new Promise((resolve) => globalThis.setTimeout(resolve, 360))
  return cloneDemoData()
}
