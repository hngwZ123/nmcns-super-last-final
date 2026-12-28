import * as THREE from 'three'
import {
    makeAreaPadLabelTexture,
    makeConclusionFloorTexture,
    makeInfoPlaqueTexture,
} from '../../../utils/canvasLabels'

export default class InformationSection {
    constructor(_options) {
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.tiles = _options.tiles
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y
        this.data = _options.data
        this.callbacks = _options.callbacks || {}

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.setStatic()
        this.setPortraitEasel()
        this.setBioPlaque()
        this.setLinks()
        this.setConclusion()
        this.setTiles()
    }

    setStatic() {
        // Intentionally omit original Paris/Eiffel Tower & Twitter/GitHub/LinkedIn GLB landmarks
        // so InformationSection strictly displays Nguyễn Tuấn Hưng's real portrait and profile.
    }

    setPortraitEasel() {
        // Real student portrait (original natural image, no forced filter) displayed on a tilted easel frame
        const photoUrl = this.data?.profile?.photoUrl || '/assets/aistudio/image_b7a0bdcf.png'
        const group = new THREE.Object3D()
        group.position.set(this.x - 5.6, this.y + 3.1, 2.2)
        group.rotation.x = Math.PI * 0.36
        group.rotation.z = 0.18

        const frameGeo = new THREE.BoxGeometry(3.5, 4.3, 0.22)
        const frameMat = new THREE.MeshBasicMaterial({ color: '#1C0D08' })
        const frame = new THREE.Mesh(frameGeo, frameMat)
        group.add(frame)

        const borderGeo = new THREE.BoxGeometry(3.62, 4.42, 0.14)
        const borderMat = new THREE.MeshBasicMaterial({ color: '#F59E0B' })
        const border = new THREE.Mesh(borderGeo, borderMat)
        border.position.z = -0.05
        group.add(border)

        const photoGeo = new THREE.PlaneGeometry(3.2, 4.0)
        const photoMat = new THREE.MeshBasicMaterial({ color: '#2A160E' })
        const photoMesh = new THREE.Mesh(photoGeo, photoMat)
        photoMesh.position.z = 0.13
        group.add(photoMesh)

        const img = new Image()
        img.addEventListener('load', () => {
            const tex = new THREE.Texture(img)
            tex.colorSpace = THREE.SRGBColorSpace
            tex.anisotropy = 4
            tex.needsUpdate = true
            photoMat.color.set('#ffffff')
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
            new THREE.PlaneGeometry(11.5, 5.75),
            new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true, depthWrite: false }),
        )
        mesh.position.set(this.x + 2.4, this.y + 3.4, 0.025)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)
    }

    setLinks() {
        this.links = {}
        this.links.x = -3.4
        this.links.y = -2.2
        this.links.halfExtents = { x: 1.45, y: 1.1 }
        this.links.distanceBetween = 3.5
        this.links.labelGeometry = new THREE.PlaneGeometry(3.1, 0.85)
        this.links.labelOffset = -1.75
        this.links.items = []
        this.links.container = new THREE.Object3D()
        this.links.container.matrixAutoUpdate = false
        this.container.add(this.links.container)

        const options = [
            { label: 'GIỚI THIỆU', action: () => this.callbacks.onOpenAbout?.() },
            { label: 'TỔNG KẾT', action: () => this.callbacks.onOpenConclusion?.() },
            { label: 'EMAIL', action: () => this.callbacks.onOpenEmail?.() },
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
            new THREE.PlaneGeometry(12.2, 4.3),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
        )
        mesh.position.set(this.x + 1.8, this.y - 8.6, 0.02)
        mesh.matrixAutoUpdate = false
        mesh.updateMatrix()
        this.container.add(mesh)
    }

    setTiles() {
        // Stop road tiles cleanly north of the bio plaque so zero tiles cover text or pads
        this.tiles.add({
            start: new THREE.Vector2(this.x - 1.2, this.y + 14.5),
            delta: new THREE.Vector2(0, -6.5),
        })
    }
}
