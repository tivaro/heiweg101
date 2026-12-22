import * as THREE from 'three'

// Both views use the same piecewise linear motion recorded with the assembled meshes.
export function panelOffset(info, distance) {
  if (!info?.path) return (info?.dir || [0, 0, 0]).map(value => value * distance)
  const path = info.path
  const i = path.findIndex(point => point[0] >= distance)
  if (i < 0) return path.at(-1).slice(1)
  if (i === 0) return path[0].slice(1)
  const a = path[i - 1], b = path[i]
  const fraction = (distance - a[0]) / (b[0] - a[0])
  return [1, 2, 3].map(axis => a[axis] + fraction * (b[axis] - a[axis]))
}

// Each instance is one deposited move, with Bambu's centerline, width and height.
// The flattened bead is an approximation; gaps in the paths remain gaps here.
function beadMaterial(color, layerMinimum) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.7 })
  material.onBeforeCompile = shader => {
    shader.uniforms.sliceLayerMinimum = layerMinimum
    shader.vertexShader = `attribute vec4 path;\nattribute vec4 bead;\nattribute vec2 cap;\nvarying float sliceLayer;\n${shader.vertexShader}`
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        `
      vec2 delta = path.zw - path.xy;
      float pathLength = length(delta);
      vec2 direction = delta / pathLength;
      vec2 perpendicular = vec2(-direction.y, direction.x);
      vec3 objectNormal = vec3(perpendicular * normal.x + direction * normal.y, normal.z);
    `,
      )
      .replace(
        '#include <begin_vertex>',
        `
      float radius = max(0.0, bead.y - bead.z) * 0.5 + sqrt(max(0.0, 1.0 - position.z * position.z)) * min(bead.y, bead.z) * 0.5;
      vec3 transformed = vec3((path.xy + path.zw) * 0.5 + direction * (position.y * pathLength + cap.y * radius) + perpendicular * cap.x * radius, bead.x + position.z * bead.z * 0.5);
      sliceLayer = bead.w;
    `,
      )
    shader.fragmentShader = `uniform float sliceLayerMinimum;\nvarying float sliceLayer;\n${shader.fragmentShader}`
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif (sliceLayer < sliceLayerMinimum) discard;',
    )
  }
  return material
}

function beadTemplate() {
  const outline = []
  for (const [end, start] of [
    [0.5, -Math.PI / 2],
    [-0.5, Math.PI / 2],
  ]) {
    for (let index = 0; index <= 4; index++) {
      const angle = start + (index * Math.PI) / 4
      outline.push([end, Math.sin(angle), Math.cos(angle)])
    }
  }
  const positions = [],
    normals = [],
    caps = []
  function vertex(index, z) {
    const [end, across, along] = outline[index]
    positions.push(0, end, z)
    const side = Math.sqrt(1 - z * z)
    normals.push(across * side, along * side, z)
    caps.push(across, along)
  }
  for (let a = 0; a < outline.length; a++) {
    const b = (a + 1) % outline.length
    for (const low of [-1, 0]) {
      const high = low + 1
      vertex(a, low)
      vertex(a, high)
      vertex(b, low)
      vertex(b, low)
      vertex(a, high)
      vertex(b, high)
    }
    for (const z of [-1, 1]) {
      positions.push(0, 0, z)
      normals.push(0, 0, z)
      caps.push(0, 0)
      vertex(z > 0 ? b : a, z)
      vertex(z > 0 ? a : b, z)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('cap', new THREE.Float32BufferAttribute(caps, 2))
  return geometry
}

async function checkedFetch(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return response
}

export async function loadSlicedPreview(base = 'sliced_bambu', palette) {
  const manifest = await (await checkedFetch(`${base}/manifest.json`)).json()
  const compressed = await checkedFetch(`${base}/${manifest.payload}`)
  const bytes = await new Response(
    compressed.body.pipeThrough(new DecompressionStream('gzip')),
  ).arrayBuffer()
  if (bytes.byteLength !== manifest.byte_length) throw new Error('Incomplete Bambu toolpath data')
  const root = new THREE.Group()
  root.name = 'bambu_slice'
  const panels = new Map()
  for (const object of manifest.objects) {
    const panel = new THREE.Group()
    panel.name = `panel_${object.name}`
    const frame = new THREE.Group()
    frame.matrix.fromArray(object.matrix)
    frame.matrixAutoUpdate = false
    panel.add(frame)
    root.add(panel)
    panels.set(object.name, { panel, frame, object })
  }
  const template = beadTemplate()
  const layerMinimum = { value: 0 }
  // One physical spool can supply both bricks and bows on a shared plate.
  const materials = new Map()
  const groups = manifest.groups.map(info => {
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.index = template.index
    for (const [name, attribute] of Object.entries(template.attributes))
      geometry.setAttribute(name, attribute)
    const values = new Float32Array(bytes, info.offset, info.count * 8)
    const buffer = new THREE.InstancedInterleavedBuffer(values, 8, 1)
    geometry.setAttribute('path', new THREE.InterleavedBufferAttribute(buffer, 4, 0))
    geometry.setAttribute('bead', new THREE.InterleavedBufferAttribute(buffer, 4, 4))
    geometry.instanceCount = info.count
    const bounds = new THREE.Box3()
    const point = new THREE.Vector3()
    for (let i = 0; i < values.length; i += 8) {
      bounds.expandByPoint(point.set(values[i], values[i + 1], values[i + 4]))
      bounds.expandByPoint(point.set(values[i + 2], values[i + 3], values[i + 4]))
    }
    bounds.expandByScalar(0.3)
    geometry.boundingBox = bounds
    geometry.boundingSphere = bounds.getBoundingSphere(new THREE.Sphere())
    const source = manifest.colors[info.filament].toLowerCase()
    const slot = palette && palette.hasBow(info.panel) && source === palette.bricks.toLowerCase()
      ? palette.bow.toLowerCase() : source
    if (!materials.has(slot)) materials.set(slot, beadMaterial(slot, layerMinimum))
    const mesh = new THREE.Mesh(geometry, materials.get(slot))
    mesh.name = `${info.panel}_${info.filament}_${info.feature}`
    mesh.frustumCulled = false
    panels.get(info.panel).frame.add(mesh)
    return { info, mesh }
  })
  function update({
    layer = manifest.layer_count,
    singleLayer = false,
    panel = 'all',
    explode = 0,
    explodeDirs = {},
  } = {}) {
    layerMinimum.value = singleLayer ? layer : 0
    for (const [name, item] of panels) {
      item.panel.visible = panel === 'all' || panel === name
      item.panel.position.set(...panelOffset(explodeDirs[name], explode))
    }
    for (const { info, mesh } of groups) {
      const end = info.layers.findIndex(([number]) => number > layer)
      mesh.geometry.instanceCount = end === 0 ? 0 : end < 0 ? info.count : info.layers[end - 1][1]
    }
  }
  function visibleBox() {
    const bounds = new THREE.Box3()
    root.updateMatrixWorld(true)
    for (const item of panels.values()) {
      if (item.panel.visible) bounds.expandByObject(item.panel)
    }
    return bounds
  }
  function setFilamentColor(source, color, roughness) {
    const material = materials.get(source.toLowerCase())
    if (!material) return
    material.color.set(color)
    material.roughness = roughness
  }
  return { root, manifest, update, visibleBox, setFilamentColor }
}
