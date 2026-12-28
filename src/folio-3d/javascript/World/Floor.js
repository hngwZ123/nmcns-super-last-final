import * as THREE from 'three'
import FloorMaterial from '../Materials/Floor.js'

export default class Floor {
    constructor(_options) {
        this.debug = _options.debug
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.geometry = new THREE.PlaneGeometry(2, 2, 10, 10)

        // Soft warm pastel apricot-peach gradient matching the original 3D world
        this.colors = {
            topLeft: '#f5883c',
            topRight: '#ff9043',
            bottomRight: '#fccf92',
            bottomLeft: '#f5aa58',
        }

        this.material = new FloorMaterial()

        const hexToBytes = (hex) => {
            const n = parseInt(hex.replace('#', ''), 16)
            return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
        }

        this.updateMaterial = () => {
            const tl = hexToBytes(this.colors.topLeft)
            const tr = hexToBytes(this.colors.topRight)
            const br = hexToBytes(this.colors.bottomRight)
            const bl = hexToBytes(this.colors.bottomLeft)

            const data = new Uint8Array([
                bl[0], bl[1], bl[2], 255,
                br[0], br[1], br[2], 255,
                tl[0], tl[1], tl[2], 255,
                tr[0], tr[1], tr[2], 255,
            ])

            const prev = this.backgroundTexture
            this.backgroundTexture = new THREE.DataTexture(data, 2, 2, THREE.RGBAFormat)
            this.backgroundTexture.colorSpace = THREE.SRGBColorSpace
            this.backgroundTexture.magFilter = THREE.LinearFilter
            this.backgroundTexture.minFilter = THREE.LinearFilter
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
