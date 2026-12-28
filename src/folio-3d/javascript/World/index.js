import * as THREE from 'three'
import Materials from './Materials.js'
import Floor from './Floor.js'
import Shadows from './Shadows.js'
import Physics from './Physics.js'
import Zones from './Zones.js'
import Objects from './Objects.js'
import Car from './Car.js'
import Areas from './Areas.js'
import Tiles from './Tiles.js'
import Walls from './Walls.js'
import IntroSection from './Sections/IntroSection.js'
import ProjectsSection from './Sections/ProjectsSection.js'
import CrossroadsSection from './Sections/CrossroadsSection.js'
import InformationSection from './Sections/InformationSection.js'
import PlaygroundSection from './Sections/PlaygroundSection.js'
import Controls from './Controls.js'
import Sounds from './Sounds.js'
import gsap from 'gsap'
import EasterEggs from './EasterEggs.js'

export default class World {
    constructor(_options) {
        this.config = _options.config
        this.debug = _options.debug
        this.resources = _options.resources
        this.time = _options.time
        this.sizes = _options.sizes
        this.camera = _options.camera
        this.scene = _options.scene
        this.renderer = _options.renderer
        this.passes = _options.passes
        this.data = _options.data
        this.callbacks = _options.callbacks || {}
        this.signal = _options.signal
        this.mountContainer = _options.mountContainer
        this.started = false

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.setSounds()
        this.setControls()
        this.setFloor()
        this.setAreas()
        this.bindLoadingEvents()
    }

    bindLoadingEvents() {
        this.resources.on('progress', (_progress) => {
            this.callbacks.onProgress?.(_progress)
        })
        this.resources.on('ready', () => {
            this.callbacks.onReady?.()
        })
    }

    start() {
        if (this.started) return
        this.started = true

        window.setTimeout(() => {
            if (!this.signal?.aborted) {
                this.camera.pan.enable()
            }
        }, 1800)

        this.setReveal()
        this.setMaterials()
        this.setShadows()
        this.setPhysics()
        this.setZones()
        this.setObjects()
        this.setCar()
        this.areas.car = this.car
        this.setTiles()
        this.setWalls()
        this.setSections()
        this.setEasterEggs()

        this.callbacks.onStarted?.()
        window.setTimeout(() => {
            if (!this.signal?.aborted) {
                this.reveal.go()
            }
        }, 180)
    }

    teleportTo(zoneName) {
        if (!this.physics?.car?.chassis?.body) return
        const targets = {
            intro: { x: 0, y: -1.5, z: 2.0, rotZ: -Math.PI * 0.5 },
            crossroads: { x: 0, y: -27, z: 2.0, rotZ: -Math.PI * 0.5 },
            projects: { x: 30, y: -32.2, z: 2.0, rotZ: 0 },
            information: { x: 1.4, y: -56.2, z: 2.0, rotZ: -Math.PI * 0.5 },
            playground: { x: -34, y: -34, z: 2.0, rotZ: Math.PI },
        }
        const t = targets[zoneName] || targets.intro
        const body = this.physics.car.chassis.body
        body.position.set(t.x, t.y, t.z)
        body.velocity.set(0, 0, 0)
        body.angularVelocity.set(0, 0, 0)
        body.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), t.rotZ)
        body.wakeUp()
        if (this.car?.chassis?.object) {
            this.car.chassis.object.position.set(t.x, t.y, t.z)
        }
        if (this.camera) {
            this.camera.target.set(t.x, t.y, 0)
            this.camera.targetEased?.set(t.x, t.y, 0)
            this.camera.pan?.reset?.()
        }
        this.callbacks.onZoneChange?.(zoneName)
    }

    setReveal() {
        this.reveal = {}
        this.reveal.matcapsProgress = 0
        this.reveal.floorShadowsProgress = 0
        this.reveal.previousMatcapsProgress = null
        this.reveal.previousFloorShadowsProgress = null

        this.reveal.go = () => {
            gsap.fromTo(this.reveal, { matcapsProgress: 0 }, { matcapsProgress: 1, duration: 2.2 })
            gsap.fromTo(this.reveal, { floorShadowsProgress: 0 }, { floorShadowsProgress: 1, duration: 2.2, delay: 0.35 })
            gsap.fromTo(this.shadows, { alpha: 0 }, { alpha: 0.5, duration: 2.2, delay: 0.35 })

            // Drop car cleanly onto the spawn pad
            this.physics.car.chassis.body.sleep()
            this.physics.car.chassis.body.position.set(0, -1.2, 4.2)
            window.setTimeout(() => {
                if (!this.signal?.aborted) {
                    this.physics.car.chassis.body.wakeUp()
                }
            }, 180)

            // Sound fade-in
            if (this.sounds?.engine?.volume) {
                gsap.fromTo(this.sounds.engine.volume, { master: 0 }, { master: 0.65, duration: 0.6, delay: 0.3, ease: 'power2.in' })
            }
            window.setTimeout(() => {
                if (!this.signal?.aborted) {
                    this.sounds?.play('reveal')
                }
            }, 350)
        }

        this.time.on('tick', () => {
            if (this.reveal.matcapsProgress !== this.reveal.previousMatcapsProgress) {
                for (const _materialKey in this.materials.shades.items) {
                    const material = this.materials.shades.items[_materialKey]
                    material.uniforms.uRevealProgress.value = this.reveal.matcapsProgress
                }
                this.reveal.previousMatcapsProgress = this.reveal.matcapsProgress
            }
            if (this.reveal.floorShadowsProgress !== this.reveal.previousFloorShadowsProgress) {
                for (const _mesh of this.objects.floorShadows) {
                    _mesh.material.uniforms.uAlpha.value = this.reveal.floorShadowsProgress
                }
                this.reveal.previousFloorShadowsProgress = this.reveal.floorShadowsProgress
            }
        })
    }

    setSounds() {
        this.sounds = new Sounds({
            debug: this.debug,
            time: this.time,
            signal: this.signal,
        })
    }

    setControls() {
        this.controls = new Controls({
            config: this.config,
            sizes: this.sizes,
            time: this.time,
            camera: this.camera,
            sounds: this.sounds,
            signal: this.signal,
            mountContainer: this.mountContainer,
        })
    }

    setFloor() {
        this.floor = new Floor({ debug: this.debug })
        this.container.add(this.floor.container)
    }

    setMaterials() {
        this.materials = new Materials({
            resources: this.resources,
            debug: this.debug,
        })
    }

    setShadows() {
        this.shadows = new Shadows({
            time: this.time,
            debug: this.debug,
            renderer: this.renderer,
            camera: this.camera,
        })
        this.container.add(this.shadows.container)
    }

    setPhysics() {
        this.physics = new Physics({
            config: this.config,
            debug: this.debug,
            scene: this.scene,
            time: this.time,
            sizes: this.sizes,
            controls: this.controls,
            sounds: this.sounds,
        })
        this.container.add(this.physics.models.container)
    }

    setZones() {
        this.zones = new Zones({
            time: this.time,
            physics: this.physics,
            debug: this.debug,
        })
        this.container.add(this.zones.container)
    }

    setAreas() {
        this.areas = new Areas({
            config: this.config,
            resources: this.resources,
            debug: this.debug,
            renderer: this.renderer,
            camera: this.camera,
            car: this.car,
            sounds: this.sounds,
            time: this.time,
            signal: this.signal,
        })
        this.container.add(this.areas.container)
    }

    setTiles() {
        this.tiles = new Tiles({
            resources: this.resources,
            objects: this.objects,
            debug: this.debug,
        })
    }

    setWalls() {
        this.walls = new Walls({
            resources: this.resources,
            objects: this.objects,
        })
    }

    setObjects() {
        this.objects = new Objects({
            time: this.time,
            resources: this.resources,
            materials: this.materials,
            physics: this.physics,
            shadows: this.shadows,
            sounds: this.sounds,
            debug: this.debug,
        })
        this.container.add(this.objects.container)
    }

    setCar() {
        this.car = new Car({
            time: this.time,
            resources: this.resources,
            objects: this.objects,
            physics: this.physics,
            shadows: this.shadows,
            materials: this.materials,
            controls: this.controls,
            sounds: this.sounds,
            renderer: this.renderer,
            camera: this.camera,
            debug: this.debug,
            config: this.config,
            signal: this.signal,
        })
        this.container.add(this.car.container)
    }

    setSections() {
        this.sections = {}

        const options = {
            config: this.config,
            time: this.time,
            resources: this.resources,
            camera: this.camera,
            passes: this.passes,
            objects: this.objects,
            areas: this.areas,
            zones: this.zones,
            walls: this.walls,
            tiles: this.tiles,
            physics: this.physics,
            shadows: this.shadows,
            sounds: this.sounds,
            debug: this.debug,
            data: this.data,
            callbacks: this.callbacks,
        }

        // Intro (TUẤN HƯNG / ULIS-VNU crashable blocks)
        this.sections.intro = new IntroSection({ ...options, x: 0, y: 0 })
        this.container.add(this.sections.intro.container)

        // Crossroads
        this.sections.crossroads = new CrossroadsSection({ ...options, x: 0, y: -30 })
        this.container.add(this.sections.crossroads.container)

        // Projects (7 real weekly assignments from SEED_ZINE)
        this.sections.projects = new ProjectsSection({ ...options, x: 30, y: -30 })
        this.container.add(this.sections.projects.container)

        // Information (Giới thiệu + Portrait + Tổng kết + Email + Exit pad)
        this.sections.information = new InformationSection({ ...options, x: 1.2, y: -55 })
        this.container.add(this.sections.information.container)

        // Playground (Brick walls + Bowling alley)
        this.sections.playground = new PlaygroundSection({ ...options, x: -38, y: -34 })
        this.container.add(this.sections.playground.container)
    }

    setEasterEggs() {
        this.easterEggs = new EasterEggs({
            resources: this.resources,
            car: this.car,
            walls: this.walls,
            objects: this.objects,
            materials: this.materials,
            areas: this.areas,
            config: this.config,
            physics: this.physics,
        })
        this.container.add(this.easterEggs.container)
    }

    destroy() {
        this.sounds?.destroy()
        this.controls?.destroy()
    }
}
