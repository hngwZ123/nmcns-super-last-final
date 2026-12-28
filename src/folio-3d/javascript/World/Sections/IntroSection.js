import * as THREE from 'three'
import CANNON from 'cannon'
import {
    makeBannerTexture,
    makeBlockFaceTexture,
    makeIntroGroundLabelTexture,
} from '../../../utils/canvasLabels'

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
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.setStatic()
        this.setInstructions()
        this.setOtherInstructions()
        this.setTitles()
        this.setTiles()
        this.setDikes()
    }

    setStatic() {
        // Omit original Bruno Simon intro rock/pedestal clutter that overlapped the Vietnamese
        // TUẤN HƯNG blocks and ULIS-VNU banner; keep physics brick walls (setDikes) and arrow keycaps.
    }

    setInstructions() {
        this.instructions = {}
        this.instructions.arrows = {}

        // Crisp Vietnamese ground instructions
        const driveLabelTex = makeIntroGroundLabelTexture(
            ['DI CHUYỂN: WASD / PHÍM MŨI TÊN', 'PHANH: SPACE  ·  TĂNG TỐC: SHIFT'],
            { width: 1024, height: 180, fontSize: 34, color: '#FFF7ED' },
        )
        const mat = new THREE.MeshBasicMaterial({
            map: driveLabelTex,
            transparent: true,
            depthWrite: false,
        })
        const geo = new THREE.PlaneGeometry(8.5, 1.5)
        const mesh = new THREE.Mesh(geo, mat)
        mesh.position.set(this.x, this.y - 3.6, 0.02)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)

        // Tactile physics arrow keycaps from open-source GLB
        const arrowBase = this.resources.items.introArrowKeyBase?.scene
        const arrowCol = this.resources.items.introArrowKeyCollision?.scene
        if (!arrowBase || !arrowCol) return

        this.instructions.arrows.up = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(this.x + 0, this.y - 1.2, 0),
            rotation: new THREE.Euler(0, 0, 0),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.5 },
            mass: 1.5,
            soundName: 'brick',
        })
        this.instructions.arrows.down = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(this.x + 0, this.y - 2.0, 0),
            rotation: new THREE.Euler(0, 0, Math.PI),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.5 },
            mass: 1.5,
            soundName: 'brick',
        })
        this.instructions.arrows.left = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(this.x - 0.8, this.y - 2.0, 0),
            rotation: new THREE.Euler(0, 0, Math.PI * 0.5),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.5 },
            mass: 1.5,
            soundName: 'brick',
        })
        this.instructions.arrows.right = this.objects.add({
            base: arrowBase,
            collision: arrowCol,
            offset: new THREE.Vector3(this.x + 0.8, this.y - 2.0, 0),
            rotation: new THREE.Euler(0, 0, -Math.PI * 0.5),
            duplicated: true,
            shadow: { sizeX: 1, sizeY: 1, offsetZ: -0.2, alpha: 0.5 },
            mass: 1.5,
            soundName: 'brick',
        })
    }

    setOtherInstructions() {
        const hintTex = makeIntroGroundLabelTexture(
            ['CÒI XE: H  ·  ĐẶT LẠI: R  ·  QUAY LẠI: ESC'],
            { width: 1024, height: 120, fontSize: 30, color: '#FDE68A' },
        )
        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(7.2, 0.85),
            new THREE.MeshBasicMaterial({ map: hintTex, transparent: true, depthWrite: false }),
        )
        mesh.position.set(this.x, this.y + 6.7, 0.025)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)
    }

    addPhysicsLetterBlock(char, pos, size, colors) {
        const [sx, sy, sz] = size
        const faceTex = makeBlockFaceTexture(char, colors)
        const sideMat = new THREE.MeshBasicMaterial({ color: colors.side ?? '#1C0D08' })
        const faceMat = new THREE.MeshBasicMaterial({ map: faceTex })
        // Box faces: +x, -x, +y, -y, +z (top), -z (bottom)
        const materials = [sideMat, sideMat, sideMat, sideMat, faceMat, sideMat]
        const geo = new THREE.BoxGeometry(sx, sy, sz)
        const mesh = new THREE.Mesh(geo, materials)
        mesh.position.set(pos.x, pos.y, pos.z)
        this.container.add(mesh)

        // Matching Cannon.js body so the player can literally crash into TUẤN HƯNG blocks!
        if (this.physics?.world) {
            const shape = new CANNON.Box(new CANNON.Vec3(sx * 0.5, sy * 0.5, sz * 0.5))
            const body = new CANNON.Body({
                mass: 1.3,
                material: this.physics.materials?.items?.dummy,
            })
            body.addShape(shape)
            body.position.set(pos.x, pos.y, pos.z)
            body.allowSleep = true
            body.sleepSpeedLimit = 0.2
            body.sleepTimeLimit = 0.5
            body.addEventListener('collide', (e) => {
                if (!this.sounds) return
                const impact = Math.abs(e.contact.getImpactVelocityAlongNormal())
                if (impact > 1.2) {
                    this.sounds.play('brick', impact * 0.4)
                }
            })
            this.physics.world.addBody(body)

            const shadow = this.shadows?.add(mesh, {
                sizeX: sx * 1.35,
                sizeY: sy * 1.35,
                offsetZ: -sz * 0.5,
                alpha: 0.4,
            })

            this.time.on('tick', () => {
                mesh.position.set(body.position.x, body.position.y, body.position.z)
                mesh.quaternion.set(
                    body.quaternion.x,
                    body.quaternion.y,
                    body.quaternion.z,
                    body.quaternion.w,
                )
            })
            void shadow
        }
    }

    addPhysicsBanner(text, pos, size, colors) {
        const [sx, sy, sz] = size
        const faceTex = makeBannerTexture(text, {
            width: 1024,
            height: 220,
            bg: colors.bg,
            fg: colors.fg,
            border: colors.border,
            fontSize: colors.fontSize ?? 76,
        })
        const sideMat = new THREE.MeshBasicMaterial({ color: colors.bg })
        const faceMat = new THREE.MeshBasicMaterial({ map: faceTex })
        const geo = new THREE.BoxGeometry(sx, sy, sz)
        const mesh = new THREE.Mesh(geo, [sideMat, sideMat, faceMat, sideMat, faceMat, sideMat])
        mesh.position.set(pos.x, pos.y, pos.z)
        this.container.add(mesh)

        if (this.physics?.world) {
            const shape = new CANNON.Box(new CANNON.Vec3(sx * 0.5, sy * 0.5, sz * 0.5))
            const body = new CANNON.Body({
                mass: 2.2,
                material: this.physics.materials?.items?.dummy,
            })
            body.addShape(shape)
            body.position.set(pos.x, pos.y, pos.z)
            body.allowSleep = true
            this.physics.world.addBody(body)

            this.shadows?.add(mesh, {
                sizeX: sx * 1.08,
                sizeY: sy * 1.6,
                offsetZ: -sz * 0.5,
                alpha: 0.35,
            })

            this.time.on('tick', () => {
                mesh.position.set(body.position.x, body.position.y, body.position.z)
                mesh.quaternion.set(
                    body.quaternion.x,
                    body.quaternion.y,
                    body.quaternion.z,
                    body.quaternion.w,
                )
            })
        }
    }

    setTitles() {
        // Crashable 3D Vietnamese physics blocks spelling: TUẤN HƯNG (replaces BRUNO SIMON!)
        const letters = ['T', 'U', 'Ấ', 'N', ' ', 'H', 'Ư', 'N', 'G']
        const startX = this.x - 5.95
        const spacing = 1.48
        letters.forEach((ch, idx) => {
            if (ch === ' ') return
            const isSurname = idx > 4
            this.addPhysicsLetterBlock(
                ch,
                { x: startX + idx * spacing, y: this.y + 1.4, z: 0.65 },
                [1.18, 1.18, 1.25],
                isSurname
                    ? { bg: '#F59E0B', fg: '#120907', accent: '#FFF7ED', side: '#B45309' }
                    : { bg: '#FFF7ED', fg: '#120907', accent: '#F59E0B', side: '#2A140C' },
            )
        })

        // Secondary subtitle banner plaque (flat on ground so it always stays crisp and readable!)
        const bannerTex = makeBannerTexture(
            'ULIS-VNU · QH2026 · MSSV 26042489',
            { width: 1280, height: 180, bg: '#1C0D08', fg: '#FDE68A', border: '#F59E0B', fontSize: 54 },
        )
        const bannerMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(9.6, 1.35),
            new THREE.MeshBasicMaterial({ map: bannerTex, transparent: true, depthWrite: false }),
        )
        bannerMesh.position.set(this.x, this.y + 4.95, 0.03)
        bannerMesh.matrixAutoUpdate = false
        bannerMesh.updateMatrix()
        this.container.add(bannerMesh)

        // Direction guide signs painted on the ground from spawn to Crossroads
        const navGuideTex = makeIntroGroundLabelTexture(
            ['← SÂN CHƠI GẠCH & BOWLING     ↓ GIỚI THIỆU & TỔNG KẾT     DỰ ÁN (TUẦN 01–07) →'],
            { width: 1024, height: 100, fontSize: 22, color: '#FFF7ED' },
        )
        const navGuide = new THREE.Mesh(
            new THREE.PlaneGeometry(10.6, 1.02),
            new THREE.MeshBasicMaterial({ map: navGuideTex, transparent: true, depthWrite: false }),
        )
        navGuide.position.set(this.x, this.y - 5.9, 0.02)
        navGuide.matrixAutoUpdate = false
        navGuide.updateMatrix()
        this.container.add(navGuide)
    }

    setTiles() {
        this.tiles.add({
            start: new THREE.Vector2(0, -7.8),
            delta: new THREE.Vector2(0, -4.5),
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
            shadow: { sizeX: 1.2, sizeY: 1.8, offsetZ: -0.15, alpha: 0.35 },
            mass: 0.5,
            soundName: 'brick',
        }

        this.walls.add({
            object: this.dikes.brickOptions,
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 5,
                heightCount: 2,
                position: new THREE.Vector3(this.x - 12, this.y - 13, 0),
                offsetWidth: new THREE.Vector3(0, 1.05, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.2),
            },
        })

        this.walls.add({
            object: { ...this.dikes.brickOptions, rotation: new THREE.Euler(0, 0, Math.PI * 0.5) },
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 3,
                heightCount: 2,
                position: new THREE.Vector3(this.x + 8, this.y + 6, 0),
                offsetWidth: new THREE.Vector3(1.05, 0, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.2),
            },
        })

        this.walls.add({
            object: { ...this.dikes.brickOptions, rotation: new THREE.Euler(0, 0, Math.PI * 0.5) },
            shape: {
                type: 'brick',
                equilibrateLastLine: true,
                widthCount: 3,
                heightCount: 2,
                position: new THREE.Vector3(this.x - 14, this.y + 2, 0),
                offsetWidth: new THREE.Vector3(1.05, 0, 0),
                offsetHeight: new THREE.Vector3(0, 0, 0.45),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0.2),
            },
        })
    }
}
