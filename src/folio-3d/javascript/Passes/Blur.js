import shaderFragment from '../../shaders/blur/fragment.glsl?raw'
import shaderVertex from '../../shaders/blur/vertex.glsl?raw'

export default {
    uniforms:
    {
        tDiffuse: { type: 't', value: null },
        uResolution: { type: 'v2', value: null },
        uStrength: { type: 'v2', value: null }
    },
    vertexShader: shaderVertex,
    fragmentShader: shaderFragment
}
