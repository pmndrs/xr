---
title: Layers
description: How to use display images, videos, and custom renders at high quality on quad, cylinder, and equirect shapes?
nav: 15
---

Layers allow to render videos, images, and complete scenes with higher performance and higher quality while preserving battery life and latency for quad, cylinder, and equirect shapes using the WebXR Layer API. Layers are perfect for use cases that display flat, high-quality content, such as videos, images, and user interfaces. The following example illustrates how to create a layer that renders a video.

First, we create a layer at `0, 1.5, -0.5` with a scale of `0.5` that displays a video assigned to `src` and starts that video when clicked.

```tsx
<XRLayer position={[0, 1.5, -0.5]} onClick={() => video.play()} scale={0.5} src={video} />
```

The assigned video is an HTML video element that is loaded from `test.mp4`.

```tsx
const video = useMemo(() => {
  const result = document.createElement('video')
  result.src = 'test.mp4'
  return result
}, [])
```

Combined, the final app looks like this

```tsx
export function App() {
  const video = useMemo(() => {
    const result = document.createElement('video')
    result.src = 'test.mp4'
    return result
  }, [])
  return (
    <Canvas>
      <XR store={store}>
        <XRLayer position={[0, 1.5, -0.5]} onClick={() => video.play()} scale={0.5} src={video} />
      </XR>
    </Canvas>
  )
}
```

For a side-by-side video, use the dimensions of **one eye** to choose the layer's aspect ratio.
For example, a 3840 × 1080 frame contains two 1920 × 1080 views:

```tsx
<XRLayer position={[0, 1.5, -2]} scale={[1.6, 0.9, 1]} src={video} layout="stereo-left-right" />
```

Use `layout="stereo-top-bottom"` for vertically stacked views. The left eye sees the left or top half by default.
Set `invertStereo` if the video stores the right eye first. Without native layers the mesh shows one view per eye,
and a desktop preview shows the left eye.

Instead of images and videos, Layers can also be used to display dynamically rendered content. The following example illustrates how to render a red cube onto the layer. This scene will be re-rendered every frame, allowing for fully dynamic content.

```tsx
<XRLayer position={[0, 1.5, -0.5]} scale={0.5}>
  <mesh>
    <boxGeometry />
    <meshBasicMaterial color="red" />
  </mesh>
</XRLayer>
```
