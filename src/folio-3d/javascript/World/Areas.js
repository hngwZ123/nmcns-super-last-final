import * as THREE from 'three'
import Area from './Area.js'

export default class Areas {
    constructor(_options) {
        this.config = _options.config
        this.resources = _options.resources
        this.car = _options.car
        this.sounds = _options.sounds
        this.renderer = _options.renderer
        this.camera = _options.camera
        this.time = _options.time
        this.debug = _options.debug
        this.signal = _options.signal
        this.isPaused = _options.isPaused

        this.items = []
        this.mouseMeshes = []
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.setMouse()
    }

    setMouse() {
        this.mouse = {}
        this.mouse.raycaster = new THREE.Raycaster()
        this.mouse.coordinates = new THREE.Vector2()
        this.mouse.currentArea = null
        this.mouse.needsUpdate = false

        const listenerOpts = this.signal ? { signal: this.signal } : undefined

        window.addEventListener(
            'mousemove',
            (_event) => {
                this.mouse.coordinates.x = (_event.clientX / window.innerWidth) * 2 - 1
                this.mouse.coordinates.y = -(_event.clientY / window.innerHeight) * 2 + 1
                this.mouse.needsUpdate = true
            },
            listenerOpts,
        )

        window.addEventListener(
            'mousedown',
            (e) => {
                // Only interact when clicking directly on the WebGL canvas, not on React HUD overlays
                if (e.target !== this.renderer.domElement) return
                this.mouse.coordinates.x = (e.clientX / window.innerWidth) * 2 - 1
                this.mouse.coordinates.y = -(e.clientY / window.innerHeight) * 2 + 1
                this.mouse.raycaster.setFromCamera(this.mouse.coordinates, this.camera.instance)
                const intersects = this.mouse.raycaster.intersectObjects(this.mouseMeshes)
                if (intersects.length) {
                    const hitArea = this.items.find((_area) => _area.mouseMesh === intersects[0].object)
                    hitArea?.interact(false)
                }
            },
            listenerOpts,
        )

        this.renderer.domElement.addEventListener(
            'touchstart',
            (_event) => {
                const touch = _event.changedTouches?.[0]
                if (!touch) return
                this.mouse.coordinates.x = (touch.clientX / window.innerWidth) * 2 - 1
                this.mouse.coordinates.y = -(touch.clientY / window.innerHeight) * 2 + 1
                this.mouse.needsUpdate = true
                this.time.on('tick.areaTouch', () => {
                    this.time.off('tick.areaTouch')
                    if (this.mouse.currentArea) {
                        this.mouse.currentArea.interact(false)
                    }
                })
            },
            { passive: true, ...(listenerOpts ?? {}) },
        )

        this.time.on('tick', () => {
            if (this.mouse.needsUpdate) {
                this.mouse.needsUpdate = false
                this.mouse.raycaster.setFromCamera(this.mouse.coordinates, this.camera.instance)
                const intersects = this.mouse.raycaster.intersectObjects(this.mouseMeshes)

                if (intersects.length) {
                    const area = this.items.find((_area) => _area.mouseMesh === intersects[0].object)
                    if (area !== this.mouse.currentArea) {
                        if (this.mouse.currentArea !== null) {
                            this.mouse.currentArea.out()
                        }
                        this.mouse.currentArea = area
                        this.mouse.currentArea.in(false)
                    }
                } else if (this.mouse.currentArea !== null) {
                    this.mouse.currentArea.out()
                    this.mouse.currentArea = null
                }
            }
        })
    }

    add(_options) {
        const area = new Area({
            config: this.config,
            renderer: this.renderer,
            resources: this.resources,
            car: this.car,
            getCar: () => this.car,
            sounds: this.sounds,
            time: this.time,
            signal: this.signal,
            isPaused: this.isPaused,
            hasKey: true,
            testCar: true,
            active: true,
            ..._options,
        })
        this.container.add(area.container)
        this.items.push(area)
        if (area.mouseMesh) {
            this.mouseMeshes.push(area.mouseMesh)
        }
        return area
    }
}
