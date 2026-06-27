---
name: Canvas 2D 3D running scene
description: Why WebGL fails in Replit sandbox and how Canvas 2D perspective projection was used instead
---

# Canvas 2D as 3D renderer for fly-high-fun-run

## The rule
Use Canvas 2D with manual perspective projection — NOT Three.js or @react-three/fiber — for the running scene in fly-high-fun-run.

**Why:** Replit sandbox blocks GPU hardware (vendor 0xffff, "BindToCurrentSequence failed"). Both WebGL and @react-three/fiber crash entirely. Also, @react-three/fiber v8 is incompatible with React 19 (ReactCurrentOwner removed).

**How to apply:**
- `RunningScene.tsx` uses `canvas.getContext("2d")` with a manual pinhole camera model:
  - CAM_H=70 (camera height, below runner head height so runners appear above horizon)
  - FOCAL=250 (focal length)
  - horizonY = ch * 0.60 (lower horizon so runners appear in visible lower portion)
  - Project: sx = cw/2 + wx * scale, sy = horizonY + (CAM_H - wy) * scale, scale = FOCAL/(wz+FOCAL)
- Runner wx values are direct world-pixel units (max ±95 to stay within road perspective at chosen depths)
- Stars, windows, and any per-frame random values MUST be pre-generated outside the rAF render loop to avoid flickering
- Packages `three`, `@react-three/fiber`, `@react-three/drei` remain in package.json but are NOT imported
