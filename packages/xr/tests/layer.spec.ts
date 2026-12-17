import { expect } from 'chai'
import { Camera, Group, Mesh, MeshBasicMaterial, Scene, Texture, WebGLRenderer, WebGLRenderTarget } from 'three'
import { setupXRLayerFallback } from '../src/layer.js'

describe('XR layer media fallback', () => {
  const scene = new Scene()
  const mesh = new Mesh()
  const group = new Group()
  const left = new Camera()
  const right = new Camera()
  const xr = { isPresenting: true, getCamera: () => ({ cameras: [left, right] }) }

  function draw(material: MeshBasicMaterial, camera: Camera, presenting = true) {
    const renderer = { xr: { ...xr, isPresenting: presenting } } as unknown as WebGLRenderer
    material.onBeforeRender(renderer, scene, camera, mesh.geometry, mesh, group)
    return material.map!.offset.toArray()
  }

  for (const layout of ['stereo-left-right', 'stereo-top-bottom'] as const) {
    const horizontal = layout === 'stereo-left-right'
    const first = horizontal ? [0, 0] : [0, 0.5]
    const second = horizontal ? [0.5, 0] : [0, 0]
    for (const invertStereo of [false, true]) {
      it(`selects the correct half for ${layout}, invertStereo=${invertStereo}`, () => {
        const material = new MeshBasicMaterial()
        const texture = new Texture()
        const original = material.onBeforeRender
        const cleanup = setupXRLayerFallback(material, texture, { layout, invertStereo })
        expect(texture.repeat.toArray()).to.deep.equal(horizontal ? [0.5, 1] : [1, 0.5])
        expect(draw(material, left)).to.deep.equal(invertStereo ? second : first)
        expect(draw(material, right)).to.deep.equal(invertStereo ? first : second)
        expect(draw(material, new Camera(), false)).to.deep.equal(invertStereo ? second : first)
        cleanup()
        expect(material.onBeforeRender).to.equal(original)
        expect(material.map).to.equal(null)
      })
    }
  }

  it('leaves mono media uncropped', () => {
    const material = new MeshBasicMaterial()
    const texture = new Texture()
    const cleanup = setupXRLayerFallback(material, texture, { layout: 'mono' })
    expect(draw(material, right)).to.deep.equal([0, 0])
    expect(texture.repeat.toArray()).to.deep.equal([1, 1])
    cleanup()
  })

  it('does not crop or dispose a shared render target texture', () => {
    const material = new MeshBasicMaterial()
    const target = new WebGLRenderTarget()
    let disposed = false
    target.texture.addEventListener('dispose', () => (disposed = true))
    const cleanup = setupXRLayerFallback(material, target.texture, { layout: 'stereo-left-right' })
    expect(draw(material, right)).to.deep.equal([0, 0])
    expect(target.texture.repeat.toArray()).to.deep.equal([1, 1])
    cleanup()
    expect(disposed).to.equal(false)
    target.dispose()
  })
})
