import * as THREE from 'three'

export default class EasterEggs {
    constructor() {
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false
    }
}
