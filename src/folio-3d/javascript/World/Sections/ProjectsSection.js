import * as THREE from 'three'
import Project from './Project.js'
import gsap from 'gsap'
import { makeProjectFloorTexture } from '../../../utils/canvasLabels'
import { getProjectBoardImages } from '../../../utils/dataBridge'
import { createFallbackBoardPlaneMesh } from '../../../utils/proceduralFallbacks'

export default class ProjectsSection {
    constructor(_options) {
        this.time = _options.time
        this.resources = _options.resources
        this.camera = _options.camera
        this.passes = _options.passes
        this.objects = _options.objects
        this.areas = _options.areas
        this.zones = _options.zones
        this.tiles = _options.tiles
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y
        this.data = _options.data
        this.callbacks = _options.callbacks || {}

        this.items = []
        this.interDistance = 24
        this.positionRandomess = 3
        this.projectHalfWidth = 9

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false
        this.container.updateMatrix()

        this.setGeometries()
        this.setMeshes()
        this.setList()
        this.setZone()

        for (const _optionsItem of this.list) {
            this.add(_optionsItem)
        }
    }

    setGeometries() {
        this.geometries = {}
        this.geometries.floor = new THREE.PlaneGeometry(16, 8)
    }

    setMeshes() {
        this.meshes = {}

        const loadedPlane = this.resources.items.projectsBoardPlane?.scene?.children?.[0]
        if (loadedPlane) {
            this.meshes.boardPlane = loadedPlane
            this.meshes.boardPlane.matrixAutoUpdate = false
            this.meshes.boardPlaneIsFallback = false
        } else {
            this.meshes.boardPlane = createFallbackBoardPlaneMesh()
            this.meshes.boardPlaneIsFallback = true
        }

        const areaLabelTex = this.resources.items.areaOpenTexture
        this.meshes.areaLabel = new THREE.Mesh(
            new THREE.PlaneGeometry(2.6, 0.72),
            new THREE.MeshBasicMaterial({
                map: areaLabelTex,
                transparent: true,
                depthWrite: false,
            }),
        )
        this.meshes.areaLabel.matrixAutoUpdate = false
    }

    setList() {
        const projects = this.data?.projects ?? []
        const viewedSet = new Set(this.data?.viewedIds ?? [])

        this.list = projects.map((project) => ({
            name: `tuan-${project.index}`,
            projectId: project.id,
            imageSources: getProjectBoardImages(project),
            floorTexture: makeProjectFloorTexture({
                index: project.index,
                category: project.categoryLabel,
                title: project.title,
                viewed: viewedSet.has(project.id),
            }),
            link: {
                x: 0,
                y: -5.25,
                halfExtents: { x: 3.8, y: 1.35 },
            },
            distinctions: [],
        }))
    }

    setZone() {
        const totalWidth = Math.max(1, this.list.length) * (this.interDistance / 2)
        const zone = this.zones.add({
            position: { x: this.x + totalWidth - this.projectHalfWidth - 6, y: this.y },
            halfExtents: { x: totalWidth + 8, y: 14 },
            data: { cameraAngle: 'projects' },
        })
        zone.on('in', (_data) => {
            this.camera.angle.set(_data.cameraAngle)
            this.callbacks.onZoneChange?.('projects')
            if (this.passes?.horizontalBlurPass) {
                gsap.to(this.passes.horizontalBlurPass.material.uniforms.uStrength.value, { x: 0, duration: 1.4 })
                gsap.to(this.passes.verticalBlurPass.material.uniforms.uStrength.value, { y: 0, duration: 1.4 })
            }
        })
        zone.on('out', () => {
            this.camera.angle.set('default')
            this.callbacks.onZoneChange?.('crossroads')
            if (this.passes?.horizontalBlurPass) {
                gsap.to(this.passes.horizontalBlurPass.material.uniforms.uStrength.value, {
                    x: this.passes.horizontalBlurPass.strength,
                    duration: 1.4,
                })
                gsap.to(this.passes.verticalBlurPass.material.uniforms.uStrength.value, {
                    y: this.passes.verticalBlurPass.strength,
                    duration: 1.4,
                })
            }
        })
    }

    add(_options) {
        const x = this.x + this.items.length * this.interDistance
        let y = this.y
        if (this.items.length > 0) {
            y += (Math.random() - 0.5) * this.positionRandomess
        }

        const project = new Project({
            time: this.time,
            resources: this.resources,
            objects: this.objects,
            areas: this.areas,
            geometries: this.geometries,
            meshes: this.meshes,
            debug: this.debug,
            onSelect: (projectId) => this.callbacks.onSelectProject?.(projectId),
            x,
            y,
            ..._options,
        })
        this.container.add(project.container)

        if (this.items.length >= 1) {
            const previousProject = this.items[this.items.length - 1]
            const start = new THREE.Vector2(previousProject.x + this.projectHalfWidth, previousProject.y)
            const end = new THREE.Vector2(project.x - this.projectHalfWidth, project.y)
            const delta = end.clone().sub(start)
            this.tiles.add({ start, delta })
        }

        this.items.push(project)
    }
}
