import * as THREE from 'three'

import shaderFragment from '../../shaders/projectBoard/fragment.glsl?raw'
import shaderVertex from '../../shaders/projectBoard/vertex.glsl?raw'

export default function()
{
    const uniforms = {
        uTexture: { value: null },
        uTextureAlpha: { value: 0.0 },
        uColor: { value: new THREE.Color('#6e4733') }
    }

    const material = new THREE.ShaderMaterial({
        wireframe: false,
        transparent: false,
        uniforms,
        vertexShader: shaderVertex,
        fragmentShader: shaderFragment
    })

    return material
}
