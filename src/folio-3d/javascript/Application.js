import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'

import Sizes from './Utils/Sizes.js'
import Time from './Utils/Time.js'
import Resources from './Resources.js'
import Camera from './Camera.js'
import World from './World/index.js'
import BlurPass from './Passes/Blur.js'
import GlowsPass from './Passes/Glows.js'
import { detectSoftwareWebGL } from '../utils/dataBridge'

export default class Application {
    constructor(_options) {
        this.$canvas = _options.$canvas
        this.mountContainer = _options.mountContainer
        this.data = _options.data
        this.callbacks = _options.callbacks || {}
        this.abortController = new AbortController()
        this.isSoftwareGl = detectSoftwareWebGL()

        this.renderer = null
        this.time = new Time({
            isSoftwareGl: this.isSoftwareGl,
            getRenderer: () => this.renderer,
        })
        this.sizes = new Sizes({ container: this.mountContainer })
        this.resources = new Resources()

        this.setConfig()
        this.setRenderer()
        this.setCamera()
        this.setPasses()
        this.setWorld()
    }

    setConfig() {
        this.config = {
            debug: false,
            cyberTruck: false,
            touch:
                typeof window !== 'undefined' &&
                window.matchMedia('(pointer: coarse)').matches,
        }
    }

    setRenderer() {
        this.scene = new THREE.Scene()

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.$canvas,
            alpha: false,
            antialias: !this.isSoftwareGl,
            powerPreference: 'high-performance',
        })
        this.renderer.outputColorSpace = THREE.SRGBColorSpace
        this.renderer.setClearColor('#1c0d08', 1)
        this.renderer.setPixelRatio(
            this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
        )
        this.renderer.setSize(this.sizes.viewport.width, this.sizes.viewport.height)
        this.renderer.autoClear = false

        this.$canvas.addEventListener(
            'webglcontextlost',
            (e) => {
                e.preventDefault()
                console.warn('[Folio3D] WebGL context lost')
            },
            { signal: this.abortController.signal },
        )
        this.$canvas.addEventListener(
            'webglcontextrestored',
            () => {
                console.info('[Folio3D] WebGL context restored')
                this.renderer?.setSize(this.sizes.viewport.width, this.sizes.viewport.height)
            },
            { signal: this.abortController.signal },
        )

        this.sizes.on('resize', () => {
            this.renderer.setSize(this.sizes.viewport.width, this.sizes.viewport.height)
        })
    }

    setCamera() {
        this.camera = new Camera({
            time: this.time,
            sizes: this.sizes,
            renderer: this.renderer,
            debug: null,
            config: this.config,
            signal: this.abortController.signal,
        })
        this.scene.add(this.camera.container)

        this.time.on('tick', () => {
            if (this.world?.car) {
                this.camera.target.x = this.world.car.chassis.object.position.x
                this.camera.target.y = this.world.car.chassis.object.position.y
            }
        })
    }

    setPasses() {
        this.passes = {}

        const renderDirect = () => {
            this.renderer.clear()
            this.renderer.render(this.scene, this.camera.instance)
        }

        // On software WebGL (SwiftShader/llvmpipe), render directly for snappy interactive performance
        if (this.isSoftwareGl) {
            this.time.on('tick', renderDirect)
            return
        }

        try {
            this.passes.composer = new EffectComposer(this.renderer)
            this.passes.renderPass = new RenderPass(this.scene, this.camera.instance)

            this.passes.horizontalBlurPass = new ShaderPass(BlurPass)
            this.passes.horizontalBlurPass.strength = this.config.touch ? 0 : 0.65
            this.passes.horizontalBlurPass.material.uniforms.uResolution.value = new THREE.Vector2(
                this.sizes.viewport.width,
                this.sizes.viewport.height,
            )
            this.passes.horizontalBlurPass.material.uniforms.uStrength.value = new THREE.Vector2(
                this.passes.horizontalBlurPass.strength,
                0,
            )

            this.passes.verticalBlurPass = new ShaderPass(BlurPass)
            this.passes.verticalBlurPass.strength = this.config.touch ? 0 : 0.65
            this.passes.verticalBlurPass.material.uniforms.uResolution.value = new THREE.Vector2(
                this.sizes.viewport.width,
                this.sizes.viewport.height,
            )
            this.passes.verticalBlurPass.material.uniforms.uStrength.value = new THREE.Vector2(
                0,
                this.passes.verticalBlurPass.strength,
            )

            // Warm amber-gold glow pass harmonizing with Fire / 35mm concept
            this.passes.glowsPass = new ShaderPass(GlowsPass)
            this.passes.glowsPass.color = '#ffbe82'
            this.passes.glowsPass.material.uniforms.uPosition.value = new THREE.Vector2(0, 0.25)
            this.passes.glowsPass.material.uniforms.uRadius.value = 0.72
            this.passes.glowsPass.material.uniforms.uColor.value = new THREE.Color(this.passes.glowsPass.color)
            this.passes.glowsPass.material.uniforms.uColor.value.convertLinearToSRGB()
            this.passes.glowsPass.material.uniforms.uAlpha.value = 0.35

            this.passes.composer.addPass(this.passes.renderPass)
            this.passes.composer.addPass(this.passes.horizontalBlurPass)
            this.passes.composer.addPass(this.passes.verticalBlurPass)
            this.passes.composer.addPass(this.passes.glowsPass)

            let composerFailed = false
            this.time.on('tick', () => {
                if (composerFailed) {
                    renderDirect()
                    return
                }
                try {
                    this.passes.horizontalBlurPass.enabled =
                        this.passes.horizontalBlurPass.material.uniforms.uStrength.value.x > 0
                    this.passes.verticalBlurPass.enabled =
                        this.passes.verticalBlurPass.material.uniforms.uStrength.value.y > 0
                    this.passes.composer.render()
                } catch (err) {
                    composerFailed = true
                    console.warn('[Folio3D] Post-processing failed, falling back to direct render:', err)
                    renderDirect()
                }
            })

            this.sizes.on('resize', () => {
                if (composerFailed) return
                this.passes.composer.setSize(this.sizes.viewport.width, this.sizes.viewport.height)
                this.passes.horizontalBlurPass.material.uniforms.uResolution.value.set(
                    this.sizes.viewport.width,
                    this.sizes.viewport.height,
                )
                this.passes.verticalBlurPass.material.uniforms.uResolution.value.set(
                    this.sizes.viewport.width,
                    this.sizes.viewport.height,
                )
            })
        } catch (err) {
            console.warn('[Folio3D] EffectComposer init failed, using direct render:', err)
            this.passes = {}
            this.time.on('tick', renderDirect)
        }
    }

    setWorld() {
        this.world = new World({
            config: this.config,
            debug: null,
            resources: this.resources,
            time: this.time,
            sizes: this.sizes,
            camera: this.camera,
            scene: this.scene,
            renderer: this.renderer,
            passes: this.passes,
            data: this.data,
            callbacks: this.callbacks,
            signal: this.abortController.signal,
            mountContainer: this.mountContainer,
        })
        this.scene.add(this.world.container)
    }

    startExperience() {
        this.world?.start()
    }

    teleportTo(zoneName) {
        this.world?.teleportTo(zoneName)
    }

    resetCar() {
        this.world?.physics?.car?.recreate?.()
    }

    setPaused(paused) {
        this.world?.controls?.setPaused(paused)
    }

    toggleMute() {
        return this.world?.sounds?.toggleMute?.() ?? false
    }

    setTouchControl(key, active) {
        if (!this.world?.controls?.actions) return
        if (key === 'up' && active) this.world.camera?.pan?.reset?.()
        if (key === 'down' && active) this.world.camera?.pan?.reset?.()
        this.world.controls.actions[key] = active
    }

    destructor() {
        this.abortController.abort()
        this.time.stop()
        this.sizes.destroy()
        this.world?.destroy()
        this.resources?.dispose()
        try {
            this.camera?.orbitControls?.dispose()
        } catch {}
        try {
            this.passes?.composer?.dispose?.()
        } catch {}
        try {
            this.renderer?.dispose()
        } catch {}
    }
}
