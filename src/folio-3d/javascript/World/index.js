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
import { webAudioSynth } from '../../utils/webAudioSynth'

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
        this.isSoftwareGl = Boolean(_options.isSoftwareGl)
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

        const safeRun = (label, fn) => {
            try {
                fn()
            } catch (err) {
                console.warn(`[Folio3D] ${label} failed:`, err)
            }
        }

        safeRun('setReveal', () => this.setReveal())
        safeRun('setMaterials', () => this.setMaterials())
        safeRun('setShadows', () => this.setShadows())
        safeRun('setPhysics', () => this.setPhysics())
        safeRun('setZones', () => this.setZones())
        safeRun('setObjects', () => this.setObjects())
        safeRun('setCar', () => {
            this.setCar()
            if (this.areas) this.areas.car = this.car
        })
        safeRun('setTiles', () => this.setTiles())
        safeRun('setWalls', () => this.setWalls())
        safeRun('setSections', () => this.setSections())
        safeRun('setEasterEggs', () => this.setEasterEggs())
        safeRun('setMinimapTelemetry', () => this.setMinimapTelemetry())

        if (!this.isSoftwareGl && this.renderer && this.scene && this.camera?.instance) {
            safeRun('shaderPrewarm', () => this.renderer.compile(this.scene, this.camera.instance))
        }

        this.callbacks.onStarted?.()
        window.setTimeout(() => {
            if (!this.signal?.aborted) {
                safeRun('reveal.go', () => this.reveal?.go?.())
            }
        }, 60)
    }

    teleportTo(zoneName) {
        if (!this.physics?.car?.chassis?.body) return
        const targets = {
            intro: { x: 0, y: -0.6, z: 2.0, rotZ: -Math.PI * 0.5 },
            crossroads: { x: 0, y: -27, z: 2.0, rotZ: -Math.PI * 0.5 },
            projects: { x: 30, y: -32.2, z: 2.0, rotZ: 0 },
            information: { x: -1.6, y: -62.4, z: 2.0, rotZ: -Math.PI * 0.35 },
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
        this.reveal.matcapsProgress = 1
        this.reveal.floorShadowsProgress = 1
        this.reveal.previousMatcapsProgress = null
        this.reveal.previousFloorShadowsProgress = null

        this.reveal.go = () => {
            this.reveal.matcapsProgress = 1
            this.reveal.floorShadowsProgress = 1
            if (this.shadows) {
                gsap.to(this.shadows, { alpha: 0.5, duration: 0.8 })
            }

            // Drop car cleanly onto the spawn pad facing TUẤN HƯNG directly ahead
            if (this.physics?.car?.chassis?.body) {
                this.physics.car.chassis.body.sleep()
                this.physics.car.chassis.body.position.set(0, -0.6, 1.6)
                window.setTimeout(() => {
                    if (!this.signal?.aborted && this.physics?.car?.chassis?.body) {
                        this.physics.car.chassis.body.wakeUp()
                    }
                }, 80)
            }

            // Sound fade-in
            if (this.sounds?.engine?.volume) {
                gsap.fromTo(this.sounds.engine.volume, { master: 0 }, { master: 0.65, duration: 0.6, delay: 0.2, ease: 'power2.in' })
            }
            window.setTimeout(() => {
                if (!this.signal?.aborted) {
                    this.sounds?.play('reveal')
                }
            }, 250)
        }

        this.time.on('tick', () => {
            if (this.reveal.matcapsProgress !== this.reveal.previousMatcapsProgress && this.materials?.shades?.items) {
                for (const _materialKey in this.materials.shades.items) {
                    const material = this.materials.shades.items[_materialKey]
                    material.uniforms.uRevealProgress.value = this.reveal.matcapsProgress
                }
                this.reveal.previousMatcapsProgress = this.reveal.matcapsProgress
            }
            if (this.reveal.floorShadowsProgress !== this.reveal.previousFloorShadowsProgress && this.objects?.floorShadows) {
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
            onMuteChange: this.callbacks.onMuteChange,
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
            isPaused: () => Boolean(this.controls?.paused),
        })
        this.container.add(this.areas.container)
    }

    setTiles() {
        this.tiles = new Tiles({
            resources: this.resources,
            objects: this.objects,
            materials: this.materials,
            debug: this.debug,
        })
        this.container.add(this.tiles.container)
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
            materials: this.materials,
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

        const safeSection = (key, createFn) => {
            try {
                const sec = createFn()
                this.sections[key] = sec
                this.container.add(sec.container)
            } catch (err) {
                console.warn(`[Folio3D] Section "${key}" failed to initialize:`, err)
            }
        }

        // Intro (TUẤN HƯNG / SINH VIÊN crashable matcap 3D letters)
        safeSection('intro', () => new IntroSection({ ...options, x: 0, y: 0 }))

        // Crossroads (ULIS statues + signposts)
        safeSection('crossroads', () => new CrossroadsSection({ ...options, x: 0, y: -30 }))

        // Projects (7 real weekly assignments from SEED_ZINE)
        safeSection('projects', () => new ProjectsSection({ ...options, x: 30, y: -30 }))

        // Information (spacious plaza with Tháp Rùa, Vietnam flag, portrait, bio, 3D clay socials & conclusion)
        safeSection('information', () => new InformationSection({ ...options, x: 0, y: -64 }))

        // Playground (Brick walls + Bowling alley + wooden ramps & goalpost)
        safeSection('playground', () => new PlaygroundSection({ ...options, x: -38, y: -34 }))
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

    setMinimapTelemetry() {
        this.lastHudPush = 0
        this.time.on('tick', () => {
            const nowMs = performance.now()
            if (nowMs - this.lastHudPush < 50) return
            this.lastHudPush = nowMs
            const carBody = this.physics?.car?.chassis?.body
            this.callbacks.onHudUpdate?.({
                carX: carBody?.position?.x ?? 0,
                carY: carBody?.position?.y ?? 0,
                carAngle: this.physics?.car?.angle ?? -Math.PI * 0.5,
            })
        })
    }

    triggerHorn() {
        this.car?.klaxon?.trigger?.()
    }

    destroy() {
        this.sections?.intro?.destroy?.()
        this.sections?.crossroads?.destroy?.()
        this.sections?.information?.destroy?.()
        this.sections?.playground?.destroy?.()
        this.tiles?.destroy?.()
        this.physics?.destroy?.()
        webAudioSynth.dispose()
        this.sounds?.destroy()
        this.controls?.destroy()
    }
}
