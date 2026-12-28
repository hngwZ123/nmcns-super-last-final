import * as THREE from 'three'
import { createUlisCrossroadsStatues } from '../../../sculptures/UlisStatues'
import {
    createLowPolyRock,
    createPebbleCluster,
    createStylizedTree,
} from '../../../sculptures/CustomLandmarks'

// Crossroads white pedestal centers (local coords in crossroads/static/base.glb)
const PEDESTAL_CENTERS = [
    [0, 0],
    [-9, 9],
    [9, 9],
    [-9, -9],
    [9, -9],
]
const PEDESTAL_FILTER_RADIUS = 3.6
const KEEP_PEDESTAL_REGEX = /^shadeWhite\.?_?(077|078|079|080|007)$/i
const KEEP_FLOOR_REGEX = /^floor\.?_?007$/i

export default class CrossroadsSection
{
    constructor(_options)
    {
        // Options
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.tiles = _options.tiles
        this.materials = _options.materials
        this.palette = this.materials?.shades?.items || null
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y

        // Set up
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.statues = null
        this.sceneryDisposables = []

        this.setStatic()
        this.setStatues()
        this.setOuterScenery()
        this.setTiles()
    }

    disposeObjectGeometriesOnly(obj)
    {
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

    setStatic()
    {
        const baseScene = this.resources.items.crossroadsStaticBase?.scene
        const collisionScene = this.resources.items.crossroadsStaticCollision?.scene
        if (!baseScene || !collisionScene) return

        // Keep floor shadow, the 5 white pedestals, grass tufts, and 3 signposts;
        // filter out all old low-poly statues sitting on top of the pedestals.
        const filteredChildren = baseScene.children.filter((child) => {
            const name = child.name || ''
            if (KEEP_FLOOR_REGEX.test(name) || KEEP_PEDESTAL_REGEX.test(name)) {
                return true
            }

            const cx = child.position.x
            const cy = child.position.y
            const onPedestal = PEDESTAL_CENTERS.some(
                ([px, py]) => Math.hypot(cx - px, cy - py) < PEDESTAL_FILTER_RADIUS,
            )
            return !onPedestal
        })

        this.objects.add({
            base: { children: filteredChildren },
            collision: collisionScene,
            floorShadowTexture: this.resources.items.crossroadsStaticFloorShadowTexture,
            offset: new THREE.Vector3(this.x, this.y, 0),
            mass: 0
        })
    }

    setStatues()
    {
        this.statues = createUlisCrossroadsStatues()
        this.statues.group.position.set(this.x, this.y, 0)
        this.container.add(this.statues.group)
    }

    setTiles()
    {
        // Note: North path from Intro to Crossroads is owned by IntroSection.setTiles()
        // starting at y=-13.6 so tiles never overlap intro text or double-stack.

        // To projects
        this.tiles.add({
            start: new THREE.Vector2(this.x + 12.5, this.y),
            delta: new THREE.Vector2(7.5, 0)
        })

        // To playground
        this.tiles.add({
            start: new THREE.Vector2(this.x - 13, this.y),
            delta: new THREE.Vector2(- 6, 0)
        })
    }

    setOuterScenery()
    {
        // Framing groves outside the 4-way crossroads roads using soft pastel clay matcaps
        const trees = [
            { x: -15.5, y: 12.2, s: 1.06, c: 0xd9df72 },
            { x: -13.2, y: 14.4, s: 0.94, c: 0xd9df72 },
            { x: 14.6, y: 13.0, s: 1.1, c: 0xd9df72 },
            { x: 16.4, y: -12.6, s: 1.02, c: 0xd9df72 },
            { x: -14.8, y: -13.4, s: 1.08, c: 0xd9df72 },
        ]
        trees.forEach((t) => {
            const tree = createStylizedTree(t.s, t.c, this.palette)
            tree.position.set(this.x + t.x, this.y + t.y, 0)
            this.container.add(tree)
            this.sceneryDisposables.push(() => this.disposeObjectGeometriesOnly(tree))
        })

        const rocks = [
            { x: -13.6, y: 10.6, s: 0.72 },
            { x: 12.8, y: 11.4, s: 0.78 },
            { x: 14.2, y: -10.8, s: 0.65 },
            { x: -12.6, y: -11.6, s: 0.8 },
        ]
        rocks.forEach((r) => {
            const rock = createLowPolyRock(r.s, false, this.palette)
            rock.position.set(this.x + r.x, this.y + r.y, 0)
            rock.rotation.z = Math.random() * Math.PI
            this.container.add(rock)
            this.sceneryDisposables.push(() => this.disposeObjectGeometriesOnly(rock))
        })

        const pebbleSpots = [
            { x: -12.4, y: 9.2, n: 3, spread: 0.75 },
            { x: 11.6, y: 9.8, n: 4, spread: 0.8 },
            { x: 12.8, y: -9.5, n: 3, spread: 0.7 },
            { x: -11.4, y: -10.2, n: 4, spread: 0.8 },
        ]
        pebbleSpots.forEach((p) => {
            const cluster = createPebbleCluster(p.n, p.spread, this.palette)
            cluster.position.set(this.x + p.x, this.y + p.y, 0)
            this.container.add(cluster)
            this.sceneryDisposables.push(() => this.disposeObjectGeometriesOnly(cluster))
        })
    }

    destroy()
    {
        this.sceneryDisposables.forEach((fn) => fn())
        this.sceneryDisposables = []
        this.statues?.dispose()
        this.statues = null
    }
}
