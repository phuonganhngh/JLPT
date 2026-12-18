import { escape } from './markup.js'

export const structureMapWidth = 360
const relationLabels = {
  dependency: '係り受け', reference: '指示', condition: '条件', parallel: '並列',
  modality: 'モダリティの範囲', sequence: '行動の順序',
}

export function edgePoints(edge, nodes) {
  function port(node, side) {
    const x = node.x + node.width / 2
    const y = node.y + node.height / 2
    switch (side) {
      case 'left': return { x: node.x, y }
      case 'right': return { x: node.x + node.width, y }
      case 'top': return { x, y: node.y }
      case 'bottom': return { x, y: node.y + node.height }
    }
  }
  return [port(nodes.get(edge.from), edge.fromSide), ...edge.via, port(nodes.get(edge.to), edge.toSide)]
}

export function renderStructureMap(map) {
  const nodes = new Map(map.nodes.map(node => [node.id, node]))
  const kinds = [...new Set(map.edges.map(edge => edge.kind))]
  const description = map.edges.map(edge =>
    `${nodes.get(edge.from).text} → ${nodes.get(edge.to).text}（${relationLabels[edge.kind]}）`).join('。')
  return `<figure class="dt-structure-map">
    <svg viewBox="0 0 ${structureMapWidth} ${map.height}" width="${structureMapWidth}" height="${map.height}"
      role="img" lang="ja" aria-labelledby="dt-map-label dt-map-description">
      <title id="dt-map-label">係り受け・構造マップ</title>
      <desc id="dt-map-description">${escape(description)}</desc>
      <defs><marker id="dt-map-arrow" markerWidth="7" markerHeight="7" refX="7" refY="3.5"
        orient="auto"><path d="M0 0 L7 3.5 L0 7" fill="none" stroke="currentColor" /></marker></defs>
      ${map.edges.map(edge => `<polyline class="dt-map-edge" data-relation="${edge.kind}"
        points="${edgePoints(edge,nodes).map(({x,y})=>`${x},${y}`).join(' ')}" marker-end="url(#dt-map-arrow)" />`).join('')}
      ${map.nodes.map(node => `<foreignObject x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}">
        <div xmlns="http://www.w3.org/1999/xhtml" class="dt-map-node" lang="ja">${escape(node.text)}</div>
      </foreignObject>`).join('')}
    </svg>
    <figcaption>${kinds.map(kind => `<span><i data-relation="${kind}" aria-hidden="true"></i>${relationLabels[kind]}</span>`).join('')}</figcaption>
  </figure>`
}
