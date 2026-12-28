import * as THREE from 'three'
import CANNON from 'cannon'
import {
    makeAreaPadLabelTexture,
    makeConclusionFloorTexture,
    makeInfoPlaqueTexture,
    makeIntroGroundLabelTexture,
} from '../../../utils/canvasLabels'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
    createHoanKiemIsland,
    createLowPolyRock,
    createMapPin3D,
    createPebbleCluster,
    createSocialPedestal,
    createStylizedTree,
    createVietnamFlag,
    createWoodenSignpost,
    mountRealThapRuaModel,
} from '../../../sculptures/CustomLandmarks'

const FACEBOOK_URL = 'https://www.facebook.com/tnhuqq/'
const INSTAGRAM_URL = 'https://www.instagram.com/hwnn.ng/'

export default class InformationSection {
    constructor(_options) {
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.tiles = _options.tiles
        this.physics = _options.physics
        this.materials = _options.materials
        this.palette = this.materials?.shades?.items || null
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y
        this.data = _options.data
        this.callbacks = _options.callbacks || {}

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false
        this.disposables = []

        this.setStaticScenery()
        this.setThapRuaLandmark()
        this.setPortraitEasel()
        this.setBioPlaque()
        this.setSocialPedestals()
        this.setLinks()
        this.setConclusion()
        this.setTiles()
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

    setStaticScenery() {
        // Pastel chartreuse trees, matte off-white rocks, pebbles & wooden signpost
        // framing the wider Hoan Kiem & Information plaza with generous breathing room.
        const trees = [
            { x: -19.8, y: 13.8, s: 1.12, c: 0xd9df72 },
            { x: -16.8, y: 2.2, s: 0.98, c: 0xd9df72 },
            { x: 15.6, y: 13.4, s: 1.08, c: 0xd9df72 },
            { x: 16.4, y: 2.8, s: 1.0, c: 0xd9df72 },
            { x: -14.2, y: -11.4, s: 1.06, c: 0xd9df72 },
            { x: 14.0, y: -11.0, s: 1.04, c: 0xd9df72 },
            { x: -11.2, y: -19.2, s: 0.98, c: 0xd9df72 },
            { x: 11.4, y: -18.8, s: 1.02, c: 0xd9df72 },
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

        const rocks = [
            { x: -18.6, y: 5.2, s: 0.85, tall: false },
            { x: 14.2, y: 8.2, s: 0.72, tall: false },
            { x: 15.0, y: -2.6, s: 0.88, tall: false },
            { x: -12.6, y: -6.4, s: 0.68, tall: false },
            { x: 12.2, y: -7.8, s: 0.74, tall: true },
            { x: -9.8, y: -15.8, s: 0.62, tall: false },
        ]
        rocks.forEach((r) => {
            const rock = createLowPolyRock(r.s, r.tall, this.palette)
            rock.position.set(this.x + r.x, this.y + r.y, 0)
            rock.rotation.z = Math.random() * Math.PI
            this.container.add(rock)
            this.disposables.push(() => this.disposeObjectGeometriesOnly(rock))
        })

        const pebbleSpots = [
            { x: -16.8, y: 4.1, n: 4, spread: 0.85 },
            { x: 12.8, y: 6.4, n: 4, spread: 0.8 },
            { x: -8.6, y: -1.8, n: 3, spread: 0.75 },
            { x: 8.4, y: -4.2, n: 4, spread: 0.9 },
            { x: 9.2, y: -15.2, n: 4, spread: 0.85 },
        ]
        pebbleSpots.forEach((p) => {
            const cluster = createPebbleCluster(p.n, p.spread, this.palette)
            cluster.position.set(this.x + p.x, this.y + p.y, 0)
            this.container.add(cluster)
            this.disposables.push(() => this.disposeObjectGeometriesOnly(cluster))
        })

        // Wooden signpost marking the Information plaza entrance
        const sign = createWoodenSignpost('GIỚI THIỆU', 'left', this.palette)
        sign.group.position.set(this.x - 1.0, this.y + 14.6, 0)
        sign.group.rotation.z = 0.08
        this.container.add(sign.group)
        this.disposables.push(sign.dispose)
    }

    /**
     * NW Landmark Cluster:
     *  - Real imported 3D Tháp Rùa Hồ Gươm GLB (`/folio-3d/models/thapRua/thap_rua.glb`)
     *    seated flush onto the jade-emerald Hoan Kiem Lake island mound
     *  - Animated waving Vietnam Flag (spaced cleanly clear of tower)
     *  - Soft coral-red 3D Map Pin (spaced cleanly clear of tower & flag)
     */
    setThapRuaLandmark() {
        const landmarkX = this.x - 11.0
        const landmarkY = this.y + 11.8

        const islandRoot = new THREE.Group()
        islandRoot.position.set(landmarkX, landmarkY, 0)
        islandRoot.rotation.z = 0.2
        this.container.add(islandRoot)

        // 1. Wide Hoan Kiem Lake oval island base
        const island = createHoanKiemIsland()
        islandRoot.add(island.group)
        this.disposables.push(island.dispose)

        // 2. Real imported Tháp Rùa 3D GLB model (preloaded via Resources, GLTFLoader fallback)
        const mountTower = (gltfScene) => {
            if (this.destroyed || !gltfScene) return
            const mounted = mountRealThapRuaModel(gltfScene, {
                targetHeight: 5.5,
                groundZ: island.topZ - 0.02,
            })
            islandRoot.add(mounted.group)
            this.disposables.push(mounted.dispose)
        }

        const preloaded = this.resources?.items?.thapRuaModel?.scene
        if (preloaded) {
            mountTower(preloaded)
        } else {
            const loader = new GLTFLoader()
            loader.load(
                '/folio-3d/models/thapRua/thap_rua.glb',
                (gltf) => mountTower(gltf.scene),
                undefined,
                (err) => {
                    console.warn('[Folio3D] Failed to load /folio-3d/models/thapRua/thap_rua.glb:', err)
                },
            )
        }

        if (this.physics?.world) {
            const colBody = new CANNON.Body({ mass: 0, material: this.physics.materials?.items?.dummy })
            colBody.addShape(new CANNON.Cylinder(4.3, 4.6, 4.2, 16))
            colBody.position.set(landmarkX, landmarkY, 2.1)
            this.physics.world.addBody(colBody)
        }

        // 3. Waving Vietnam Flag spaced cleanly east outside the wider water rim & stepping stones
        const flag = createVietnamFlag()
        flag.group.position.set(this.x - 3.6, this.y + 11.4, 0)
        flag.group.rotation.z = -0.22
        this.container.add(flag.group)
        this.disposables.push(flag.dispose)

        this.time.on('tick', () => {
            flag.update(this.time.elapsed)
        })

        // 4. Soft coral-red 3D Map Pin cleanly outside the front-east water rim
        const pin = createMapPin3D(this.palette)
        pin.group.position.set(this.x - 5.2, this.y + 6.9, 0.05)
        this.container.add(pin.group)
        this.disposables.push(pin.dispose)

        // Subtle off-white ground label neatly below the wider island rim
        const locTex = makeIntroGroundLabelTexture(
            ['HÀ NỘI · THÁP RÙA HỒ GƯƠM'],
            { width: 1024, height: 110, fontSize: 34, color: '#FFF6EB' },
        )
        const locMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(6.8, 0.72),
            new THREE.MeshBasicMaterial({ map: locTex, transparent: true, depthWrite: false }),
        )
        locMesh.position.set(this.x - 10.8, this.y + 4.9, 0.025)
        locMesh.matrixAutoUpdate = false
        locMesh.updateMatrix()
        this.container.add(locMesh)
    }

    setPortraitEasel() {
        const photoUrl = this.data?.profile?.photoUrl || '/assets/aistudio/image_b7a0bdcf.png'
        const group = new THREE.Object3D()
        group.position.set(this.x + 7.2, this.y + 12.5, 2.2)
        group.rotation.x = Math.PI * 0.36
        group.rotation.z = -0.14

        const frameGeo = new THREE.BoxGeometry(3.4, 4.2, 0.22)
        const frameMat = new THREE.MeshBasicMaterial({ color: '#2c1f19' })
        const frame = new THREE.Mesh(frameGeo, frameMat)
        group.add(frame)

        const borderGeo = new THREE.BoxGeometry(3.52, 4.32, 0.14)
        const borderMat = new THREE.MeshBasicMaterial({ color: '#e8ddd0' })
        const border = new THREE.Mesh(borderGeo, borderMat)
        border.position.z = -0.05
        group.add(border)

        const photoGeo = new THREE.PlaneGeometry(3.1, 3.9)
        const photoMat = new THREE.MeshBasicMaterial({ color: '#3b2820' })
        const photoMesh = new THREE.Mesh(photoGeo, photoMat)
        photoMesh.position.z = 0.13
        group.add(photoMesh)

        const img = new Image()
        img.addEventListener('load', () => {
            const tex = new THREE.Texture(img)
            tex.colorSpace = THREE.SRGBColorSpace
            tex.anisotropy = 4
            tex.needsUpdate = true
            photoMat.color.set('#e8ddd0')
            photoMat.map = tex
            photoMat.needsUpdate = true
        })
        img.src = photoUrl

        this.container.add(group)
    }

    setBioPlaque() {
        const p = this.data?.profile
        const plaqueTex = makeInfoPlaqueTexture({
            fullName: p?.fullName || 'Nguyễn Tuấn Hưng',
            studentId: p?.studentId || '26042489',
            major: p?.major || 'Tâm lý học giáo dục liên văn hóa',
            school: p?.school || 'Trường Đại học Ngoại ngữ — ĐHQGHN (ULIS-VNU)',
            courseName: p?.courseName || 'Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo',
        })
        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(10.2, 5.1),
            new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true, depthWrite: false }),
        )
        mesh.position.set(this.x + 7.2, this.y + 6.2, 0.025)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)
    }

    /**
     * Social Link Pedestals Row matching Bruno Simon's sculpted clay style:
     * Matte off-white beveled pedestals + 3D monochrome terracotta/peach clay statues
     * for FACEBOOK, INSTAGRAM & MAIL with wide drivable spacing.
     */
    setSocialPedestals() {
        const email = this.data?.email || 'kayash0904@gmail.com'
        const socials = [
            {
                kind: 'facebook',
                label: 'FACEBOOK',
                sub: 'fb.com/tnhuqq',
                url: FACEBOOK_URL,
                onInteract: () =>
                    this.callbacks.onOpenSocial?.({
                        label: 'Facebook · Nguyễn Tuấn Hưng',
                        url: FACEBOOK_URL,
                    }),
            },
            {
                kind: 'instagram',
                label: 'INSTAGRAM',
                sub: '@hwnn.ng',
                url: INSTAGRAM_URL,
                onInteract: () =>
                    this.callbacks.onOpenSocial?.({
                        label: 'Instagram · @hwnn.ng',
                        url: INSTAGRAM_URL,
                    }),
            },
            {
                kind: 'mail',
                label: 'MAIL',
                sub: email.toUpperCase(),
                url: `mailto:${email}`,
                onInteract: () => this.callbacks.onOpenEmail?.(),
            },
        ]

        const startX = this.x - 5.6
        const stepX = 4.6
        const pedY = this.y - 2.8
        const padY = this.y - 5.6
        const labelY = this.y - 7.45

        socials.forEach((item, i) => {
            const px = startX + i * stepX

            // 1. Matte off-white beveled plinth + 3D monochrome clay statue
            const ped = createSocialPedestal(item.kind, this.palette)
            ped.group.position.set(px, pedY, 0)
            this.container.add(ped.group)
            this.disposables.push(ped.dispose)

            if (this.physics?.world) {
                const body = new CANNON.Body({ mass: 0, material: this.physics.materials?.items?.dummy })
                body.addShape(new CANNON.Box(new CANNON.Vec3(0.88, 0.88, 0.6)))
                body.position.set(px, pedY, 0.6)
                this.physics.world.addBody(body)
            }

            // 2. Interactive ground area pad well in front of the pedestal
            const area = this.areas.add({
                position: new THREE.Vector2(px, padY),
                halfExtents: new THREE.Vector2(1.45, 1.15),
            })
            area.on('interact', () => item.onInteract())

            // 3. Soft cream label + subtle handle/email below the pad
            const labelTex = makeIntroGroundLabelTexture(
                [item.label, item.sub],
                { width: 640, height: 140, fontSize: 40, color: '#FFF6EB' },
            )
            const labelMesh = new THREE.Mesh(
                new THREE.PlaneGeometry(3.4, 0.78),
                new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthWrite: false }),
            )
            labelMesh.position.set(px, labelY, 0.025)
            labelMesh.matrixAutoUpdate = false
            labelMesh.updateMatrix()
            this.container.add(labelMesh)
        })
    }

    setLinks() {
        this.links = {}
        this.links.x = -5.6
        this.links.y = -12.6
        this.links.halfExtents = { x: 1.5, y: 1.0 }
        this.links.distanceBetween = 4.6
        this.links.labelGeometry = new THREE.PlaneGeometry(3.2, 0.85)
        this.links.labelOffset = -1.75
        this.links.items = []
        this.links.container = new THREE.Object3D()
        this.links.container.matrixAutoUpdate = false
        this.container.add(this.links.container)

        const options = [
            { label: 'GIỚI THIỆU', action: () => this.callbacks.onOpenAbout?.() },
            { label: 'TỔNG KẾT', action: () => this.callbacks.onOpenConclusion?.() },
            { label: 'BẢN CHÍNH', action: () => this.callbacks.onExit?.() },
        ]

        options.forEach((opt, i) => {
            const x = this.x + this.links.x + this.links.distanceBetween * i
            const y = this.y + this.links.y

            const area = this.areas.add({
                position: new THREE.Vector2(x, y),
                halfExtents: new THREE.Vector2(this.links.halfExtents.x, this.links.halfExtents.y),
            })
            area.on('interact', () => opt.action())

            const tex = makeAreaPadLabelTexture(opt.label)
            const labelMesh = new THREE.Mesh(
                this.links.labelGeometry,
                new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
            )
            labelMesh.position.set(x, y + this.links.labelOffset, 0.025)
            labelMesh.matrixAutoUpdate = false
            labelMesh.updateMatrix()
            this.links.container.add(labelMesh)
            this.links.items.push({ x, y, area, labelMesh })
        })
    }

    setConclusion() {
        const quote =
            this.data?.profile?.closingQuote ||
            '“Lưu giữ lại các phiên bản cũ là cách tốt nhất để thấy tư duy mình đã rõ ràng hơn ra sao.”'
        const tex = makeConclusionFloorTexture(quote)
        const mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(11.6, 3.8),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
        )
        mesh.position.set(this.x + 0.0, this.y - 19.2, 0.02)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)
    }

    setTiles() {
        // Stepping-stone cream paths connecting Crossroads down into Information plaza
        // with subtle branch heading toward Tháp Rùa without clipping the flagpole.
        this.tiles.add({
            start: new THREE.Vector2(0, -40),
            delta: new THREE.Vector2(-1.2, -19),
        })
        this.tiles.add({
            start: new THREE.Vector2(-1.6, -59.5),
            delta: new THREE.Vector2(-6.4, 0),
        })
        this.tiles.add({
            start: new THREE.Vector2(-1.0, -59.5),
            delta: new THREE.Vector2(0, -7),
        })
    }

    destroy() {
        this.destroyed = true
        this.disposables.forEach((fn) => fn())
        this.disposables = []
    }
}
