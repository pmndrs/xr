import { expect } from 'chai'
import { Object3D, WebGLRenderer } from 'three'
import { createXRLayerRenderTarget, setXRLayerRenderTarget } from '../src/layer.js'

describe('XR layer render targets', () => {
  it('creates the depth texture in device pixels', () => {
    const target = createXRLayerRenderTarget(320, 180, 2)
    expect(target.depthTexture?.image.width).to.equal(640)
    expect(target.depthTexture?.image.height).to.equal(360)
  })

  it('uses fresh textures each frame and lets Three.js supply depth for color-only layers', () => {
    const target = createXRLayerRenderTarget(320, 180, 1)
    const entry = { layer: {} as XRQuadLayer, renderOrder: 0, object3D: new Object3D() }
    const bindings: unknown[][] = []
    let subImage: { colorTexture: WebGLTexture; depthStencilTexture: WebGLTexture | null }
    const renderer = {
      xr: { getBinding: () => ({ getSubImage: () => subImage }) },
      setRenderTargetTextures: (...args: unknown[]) => bindings.push(args),
      setRenderTarget: () => {},
    } as unknown as WebGLRenderer

    for (const depth of [{}, {}, null]) {
      subImage = { colorTexture: {}, depthStencilTexture: depth }
      setXRLayerRenderTarget(renderer, target, entry, {} as XRFrame)
      const [boundTarget, boundColor, boundDepth] = bindings.shift()!
      expect(boundTarget).to.equal(target)
      expect(boundColor).to.equal(subImage.colorTexture)
      expect(boundDepth).to.equal(depth ?? undefined)
    }
  })
})
