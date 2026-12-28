import * as THREE from 'three'
import FloorMaterial from '../Materials/Floor.js'

export default class Floor {
    constructor(_options) {
        this.debug = _options.debug
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.geometry = new THREE.PlaneGeometry(2, 2, 10, 10)

        // Light Fire / 35mm warm reskin: deep burnt ember -> warm amber gold
        this.colors = {
            topLeft: '#a83c17',
            topRight: '#cc561e',
            bottomRight: '#ef9a47',
            bottomLeft: '#bf4b1b',
        }

        this.material = new FloorMaterial()

        this.updateMaterial = () => {
            const topLeft = new THREE.Color(this.colors.topLeft)
            const topRight = new THREE.Color(this.colors.topRight)
            const bottomRight = new THREE.Color(this.colors.bottomRight)
            const bottomLeft = new THREE.Color(this.colors.bottomLeft)

            topLeft.convertLinearToSRGB()
            topRight.convertLinearToSRGB()
            bottomRight.convertLinearToSRGB()
            bottomLeft.convertLinearToSRGB()

            const data = new Uint8Array([
                Math.round(bottomLeft.r * 255), Math.round(bottomLeft.g * 255), Math.round(bottomLeft.b * 255), 255,
                Math.round(bottomRight.r * 255), Math.round(bottomRight.g * 255), Math.round(bottomRight.b * 255), 255,
                Math.round(topLeft.r * 255), Math.round(topLeft.g * 255), Math.round(topLeft.b * 255), 255,
                Math.round(topRight.r * 255), Math.round(topRight.g * 255), Math.round(topRight.b * 255), 255,
            ])

            const prev = this.backgroundTexture
            this.backgroundTexture = new THREE.DataTexture(data, 2, 2)
            this.backgroundTexture.magFilter = THREE.LinearFilter
            this.backgroundTexture.needsUpdate = true
            this.material.uniforms.tBackground.value = this.backgroundTexture
            prev?.dispose?.()
        }

        this.updateMaterial()

        this.mesh = new THREE.Mesh(this.geometry, this.material)
        this.mesh.frustumCulled = false
        this.mesh.matrixAutoUpdate = false
        this.mesh.updateMatrix()
        this.container.add(this.mesh)
    }
}
