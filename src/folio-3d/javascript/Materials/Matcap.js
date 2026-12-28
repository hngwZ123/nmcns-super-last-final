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
        uRevealProgress: { value: 1.0 },
        uIndirectDistanceAmplitude: { value: 1.75 },
        uIndirectDistanceStrength: { value: 0.5 },
        uIndirectDistancePower: { value: 2.0 },
        uIndirectAngleStrength: { value: 1.5 },
        uIndirectAngleOffset: { value: 0.6 },
        uIndirectAnglePower: { value: 1.0 },
        uIndirectColor: { value: new THREE.Color('#d04500') },
    }

    const material = new THREE.ShaderMaterial({
        wireframe: false,
        transparent: false,
        uniforms,
        lights: false,
        vertexShader: shaderVertex,
        fragmentShader: shaderFragment,
    })

    return material
}
