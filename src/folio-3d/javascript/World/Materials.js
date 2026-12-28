import * as THREE from 'three'
import FloorShadowMaterial from '../Materials/FloorShadow.js'
import MatcapMaterial from '../Materials/Matcap.js'
import {
    createProceduralMatcapTexture,
    createWhite1x1Texture,
} from '../../utils/proceduralFallbacks'

export default class Materials
{
    constructor(_options)
    {
        // Options
        this.resources = _options.resources
        this.debug = _options.debug

        // Debug
        if(this.debug)
        {
            this.debugFolder = this.debug.addFolder('materials')
            this.debugFolder.open()
        }

        // Set up
        this.items = {}

        this.setPures()
        this.setShades()
        this.setFloorShadow()
    }

    setPures()
    {
        // Setup
        this.pures = {}
        this.pures.items = {}
        this.pures.items.red = new THREE.MeshBasicMaterial({ color: 0xff0000 })
        this.pures.items.red.name = 'pureRed'
        this.pures.items.white = new THREE.MeshBasicMaterial({ color: 0xffffff })
        this.pures.items.white.name = 'pureWhite'
        this.pures.items.yellow = new THREE.MeshBasicMaterial({ color: 0xffe889 })
        this.pures.items.yellow.name = 'pureYellow'
    }

    setShades()
    {
        // Setup
        this.shades = {}
        this.shades.items = {}
        this.shades.indirectColor = '#d04500'

        this.shades.uniforms = {
            uRevealProgress: 1,
            uIndirectDistanceAmplitude: 1.75,
            uIndirectDistanceStrength: 0.38,
            uIndirectDistancePower: 2.0,
            uIndirectAngleStrength: 1.4,
            uIndirectAngleOffset: 0.58,
            uIndirectAnglePower: 1.0,
            uIndirectColor: null
        }

        const getMatcap = (resourceKey, fallbackKey) => {
            const tex = this.resources.items[resourceKey]
            if (tex && tex.isTexture) {
                return tex
            }
            const generated = createProceduralMatcapTexture(fallbackKey)
            this.resources.items[resourceKey] = generated
            return generated
        }

        const keys = [
            ['white', 'matcapWhiteTexture'],
            ['orange', 'matcapOrangeTexture'],
            ['green', 'matcapGreenTexture'],
            ['treeGreen', 'matcapTreeGreenTexture'],
            ['brown', 'matcapBrownTexture'],
            ['gray', 'matcapGrayTexture'],
            ['beige', 'matcapBeigeTexture'],
            ['red', 'matcapRedTexture'],
            ['black', 'matcapBlackTexture'],
            ['emeraldGreen', 'matcapEmeraldGreenTexture'],
            ['purple', 'matcapPurpleTexture'],
            ['blue', 'matcapBlueTexture'],
            ['yellow', 'matcapYellowTexture'],
            ['metal', 'matcapMetalTexture'],
        ]

        for (const [matKey, resKey] of keys) {
            const material = new MatcapMaterial()
            material.name = `shade${matKey.charAt(0).toUpperCase()}${matKey.slice(1)}`
            material.uniforms.matcap.value = getMatcap(resKey, matKey)
            this.shades.items[matKey] = material
            this.items[matKey] = material
        }

        // Update materials uniforms
        this.shades.updateMaterials = () =>
        {
            this.shades.uniforms.uIndirectColor = new THREE.Color(this.shades.indirectColor)

            // Each uniform
            for(const _uniformName in this.shades.uniforms)
            {
                const _uniformValue = this.shades.uniforms[_uniformName]

                // Each material
                for(const _materialKey in this.shades.items)
                {
                    const material = this.shades.items[_materialKey]
                    material.uniforms[_uniformName].value = _uniformValue
                }
            }
        }

        this.shades.updateMaterials()

        // Debug
        if(this.debug)
        {
            const folder = this.debugFolder.addFolder('shades')
            folder.open()

            folder.add(this.shades.uniforms, 'uIndirectDistanceAmplitude').step(0.001).min(0).max(3).onChange(this.shades.updateMaterials)
            folder.add(this.shades.uniforms, 'uIndirectDistanceStrength').step(0.001).min(0).max(2).onChange(this.shades.updateMaterials)
            folder.add(this.shades.uniforms, 'uIndirectDistancePower').step(0.001).min(0).max(5).onChange(this.shades.updateMaterials)
            folder.add(this.shades.uniforms, 'uIndirectAngleStrength').step(0.001).min(0).max(2).onChange(this.shades.updateMaterials)
            folder.add(this.shades.uniforms, 'uIndirectAngleOffset').step(0.001).min(- 2).max(2).onChange(this.shades.updateMaterials)
            folder.add(this.shades.uniforms, 'uIndirectAnglePower').step(0.001).min(0).max(5).onChange(this.shades.updateMaterials)
            folder.addColor(this.shades, 'indirectColor').onChange(this.shades.updateMaterials)
        }
    }

    setFloorShadow()
    {
        this.items.floorShadow = new FloorShadowMaterial()
        this.items.floorShadow.depthWrite = false
        this.items.floorShadow.shadowColor = '#d04500'
        this.items.floorShadow.uniforms.tShadow.value = createWhite1x1Texture()
        this.items.floorShadow.uniforms.uShadowColor.value = new THREE.Color(this.items.floorShadow.shadowColor)
        this.items.floorShadow.uniforms.uAlpha.value = 0

        this.items.floorShadow.updateMaterials = () =>
        {
            this.items.floorShadow.uniforms.uShadowColor.value = new THREE.Color(this.items.floorShadow.shadowColor)

            for(const _item of this.objects.items)
            {
                for(const _child of _item.container.children)
                {
                    if(_child.material instanceof THREE.ShaderMaterial)
                    {
                        if(_child.material.uniforms.uShadowColor)
                        {
                            _child.material.uniforms.uShadowColor.value = new THREE.Color(this.items.floorShadow.shadowColor)
                        }
                    }
                }
            }
        }

        // Debug
        if(this.debug)
        {
            const folder = this.debugFolder.addFolder('floorShadow')
            folder.open()

            folder.addColor(this.items.floorShadow, 'shadowColor').onChange(this.items.floorShadow.updateMaterials)
        }
    }
}
