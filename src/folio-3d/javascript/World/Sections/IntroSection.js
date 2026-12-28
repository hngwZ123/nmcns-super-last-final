import * as THREE from 'three'
import CANNON from 'cannon'
import {
    makeBannerTexture,
    makeIntroGroundLabelTexture,
} from '../../../utils/canvasLabels'
import {
    createExtrudedBlockLetter,
    createLowPolyRock,
    createPebbleCluster,
    createStylizedTree,
} from '../../../sculptures/CustomLandmarks'

export default class IntroSection {
    constructor(_options) {
        this.config = _options.config
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.walls = _options.walls
        this.tiles = _options.tiles
        this.physics = _options.physics
        this.shadows = _options.shadows
        this.sounds = _options.sounds
        this.materials = _options.materials
        this.palette = this.materials?.shades?.items || null
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false
        this.disposables = []

        this.setStatic()
        this.setScenery()
        this.setInstructions()
        this.setOtherInstructions()
        this.setTitles()
        this.setTiles()
        this.setDikes()
    }

    disposeObjectGeometriesOnly(obj) {
        const shared = new Set(Object.values(this.palette || {}))
        obj.traverse((o) => {
            if (o.isMesh) {
                o.geometry?.dispose()
                if (o.material && !shared.has(o.material)) {
                    o.material.dispose?.()
                }
            }
        })
    }

    setStatic() {
        // Intentionally empty: the original introStaticBase floorShadow.png bakes shadows
        // for Bruno Simon's old letters/rocks/arrow keys, causing orphaned dark squares
        // across our custom TUẤN HƯNG layout. Live objects use dynamic Shadows.js instead.
    }

    setScenery() {
        // Cohesive pastel chartreuse trees, matte off-white faceted rocks & tiny pebble clusters
        // spaced widely around the intro plaza with generous open apricot breathing room.
        const trees = [
            // Top-left grove
            { x: -11.2, y: 3.8, s: 1.06, c: 0xd9df72 },
            { x: -9.0, y: 5.8, s: 0.94, c: 0xd9df72 },
            // Top-right grove
            { x: 6.8, y: 6.6, s: 1.02, c: 0xd9df72 },
            { x: 9.4, y: 5.9, s: 0.95, c: 0xd9df72 },
            // Far right accent tree
            { x: 12.6, y: -1.8, s: 1.08, c: 0xd9df72 },
            // Far left accent tree near brick wall
            { x: -13.6, y: -4.8, s: 1.12, c: 0xd9df72 },
            // Bottom framing trees pushed wide clear of TUẤN HƯNG & bottom dock
            { x: 13.5, y: -12.5, s: 1.12, c: 0xd9df72 },
            { x: -13.5, y: -12.5, s: 1.04, c: 0xd9df72 },
        ]
        trees.forEach((t) => {
            const tree = createStylizedTree(t.s, t.c, this.palette)
            tree.position.set(this.x + t.x, this.y + t.y, 0)
            this.container.add(tree)
            if (this.physics?.world) {
                const body = new CANNON.Body({ mass: 0, material: this.physics.materials?.items?.dummy })
                body.addShape(new CANNON.Cylinder(0.28 * t.s, 0.34 * t.s, 1.8 * t.s, 6))
                body.position.set(this.x + t.x, this.y + t.y, 0.9 * t.s)
                this.physics.world.addBody(body)
            }
            this.disposables.push(() => this.disposeObjectGeometriesOnly(tree))
        })

        // Low-poly matte off-white rock clusters nestled near the groves
        const rocks = [
            { x: -8.0, y: 3.1, s: 0.92, tall: false },
            { x: -6.8, y: 3.8, s: 0.68, tall: false },
            { x: -6.2, y: 1.9, s: 0.52, tall: false },
            { x: 5.8, y: 5.2, s: 0.9, tall: false },
            { x: 7.4, y: 4.5, s: 0.85, tall: true },
            { x: 8.5, y: 3.8, s: 0.48, tall: false },
            { x: -11.6, y: -1.6, s: 0.68, tall: false },
            { x: 11.4, y: -8.2, s: 0.62, tall: false },
        ]
        rocks.forEach((r) => {
            const rock = createLowPolyRock(r.s, r.tall, this.palette)
            rock.position.set(this.x + r.x, this.y + r.y, 0)
            rock.rotation.z = Math.random() * Math.PI
            this.container.add(rock)
            this.disposables.push(() => this.disposeObjectGeometriesOnly(rock))
        })

        // Tiny scattered matte pebbles for authentic ground detail around rocks & arrow keys
        const pebbleSpots = [
            { x: -7.1, y: 2.3, n: 4, spread: 0.85 },
            { x: 6.4, y: 4.1, n: 5, spread: 0.95 },
            { x: 6.2, y: -3.2, n: 3, spread: 0.7 },
            { x: -10.4, y: -9.8, n: 4, spread: 0.85 },
        ]
        pebbleSpots.forEach((p) => {
            const cluster = createPebbleCluster(p.n, p.spread, this.palette)
            cluster.position.set(this.x + p.x, this.y + p.y, 0)
            this.container.add(cluster)
            this.disposables.push(() => this.disposeObjectGeometriesOnly(cluster))
        })
    }

    setInstructions() {
        this.instructions = {}
        this.instructions.arrows = {}

        // Crisp white ground instruction text placed neatly beside the arrow keycaps on the right
        const driveLabelTex = makeIntroGroundLabelTexture(
            ['DÙNG PHÍM MŨI TÊN / WASD', 'ĐỂ LÁI XE DI CHUYỂN'],
            { width: 1024, height: 180, fontSize: 38, color: '#FFF8F0' },
        )
        const mat = new THREE.MeshBasicMaterial({
            map: driveLabelTex,
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
        })
        const geo = new THREE.PlaneGeometry(5.6, 0.96)
        const mesh = new THREE.Mesh(geo, mat)
        mesh.position.set(this.x + 6.4, this.y - 2.15, 0.03)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)

        // Tactile physics arrow keycaps from open-source GLB placed to the right of spawn
        const arrowBase = this.resources.items.introArrowKeyBase?.scene
        const arrowCol = this.resources.items.introArrowKeyCollision?.scene
        if (!arrowBase || !arrowCol) return

        const keyX = this.x + 6.4
        const keyY = this.y - 0.35

        this.instructions.arrows.up = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(keyX, keyY + 0.1, 0),
            rotation: new THREE.Euler(0, 0, 0),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.45 },
            mass: 1.5,
            soundName: 'brick',
        })
        this.instructions.arrows.down = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(keyX, keyY - 0.72, 0),
            rotation: new THREE.Euler(0, 0, Math.PI),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.45 },
            mass: 1.5,
            soundName: 'brick',
        })
        this.instructions.arrows.left = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(keyX - 0.82, keyY - 0.72, 0),
            rotation: new THREE.Euler(0, 0, Math.PI * 0.5),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.45 },
            mass: 1.5,
            soundName: 'brick',
        })
        this.instructions.arrows.right = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(keyX + 0.82, keyY - 0.72, 0),
            rotation: new THREE.Euler(0, 0, -Math.PI * 0.5),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.45 },
            mass: 1.5,
            soundName: 'brick',
        })
    }

    setOtherInstructions() {
        const hintTex = makeIntroGroundLabelTexture(
            ['SHIFT: TĂNG TỐC  ·  SPACE: PHANH  ·  H: CÒI  ·  R: ĐẶT LẠI'],
            { width: 1280, height: 110, fontSize: 30, color: '#FFF7ED' },
        )
        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(9.6, 0.82),
            new THREE.MeshBasicMaterial({ map: hintTex, transparent: true, depthWrite: false }),
        )
        mesh.position.set(this.x, this.y + 4.3, 0.025)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)
    }

    /**
     * Adds an individual destructible 3D extruded letter with Cannon.js rigid-body physics.
     * Supports both standing upright letters (`lying: false`) and flat-on-ground letters (`lying: true`).
     */
    addExtrudedPhysicsLetter(char, worldPos, opts = {}) {
        const height = opts.height ?? 1.62
        const depth = opts.depth ?? 0.46
        const lying = Boolean(opts.lying)

        const { meshGroup, width, dispose } = createExtrudedBlockLetter(char, {
            height,
            depth,
            material: this.palette?.white,
            color: opts.color ?? 0xede4db,
            sideColor: opts.sideColor ?? 0xdccdbc,
        })
        this.disposables.push(dispose)

        // Wrap inside a physics-aligned Object3D so Y-up extrusion sits cleanly in Z-up world
        const pivot = new THREE.Object3D()
        if (lying) {
            // Flat on the ground: face points straight UP (+Z), bottom flush at z = -depth/2
            meshGroup.position.set(0, -height * 0.5, 0)
            pivot.add(meshGroup)
        } else {
            // Standing upright facing South (-Y) toward the camera!
            meshGroup.rotation.x = Math.PI * 0.5
            meshGroup.position.set(0, 0, -height * 0.5)
            pivot.add(meshGroup)
        }

        const boxX = width
        const boxY = lying ? height : depth
        const boxZ = lying ? depth : height

        const spawnZ = worldPos.z ?? boxZ * 0.5 + 0.02
        pivot.position.set(worldPos.x, worldPos.y, spawnZ)
        this.container.add(pivot)

        if (this.physics?.world) {
            const shape = new CANNON.Box(new CANNON.Vec3(boxX * 0.5, boxY * 0.5, boxZ * 0.5))
            const body = new CANNON.Body({
                mass: opts.mass ?? 0.85,
                material: this.physics.materials?.items?.dummy,
            })
            body.addShape(shape)
            body.position.set(worldPos.x, worldPos.y, spawnZ)
            body.allowSleep = true
            body.sleepSpeedLimit = 0.15
            body.sleepTimeLimit = 0.45
            body.addEventListener('collide', (e) => {
                if (!this.sounds) return
                const impact = Math.abs(e.contact.getImpactVelocityAlongNormal())
                if (impact > 1.2) {
                    this.sounds.play('brick', impact * 0.36)
                }
            })
            this.physics.world.addBody(body)

            this.shadows?.add(pivot, {
                sizeX: boxX * 1.45,
                sizeY: boxY * 1.85,
                offsetZ: -boxZ * 0.5,
                alpha: 0.34,
            })

            this.time.on('tick', () => {
                pivot.position.set(body.position.x, body.position.y, body.position.z)
                pivot.quaternion.set(
                    body.quaternion.x,
                    body.quaternion.y,
                    body.quaternion.z,
                    body.quaternion.w,
                )
            })
        }

        return width
    }

    placeWord(word, centerX, y, opts = {}) {
        const chars = Array.from(word)
        const height = opts.height ?? 1.62
        const depth = opts.depth ?? 0.46
        const gap = opts.gap ?? 0.22
        const spaceGap = opts.spaceGap ?? 0.92

        // Precompute exact widths so word stays perfectly centered
        const widths = chars.map((ch) => {
            if (ch === ' ') return spaceGap
            if (ch === 'I') return 0.34 * height
            if (ch === 'Ư') return 0.84 * height
            if (ch === 'A' || ch === 'Ấ' || ch === 'V') return 0.80 * height
            if (ch === 'E' || ch === 'Ê') return 0.68 * height
            return 0.74 * height
        })
        const totalWidth =
            widths.reduce((acc, w) => acc + w, 0) + gap * Math.max(0, chars.length - 1)

        let cursorX = centerX - totalWidth * 0.5
        chars.forEach((ch, idx) => {
            const w = widths[idx]
            if (ch !== ' ') {
                this.addExtrudedPhysicsLetter(
                    ch,
                    { x: cursorX + w * 0.5, y },
                    {
                        height,
                        depth,
                        lying: opts.lying,
                        color: opts.color,
                        sideColor: opts.sideColor,
                        mass: opts.mass,
                    },
                )
            }
            cursorX += w + gap
        })
    }

    setTitles() {
        // 1. HERO STANDING MATTE-WHITE 3D LETTERS: "TUẤN HƯNG" directly in front of the car (y = -5.2)
        // Driving forward (-Y) from spawn (y = -0.6) smashes straight through TUẤN HƯNG!
        this.placeWord('TUẤN HƯNG', this.x, this.y - 5.2, {
            height: 1.55,
            depth: 0.44,
            gap: 0.24,
            spaceGap: 1.05,
            lying: false,
            mass: 0.85,
        })

        // 2. SUBTITLE like "CREATIVE" (standing) / "DEV" (lying flat):
        // "SINH" standing upright, "VIÊN" lying flat on the ground well clear below!
        this.placeWord('SINH', this.x + 2.8, this.y - 8.2, {
            height: 0.98,
            depth: 0.34,
            gap: 0.22,
            lying: false,
            mass: 0.65,
        })

        this.placeWord('VIÊN', this.x + 3.4, this.y - 10.6, {
            height: 0.96,
            depth: 0.32,
            gap: 0.22,
            lying: true,
            mass: 0.55,
        })

        // Subtle ULIS-VNU plaque north behind spawn so it never obstructs smashing TUẤN HƯNG
        const bannerTex = makeBannerTexture(
            'ULIS-VNU · QH2026 · MSSV 26042489',
            { width: 1280, height: 170, bg: 'rgba(246, 238, 228, 0.92)', fg: '#2d160c', border: '#d97b42', fontSize: 52 },
        )
        const bannerMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(8.8, 1.18),
            new THREE.MeshBasicMaterial({ map: bannerTex, transparent: true, depthWrite: false }),
        )
        bannerMesh.position.set(this.x, this.y + 2.85, 0.025)
        bannerMesh.matrixAutoUpdate = false
        bannerMesh.updateMatrix()
        this.container.add(bannerMesh)

        // Direction guide line positioned cleanly UP/FORWARD in front of the spawn car
        // (between spawn y=-0.6 and TUẤN HƯNG y=-5.2), 100% clear of stepping-stone tiles & arrow keys!
        const navGuideTex = makeIntroGroundLabelTexture(
            ['← SÂN CHƠI & BOWLING     ↓ GIỚI THIỆU & THÁP RÙA     DỰ ÁN (TUẦN 01–07) →'],
            { width: 1408, height: 112, fontSize: 28, color: '#FFF8F0' },
        )
        const navGuide = new THREE.Mesh(
            new THREE.PlaneGeometry(10.2, 0.78),
            new THREE.MeshBasicMaterial({
                map: navGuideTex,
                transparent: true,
                depthWrite: false,
                polygonOffset: true,
                polygonOffsetFactor: -2,
                polygonOffsetUnits: -2,
            }),
        )
        navGuide.position.set(this.x - 0.2, this.y - 3.25, 0.035)
        navGuide.renderOrder = 2
        navGuide.matrixAutoUpdate = false
        navGuide.updateMatrix()
        this.container.add(navGuide)
    }

    setTiles() {
        // Single continuous stepping-stone path running south from Intro edge to Crossroads
        this.tiles.add({
            start: new THREE.Vector2(0, -13.6),
            delta: new THREE.Vector2(0, -12.4),
        })
    }

    setDikes() {
        const brickBase = this.resources.items.brickBase?.scene
        const brickCol = this.resources.items.brickCollision?.scene
        if (!brickBase || !brickCol) return

        this.dikes = {}
        this.dikes.brickOptions = {
            base: brickBase,
            collision: brickCol,
            offset: new THREE.Vector3(0, 0, 0.1),
            rotation: new THREE.Euler(0, 0, 0),
            duplicated: true,
            shadow: { sizeX: 1.2, sizeY: 1.8, offsetZ: -0.15, alpha: 0.3 },
            mass: 0.5,
            soundName: 'brick',
        }

        // Left wall
        this.walls.add({
            object: this.dikes.brickOptions,
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 5,
                heightCount: 2,
                position: new THREE.Vector3(this.x - 11.8, this.y - 11.8, 0),
                offsetWidth: new THREE.Vector3(0, 1.05, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.18),
            },
        })

        // Back-left L-shaped wall
        this.walls.add({
            object: { ...this.dikes.brickOptions, rotation: new THREE.Euler(0, 0, Math.PI * 0.5) },
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 3,
                heightCount: 2,
                position: new THREE.Vector3(this.x - 12.2, this.y + 3.2, 0),
                offsetWidth: new THREE.Vector3(1.05, 0, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.18),
            },
        })

        // Back-right corner walls
        this.walls.add({
            object: { ...this.dikes.brickOptions, rotation: new THREE.Euler(0, 0, Math.PI * 0.5) },
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 3,
                heightCount: 2,
                position: new THREE.Vector3(this.x + 8.5, this.y + 6.2, 0),
                offsetWidth: new THREE.Vector3(1.05, 0, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.18),
            },
        })

        this.walls.add({
            object: this.dikes.brickOptions,
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 3,
                heightCount: 2,
                position: new THREE.Vector3(this.x + 11.4, this.y + 3.2, 0),
                offsetWidth: new THREE.Vector3(0, 1.05, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.18),
            },
        })

        // Far-left low white brick wall framing the intro entrance
        this.walls.add({
            object: this.dikes.brickOptions,
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 4,
                heightCount: 2,
                position: new THREE.Vector3(this.x - 13.8, this.y - 3.6, 0),
                offsetWidth: new THREE.Vector3(0, 1.05, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.18),
            },
        })
    }

    destroy() {
        this.disposables.forEach((fn) => fn())
        this.disposables = []
    }
}
