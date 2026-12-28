import * as THREE from 'three'
import shaderFragment from '../../shaders/matcap/fragment.glsl?raw'
import shaderVertex from '../../shaders/matcap/vertex.glsl?raw'

export default function () {
    const uniforms = {
        ...THREE.UniformsLib.common,
        ...THREE.UniformsLib.bumpmap,
        ...THREE.UniformsLib.normalmap,
        ...THREE.UniformsLib.displacementmap,
        ...THREE.UniformsLib.fog,
        matcap: { value: null },
        uRevealProgress: { value: null },
        uIndirectDistanceAmplitude: { value: null },
        uIndirectDistanceStrength: { value: null },
        uIndirectDistancePower: { value: null },
        uIndirectAngleStrength: { value: null },
        uIndirectAngleOffset: { value: null },
        uIndirectAnglePower: { value: null },
        uIndirectColor: { value: null },
    }

    const defines = {
        MATCAP: '',
    }

    const material = new THREE.ShaderMaterial({
        wireframe: false,
        transparent: false,
        uniforms,
        defines,
        lights: false,
        vertexShader: shaderVertex,
        fragmentShader: shaderFragment,
    })

    return material
}
