import * as THREE from 'three'
import ProjectBoardMaterial from '../../Materials/ProjectBoard.js'
import gsap from 'gsap'
import { createFallbackBoardFrame } from '../../../utils/proceduralFallbacks'

export default class Project {
    constructor(_options) {
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.name = _options.name
        this.projectId = _options.projectId
        this.onSelect = _options.onSelect
        this.geometries = _options.geometries
        this.meshes = _options.meshes
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y
        this.imageSources = _options.imageSources
        this.floorTexture = _options.floorTexture
        this.link = _options.link
        this.distinctions = _options.distinctions

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.setBoards()
        this.setFloor()
    }

    setBoards() {
        this.boards = {}
        this.boards.items = []
        this.boards.xStart = -5
        this.boards.xInter = 5
        this.boards.y = 5
        this.boards.color = '#6e4733'
        this.boards.threeColor = new THREE.Color(this.boards.color)

        let i = 0
        for (const _imageSource of this.imageSources) {
            const board = {}
            board.x = this.x + this.boards.xStart + i * this.boards.xInter
            board.y = this.y + this.boards.y

            const boardStructureScene = this.resources.items.projectsBoardStructure?.scene
            const boardCollisionScene = this.resources.items.projectsBoardCollision?.scene
            if (boardStructureScene && boardCollisionScene) {
                this.objects.add({
                    base: boardStructureScene,
                    collision: boardCollisionScene,
                    floorShadowTexture: this.resources.items.projectsBoardStructureFloorShadowTexture,
                    offset: new THREE.Vector3(board.x, board.y, 0),
                    rotation: new THREE.Euler(0, 0, 0),
                    duplicated: true,
                    mass: 0,
                })
            } else {
                // Procedural wooden/amber framed display board fallback when GLB is missing/0-byte
                const frameGroup = createFallbackBoardFrame(board.x, board.y)
                this.container.add(frameGroup)
            }

            board.planeMesh = this.meshes.boardPlane.clone()
            board.planeMesh.position.x = board.x
            board.planeMesh.position.y = board.y
            if (this.meshes.boardPlaneIsFallback) {
                board.planeMesh.position.z = 2.15
                board.planeMesh.rotation.x = Math.PI * 0.42
            }
            board.planeMesh.matrixAutoUpdate = false
            board.planeMesh.updateMatrix()
            board.planeMesh.material = new ProjectBoardMaterial()
            board.planeMesh.material.uniforms.uColor.value = this.boards.threeColor
            board.planeMesh.material.uniforms.uTextureAlpha.value = 0
            this.container.add(board.planeMesh)

            const image = new Image()
            image.addEventListener('load', () => {
                if (image.naturalWidth <= 0 || image.naturalHeight <= 0) return
                board.texture = new THREE.Texture(image)
                board.texture.anisotropy = 4
                board.texture.colorSpace = THREE.SRGBColorSpace
                board.texture.needsUpdate = true
                board.planeMesh.material.uniforms.uTexture.value = board.texture
                gsap.to(board.planeMesh.material.uniforms.uTextureAlpha, {
                    value: 1,
                    duration: 0.9,
                    ease: 'power4.inOut',
                })
            })
            image.addEventListener('error', () => {
                console.warn(`[Folio3D] Failed to load project board image: ${_imageSource}`)
            })
            image.src = _imageSource

            this.boards.items.push(board)
            i++
        }
    }

    setFloor() {
        this.floor = {}
        this.floor.x = 0
        this.floor.y = -2

        this.floor.container = new THREE.Object3D()
        this.floor.container.position.x = this.x + this.floor.x
        this.floor.container.position.y = this.y + this.floor.y
        this.floor.container.matrixAutoUpdate = false
        this.floor.container.updateMatrix()
        this.container.add(this.floor.container)

        // Full-color crisp Vietnamese plaque texture (map instead of alphaMap)
        this.floor.texture = this.floorTexture
        this.floor.geometry = this.geometries.floor
        this.floor.material = new THREE.MeshBasicMaterial({
            map: this.floor.texture,
            transparent: true,
            depthWrite: false,
        })

        this.floor.mesh = new THREE.Mesh(this.floor.geometry, this.floor.material)
        this.floor.mesh.position.z = 0.015
        this.floor.mesh.matrixAutoUpdate = false
        this.floor.mesh.updateMatrix()
        this.floor.container.add(this.floor.mesh)

        // Interactive floor pad: drives in & presses Enter / clicks to open real Vietnamese detail drawer!
        this.floor.area = this.areas.add({
            position: new THREE.Vector2(this.x + this.link.x, this.y + this.floor.y + this.link.y),
            halfExtents: new THREE.Vector2(this.link.halfExtents.x, this.link.halfExtents.y),
        })
        this.floor.area.on('interact', () => {
            if (this.onSelect) {
                this.onSelect(this.projectId)
            }
        })

        this.floor.areaLabel = this.meshes.areaLabel.clone()
        this.floor.areaLabel.position.x = this.link.x
        this.floor.areaLabel.position.y = this.link.y
        this.floor.areaLabel.position.z = 0.03
        this.floor.areaLabel.matrixAutoUpdate = false
        this.floor.areaLabel.updateMatrix()
        this.floor.container.add(this.floor.areaLabel)
    }
}
