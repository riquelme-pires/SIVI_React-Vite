export const categories = [
  { id: 'transmissao', name: 'Transmissão' },
  { id: 'conexoes', name: 'Conexões' },
  { id: 'fixacao', name: 'Fixação' },
  { id: 'usinagem', name: 'Usinagem' },
  { id: 'hidraulica', name: 'Hidráulica' },
  { id: 'eletrica', name: 'Automação' },
]

export const products = [
  { id: 'acoplamento', product: 'Acoplamento elástico de garras', category: 'transmissao', specifications: 'Aço carbono · elemento elástico substituível para motores e redutores', supplier: 'Metalúrgica Horizonte', price: 169.9, stock: 48, min: 1, days: 2 },
  { id: 'valvula', product: 'Válvula borboleta DN 80', category: 'hidraulica', specifications: 'Ferro fundido · acionamento manual e vedação em EPDM', supplier: 'Fundição Norte', price: 389, stock: 24, min: 1, days: 4 },
  { id: 'sensor', product: 'Sensor indutivo de proximidade', category: 'eletrica', specifications: 'Aço e polímero · alimentação de 24 Vcc', supplier: 'Metalúrgica Horizonte', price: 129.9, stock: 78, min: 2, days: 2 },
  { id: 'coxim', product: 'Coxim antivibração para máquina', category: 'outros', specifications: 'Aço e borracha · base com prisioneiro M12', supplier: 'Usinagem Central', price: 66.8, stock: 86, min: 4, days: 3 },
  { id: 'fresa', product: 'Fresa de topo de metal duro', category: 'usinagem', specifications: 'Carboneto de tungstênio · quatro cortes, diâmetro de 10 mm', supplier: 'Usinagem Central', price: 184.5, stock: 36, min: 1, days: 2 },
  { id: 'parafuso', product: 'Parafuso sextavado inox M12', category: 'fixacao', specifications: 'Aço inox · rosca métrica M12 × 50', supplier: 'Metalúrgica Horizonte', price: 5.95, stock: 600, min: 20, days: 1 },
  { id: 'flange', product: 'Flange de aço carbono', category: 'conexoes', specifications: 'Aço ASTM A105 · flange forjado para tubulação industrial', supplier: 'Metalúrgica Horizonte', price: 186.5, stock: 64, min: 1, days: 3, photo: 'produto-flange-dn50' },
  { id: 'bucha', product: 'Bucha de bronze SAE 660', category: 'transmissao', specifications: 'Bronze SAE 660 · diâmetro interno de 45 mm', supplier: 'Fundição Norte', price: 76.5, stock: 120, min: 1, days: 3, photo: 'produto-bucha-bronze' },
  { id: 'eixo', product: 'Eixo usinado para redutor', category: 'usinagem', specifications: 'Aço SAE 1045 · tolerância h7 · comprimento de 420 mm', supplier: 'Usinagem Central', price: 412, stock: 36, min: 1, days: 5, photo: 'categoria-usinagem' },
]

export function availableUnits(item, orders) {
  return orders.reduce((remaining, order) => order.catalogItemId === item.id ? remaining - order.quantity : remaining, item.stock)
}
