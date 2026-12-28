import * as THREE from 'three'
import { createUlisCrossroadsStatues } from '../../../sculptures/UlisStatues'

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
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y

        // Set up
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.statues = null

        this.setStatic()
        this.setStatues()
        this.setTiles()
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
        // To intro
        this.tiles.add({
            start: new THREE.Vector2(this.x, - 10),
            delta: new THREE.Vector2(0, this.y + 14)
        })

        // To projects
        this.tiles.add({
            start: new THREE.Vector2(this.x + 12.5, this.y),
            delta: new THREE.Vector2(7.5, 0)
        })

        // To projects
        this.tiles.add({
            start: new THREE.Vector2(this.x - 13, this.y),
            delta: new THREE.Vector2(- 6, 0)
        })
    }

    destroy()
    {
        this.statues?.dispose()
        this.statues = null
    }
}
