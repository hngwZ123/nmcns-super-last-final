import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

import Sizes from './Utils/Sizes.js'
import Time from './Utils/Time.js'
import Resources from './Resources.js'
import Camera from './Camera.js'
import World from './World/index.js'
import BlurPass from './Passes/Blur.js'
import GlowsPass from './Passes/Glows.js'
import { detectSoftwareWebGL } from '../utils/dataBridge'
import { webAudioSynth } from '../utils/webAudioSynth'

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
        this.renderer.toneMapping = THREE.NoToneMapping
        this.renderer.toneMappingExposure = 1.0
        this.renderer.setClearColor('#f5883c', 1)
        this.pixelRatio = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
        this.renderer.setPixelRatio(this.pixelRatio)
        this.renderer.setSize(this.sizes.viewport.width, this.sizes.viewport.height)
        this.renderer.autoClear = false
        this.renderer.shadowMap.enabled = !this.isSoftwareGl
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap

        this.setLighting()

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

    setLighting() {
        // Procedural RoomEnvironment IBL (no external .hdr/.exr required)
        try {
            const pmremGenerator = new THREE.PMREMGenerator(this.renderer)
            const roomEnv = new RoomEnvironment()
            this.envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04)
            this.scene.environment = this.envRenderTarget.texture
            roomEnv.dispose()
            pmremGenerator.dispose()
        } catch (err) {
            console.warn('[Folio3D] RoomEnvironment init skipped, using direct lights:', err)
        }

        // Balanced soft pastel daylight rig (prevents pure-white blowout on PBR meshes)
        this.scene.environmentIntensity = 0.28

        this.ambientLight = new THREE.AmbientLight(0xfff5eb, 0.26)
        this.scene.add(this.ambientLight)

        this.hemiLight = new THREE.HemisphereLight(0xfff9f2, 0xe89b60, 0.72)
        this.scene.add(this.hemiLight)

        this.keyLight = new THREE.DirectionalLight(0xfff7ec, 0.96)
        this.keyLight.position.set(22, -46, 38)
        this.keyLight.target.position.set(0, -35, 0)
        this.keyLight.castShadow = !this.isSoftwareGl
        if (this.keyLight.castShadow) {
            this.keyLight.shadow.mapSize.set(1024, 1024)
            this.keyLight.shadow.camera.left = -52
            this.keyLight.shadow.camera.right = 52
            this.keyLight.shadow.camera.top = 52
            this.keyLight.shadow.camera.bottom = -52
            this.keyLight.shadow.camera.near = 5
            this.keyLight.shadow.camera.far = 140
            this.keyLight.shadow.bias = -0.0005
            this.keyLight.shadow.normalBias = 0.03
            this.keyLight.shadow.radius = 3
        }
        this.scene.add(this.keyLight)
        this.scene.add(this.keyLight.target)

        this.rimLight = new THREE.DirectionalLight(0xffdfb8, 0.28)
        this.rimLight.position.set(-22, -16, 22)
        this.scene.add(this.rimLight)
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
            this.passes.composer.setPixelRatio(this.pixelRatio)
            this.passes.renderPass = new RenderPass(this.scene, this.camera.instance)

            this.passes.horizontalBlurPass = new ShaderPass(BlurPass)
            this.passes.horizontalBlurPass.strength = this.config.touch ? 0 : 0.35
            this.passes.horizontalBlurPass.material.uniforms.uResolution.value = new THREE.Vector2(
                this.sizes.viewport.width,
                this.sizes.viewport.height,
            )
            this.passes.horizontalBlurPass.material.uniforms.uStrength.value = new THREE.Vector2(
                this.passes.horizontalBlurPass.strength,
                0,
            )

            this.passes.verticalBlurPass = new ShaderPass(BlurPass)
            this.passes.verticalBlurPass.strength = this.config.touch ? 0 : 0.35
            this.passes.verticalBlurPass.material.uniforms.uResolution.value = new THREE.Vector2(
                this.sizes.viewport.width,
                this.sizes.viewport.height,
            )
            this.passes.verticalBlurPass.material.uniforms.uStrength.value = new THREE.Vector2(
                0,
                this.passes.verticalBlurPass.strength,
            )

            // Soft subtle pastel pink-peach glow matching original palette (linear before OutputPass)
            this.passes.glowsPass = new ShaderPass(GlowsPass)
            this.passes.glowsPass.color = '#ffcfe0'
            this.passes.glowsPass.material.uniforms.uPosition.value = new THREE.Vector2(0, 0.25)
            this.passes.glowsPass.material.uniforms.uRadius.value = 0.68
            this.passes.glowsPass.material.uniforms.uColor.value = new THREE.Color(this.passes.glowsPass.color)
            this.passes.glowsPass.material.uniforms.uAlpha.value = 0.26

            // OutputPass converts linear HDR EffectComposer buffer -> sRGB exactly once
            // so Matcap car/pins/trees/letters match the soft matte pastel original!
            this.passes.outputPass = new OutputPass()

            this.passes.composer.addPass(this.passes.renderPass)
            this.passes.composer.addPass(this.passes.horizontalBlurPass)
            this.passes.composer.addPass(this.passes.verticalBlurPass)
            this.passes.composer.addPass(this.passes.glowsPass)
            this.passes.composer.addPass(this.passes.outputPass)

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
                this.pixelRatio = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
                this.renderer.setPixelRatio(this.pixelRatio)
                this.passes.composer.setPixelRatio(this.pixelRatio)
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
            isSoftwareGl: this.isSoftwareGl,
        })
        this.scene.add(this.world.container)
    }

    startExperience() {
        this.world?.sounds?.unlock?.()
        this.world?.start()
    }

    teleportTo(zoneName) {
        this.world?.teleportTo(zoneName)
    }

    resetCar() {
        this.world?.physics?.car?.resetInPlace?.() ?? this.world?.physics?.car?.recreate?.()
    }

    triggerHorn() {
        this.world?.sounds?.unlock?.()
        this.world?.triggerHorn?.()
    }

    playUiSound() {
        this.world?.sounds?.unlock?.()
        const played = this.world?.sounds?.play?.('uiArea', 1)
        if (!played) {
            webAudioSynth.playUiClick()
        }
    }

    setPaused(paused) {
        this.world?.controls?.setPaused(paused)
    }

    toggleMute() {
        const nextMuted = this.world?.sounds?.toggleMute?.() ?? false
        webAudioSynth.setMuted(nextMuted)
        if (!nextMuted) {
            this.world?.sounds?.unlock?.()
        }
        return nextMuted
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
            this.envRenderTarget?.dispose()
        } catch {}
        try {
            this.renderer?.dispose()
        } catch {}
    }
}
