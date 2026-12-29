import * as THREE from 'three'
import ShadowMaterial from '../Materials/Shadow.js'

const _sunOffset = new THREE.Vector3()
const _rotVec = new THREE.Vector3()
const _projVec = new THREE.Vector3()
const _upVec = new THREE.Vector3(0, 0, 1)

export default class Shadows
{
    constructor(_options)
    {
        // Options
        this.time = _options.time
        this.debug = _options.debug
        this.renderer = _options.renderer
        this.camera = _options.camera

        // Set up
        this.alpha = 0
        this.maxDistance = 3
        this.distancePower = 2
        this.zFightingDistance = 0.001
        this.color = '#d04500'
        this.wireframeVisible = false
        this.items = []

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false
        this.container.updateMatrix()

        // Debug
        if(this.debug)
        {
            this.debugFolder = this.debug.addFolder('shadows')
            // this.debugFolder.open()

            this.debugFolder.add(this, 'alpha').step(0.01).min(0).max(1)
            this.debugFolder.add(this, 'maxDistance').step(0.01).min(0).max(10)
            this.debugFolder.add(this, 'distancePower').step(0.01).min(1).max(5)
            this.debugFolder.add(this, 'wireframeVisible').name('wireframeVisible').onChange(() =>
            {
                for(const _shadow of this.items)
                {
                    _shadow.mesh.material = this.wireframeVisible ? this.materials.wireframe : _shadow.material
                }
            })

            this.debugFolder.addColor(this, 'color').onChange(() =>
            {
                this.materials.base.uniforms.uColor.value = new THREE.Color(this.color)

                for(const _shadow of this.items)
                {
                    _shadow.material.uniforms.uColor.value = new THREE.Color(this.color)
                }
            })
        }

        this.setSun()
        this.setMaterials()
        this.setGeometry()

        this._lastAlpha = -1
        this._lastSunX = NaN
        this._lastSunY = NaN

        // Time tick (zero GC allocations + skip unchanged shadows)
        this.time.on('tick', () =>
        {
            const globalAlpha = this.alpha
            if (globalAlpha <= 0.001 && this._lastAlpha <= 0.001) return

            const globalChanged =
                globalAlpha !== this._lastAlpha ||
                this.sun.vector.x !== this._lastSunX ||
                this.sun.vector.y !== this._lastSunY
            this._lastAlpha = globalAlpha
            this._lastSunX = this.sun.vector.x
            this._lastSunY = this.sun.vector.y

            for(const _shadow of this.items)
            {
                const pos = _shadow.reference.position
                const quat = _shadow.reference.quaternion

                if (
                    !globalChanged &&
                    _shadow._lx === pos.x &&
                    _shadow._ly === pos.y &&
                    _shadow._lz === pos.z &&
                    _shadow._qx === quat.x &&
                    _shadow._qy === quat.y &&
                    _shadow._qz === quat.z &&
                    _shadow._qw === quat.w
                ) {
                    continue
                }
                _shadow._lx = pos.x
                _shadow._ly = pos.y
                _shadow._lz = pos.z
                _shadow._qx = quat.x
                _shadow._qy = quat.y
                _shadow._qz = quat.z
                _shadow._qw = quat.w

                // Position
                const z = Math.max(pos.z + _shadow.offsetZ, 0)
                _sunOffset.copy(this.sun.vector).multiplyScalar(z)

                _shadow.mesh.position.x = pos.x + _sunOffset.x
                _shadow.mesh.position.y = pos.y + _sunOffset.y

                // Angle
                _rotVec.set(1, 0, 0).applyQuaternion(quat)
                _projVec.copy(_rotVec).projectOnPlane(_upVec)

                let orientationAlpha = Math.abs(_rotVec.angleTo(_upVec) - Math.PI * 0.5) / (Math.PI * 0.5)
                orientationAlpha /= 0.5
                orientationAlpha -= 1 / 0.5
                orientationAlpha = Math.abs(orientationAlpha)
                orientationAlpha = Math.min(Math.max(orientationAlpha, 0), 1)

                _shadow.mesh.rotation.z = Math.atan2(_projVec.y, _projVec.x)

                // Alpha
                let alpha = (this.maxDistance - z) / this.maxDistance
                alpha = Math.min(Math.max(alpha, 0), 1)
                alpha = Math.pow(alpha, this.distancePower)

                _shadow.material.uniforms.uAlpha.value = globalAlpha * _shadow.alpha * orientationAlpha * alpha
            }
        })
    }

    setSun()
    {
        this.sun = {}
        this.sun.position = new THREE.Vector3(- 2.5, - 2.65, 3.75)
        this.sun.vector = new THREE.Vector3()
        this.sun.helper = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), 1, 0xffffff, 0.1, 0.4)
        this.sun.helper.visible = false
        this.container.add(this.sun.helper)

        this.sun.update = () =>
        {
            this.sun.vector.copy(this.sun.position).multiplyScalar(1 / this.sun.position.z).negate()
            this.sun.helper.position.copy(this.sun.position)

            const direction = this.sun.position.clone().negate().normalize()

            this.sun.helper.setDirection(direction)
            this.sun.helper.setLength(this.sun.helper.position.length())
        }

        this.sun.update()

        // Debug
        if(this.debug)
        {
            const folder = this.debugFolder.addFolder('sun')
            folder.open()

            folder.add(this.sun.position, 'x').step(0.01).min(- 10).max(10).name('sunX').onChange(this.sun.update)
            folder.add(this.sun.position, 'y').step(0.01).min(- 10).max(10).name('sunY').onChange(this.sun.update)
            folder.add(this.sun.position, 'z').step(0.01).min(0).max(10).name('sunZ').onChange(this.sun.update)
            folder.add(this.sun.helper, 'visible').name('sunHelperVisible')
        }
    }

    setMaterials()
    {
        // Wireframe
        this.materials = {}
        this.materials.wireframe = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })

        // Base
        this.materials.base = new ShadowMaterial()
        this.materials.base.depthWrite = false
        this.materials.base.uniforms.uColor.value = new THREE.Color(this.color)
        this.materials.base.uniforms.uAlpha.value = 0
        this.materials.base.uniforms.uFadeRadius.value = 0.35
    }

    setGeometry()
    {
        this.geometry = new THREE.PlaneGeometry(1, 1, 1, 1)
    }

    setHelper() {}

    add(_reference, _options = {})
    {
        const shadow = {}

        // Options
        shadow.offsetZ = typeof _options.offsetZ === 'undefined' ? 0 : _options.offsetZ
        shadow.alpha = typeof _options.alpha === 'undefined' ? 1 : _options.alpha

        // Reference
        shadow.reference = _reference

        // Material
        shadow.material = this.materials.base.clone()

        // Mesh
        shadow.mesh = new THREE.Mesh(this.geometry, this.wireframeVisible ? this.materials.wireframe : shadow.material)
        shadow.mesh.position.z = this.zFightingDistance
        shadow.mesh.scale.set(_options.sizeX, _options.sizeY, 2.4)

        // Save
        this.container.add(shadow.mesh)
        this.items.push(shadow)

        return shadow
    }
}
