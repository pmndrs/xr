import { expect } from 'chai'
import { Euler, Matrix4, Quaternion, Vector3, Vector3Tuple } from 'three'
import { computeTranslateAsHandleTransformState } from '../src/computations/translate-as.js'
import { addSpaceFromTransformOptions } from '../src/computations/utils.js'

describe('rotate around a custom axis', () => {
  const axes: Array<Vector3Tuple> = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]

  for (const axis of axes) {
    it(`should span the plane perpendicular to the axis ${axis.join('/')}`, () => {
      const space: Array<Vector3> = []
      addSpaceFromTransformOptions(space, new Quaternion(), new Euler(), [axis], 'rotate')
      expect(space).to.have.length(2)
      const axisVector = new Vector3(...axis)
      for (const vector of space) {
        expect(vector.length()).to.be.closeTo(1, 1e-9)
        expect(vector.dot(axisVector)).to.be.closeTo(0, 1e-9)
      }
      expect(space[0].dot(space[1])).to.be.closeTo(0, 1e-9)
    })
  }

  function computeRotation(axis: Vector3Tuple) {
    const storeData = {
      initialTargetPosition: new Vector3(),
      initialTargetQuaternion: new Quaternion(),
      initialTargetRotation: new Euler(),
      initialTargetScale: new Vector3(1, 1, 1),
      initialTargetParentWorldMatrix: undefined,
      prevTranslateAsDeltaRotation: undefined,
    }
    const pointerData = {
      initialPointerWorldPoint: new Vector3(1, 0, 0),
      initialPointerWorldDirection: undefined,
      //the pointer also moved along the rotation axis, which must not influence the rotation
      pointerWorldPoint: new Vector3(0, 0.5, 1),
      pointerWorldDirection: undefined,
      pointerWorldOrigin: new Vector3(0, 0.5, 1),
      pointerWorldQuaternion: new Quaternion(),
      prevPointerWorldQuaternion: new Quaternion(),
    }
    return computeTranslateAsHandleTransformState(0, pointerData, storeData, new Matrix4(), undefined, {
      translate: 'as-rotate',
      rotate: [axis],
      scale: false,
    }).quaternion
  }

  it('should only rotate around the y axis when the axis is 0/1/0', () => {
    const quaternion = computeRotation([0, 1, 0])
    expect(quaternion.x).to.be.closeTo(0, 1e-9)
    expect(quaternion.z).to.be.closeTo(0, 1e-9)
    expect(Math.abs(quaternion.y)).to.be.closeTo(Math.SQRT1_2, 1e-9)
  })

  it('should only rotate around the y axis when the axis is 0/-1/0', () => {
    const quaternion = computeRotation([0, -1, 0])
    expect(quaternion.x).to.be.closeTo(0, 1e-9)
    expect(quaternion.z).to.be.closeTo(0, 1e-9)
    expect(Math.abs(quaternion.y)).to.be.closeTo(Math.SQRT1_2, 1e-9)
  })
})
