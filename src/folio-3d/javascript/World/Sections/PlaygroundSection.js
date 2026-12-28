import * as THREE from 'three'
import CANNON from 'cannon'
import {
    createGoalpost,
    createLowPolyRock,
    createPebbleCluster,
    createStylizedTree,
    createWoodenRamp,
} from '../../../sculptures/CustomLandmarks'

export default class PlaygroundSection
{
    constructor(_options)
    {
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.walls = _options.walls
        this.tiles = _options.tiles
        this.physics = _options.physics
        this.materials = _options.materials
        this.palette = this.materials?.shades?.items || null
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y

        if(this.debug)
        {
            this.debugFolder = this.debug.addFolder('playgroundSection')
        }

        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.resources.items.areaResetTexture.magFilter = THREE.NearestFilter
        this.resources.items.areaResetTexture.minFilter = THREE.LinearFilter

        this.bowlingBarriers = null
        this.disposables = []
        this.hasStaticGlb = false

        this.setStatic()
        this.setBricksWalls()
        this.setBowling()
        if (!this.hasStaticGlb) {
            this.setBowlingLaneBarriers()
        }
        this.setRampsAndGoalpost()
        this.setScenery()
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
        const base = this.resources.items.playgroundStaticBase?.scene
        const collision = this.resources.items.playgroundStaticCollision?.scene
        this.hasStaticGlb = Boolean(base?.children?.length && collision?.children?.length)
        if (!this.hasStaticGlb) return

        this.objects.add({
            base,
            collision,
            floorShadowTexture: this.resources.items.playgroundStaticFloorShadowTexture,
            offset: new THREE.Vector3(this.x, this.y, 0),
            mass: 0
        })
    }

    setBowlingLaneBarriers()
    {
        // Wooden post-and-rail bowling guardrails matching image_cbf057ed.png
        const laneCenterY = 4
        const laneStartX = 11.2
        const laneEndX = -12.6
        const laneLength = laneStartX - laneEndX // 23.8
        const laneCenterX = (laneStartX + laneEndX) * 0.5 // -0.7
        const innerHalfWidth = 2.65
        const railThickness = 0.28
        const railHeight = 0.78
        const backstopThickness = 0.44
        const backstopHeight = 1.05
        const southRailY = laneCenterY - innerHalfWidth - railThickness * 0.5
        const northRailY = laneCenterY + innerHalfWidth + railThickness * 0.5
        const backstopX = laneEndX - backstopThickness * 0.5
        const backstopLength = (innerHalfWidth + railThickness) * 2

        const makeColBox = (name, x, y, z, sx, sy, sz) => {
            const box = new THREE.Object3D()
            box.name = name
            box.position.set(x, y, z)
            box.scale.set(sx, sy, sz)
            return box
        }

        this.objects.add({
            base: { children: [] },
            collision: {
                children: [
                    makeColBox('Cube', laneCenterX, southRailY, railHeight * 0.5, laneLength, railThickness, railHeight),
                    makeColBox('Cube.001', laneCenterX, northRailY, railHeight * 0.5, laneLength, railThickness, railHeight),
                    makeColBox('Cube.002', backstopX, laneCenterY, backstopHeight * 0.5, backstopThickness, backstopLength, backstopHeight),
                ],
            },
            offset: new THREE.Vector3(this.x, this.y, 0),
            mass: 0
        })

        const group = new THREE.Group()
        group.name = 'procedural_bowling_barriers'
        group.position.set(this.x, this.y, 0)

        const ownedFenceMats = []
        const woodMat =
            this.palette?.beige ||
            (() => {
                const m = new THREE.MeshStandardMaterial({
                    color: 0xd9bf9e,
                    roughness: 0.86,
                    metalness: 0.02,
                    flatShading: true,
                })
                ownedFenceMats.push(m)
                return m
            })()
        const postMat =
            this.palette?.brown ||
            (() => {
                const m = new THREE.MeshStandardMaterial({
                    color: 0xc4956d,
                    roughness: 0.88,
                    metalness: 0.02,
                    flatShading: true,
                })
                ownedFenceMats.push(m)
                return m
            })()

        // Subtle warm painted lane strip guide
        const laneCanvas = document.createElement('canvas')
        laneCanvas.width = 1024
        laneCanvas.height = 256
        const ctx = laneCanvas.getContext('2d')
        if (ctx) {
            ctx.fillStyle = 'rgba(255, 240, 218, 0.32)'
            ctx.fillRect(0, 0, 1024, 256)
            for (let row = 0; row < 10; row++) {
                ctx.fillStyle = row % 2 === 0 ? 'rgba(229, 152, 74, 0.14)' : 'rgba(255, 255, 255, 0.16)'
                ctx.fillRect(0, row * (256 / 10), 1024, 256 / 10)
            }
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
            ctx.fillRect(885, 16, 8, 224)
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
            for (const ay of [72, 100, 128, 156, 184]) {
                ctx.beginPath()
                ctx.moveTo(640, ay)
                ctx.lineTo(680, ay - 9)
                ctx.lineTo(680, ay + 9)
                ctx.closePath()
                ctx.fill()
            }
        }
        const laneTexture = new THREE.CanvasTexture(laneCanvas)
        laneTexture.colorSpace = THREE.SRGBColorSpace
        laneTexture.anisotropy = 4
        const laneMat = new THREE.MeshBasicMaterial({
            map: laneTexture,
            transparent: true,
            opacity: 0.88,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
        })
        const laneFloor = new THREE.Mesh(new THREE.PlaneGeometry(laneLength, innerHalfWidth * 2), laneMat)
        laneFloor.position.set(laneCenterX, laneCenterY, 0.02)
        group.add(laneFloor)

        // Low-poly timber fence rail segments matching original screenshot (image_cbf057ed.png)
        const buildFenceSide = (railY) => {
            const railGroup = new THREE.Group()
            const segCount = 6
            const segLen = laneLength / segCount
            for (let s = 0; s < segCount; s++) {
                const segCenterX = laneEndX + segLen * (s + 0.5)
                const plank = new THREE.Mesh(
                    new THREE.BoxGeometry(segLen - 0.14, 0.14, 0.52),
                    woodMat,
                )
                plank.position.set(segCenterX, railY, 0.56)
                railGroup.add(plank)

                for (const pOff of [-segLen * 0.42, segLen * 0.42]) {
                    const post = new THREE.Mesh(
                        new THREE.BoxGeometry(0.18, 0.22, 0.72),
                        postMat,
                    )
                    post.position.set(segCenterX + pOff, railY, 0.36)
                    railGroup.add(post)
                }
            }
            return railGroup
        }
        group.add(buildFenceSide(southRailY), buildFenceSide(northRailY))

        // Timber backstop behind the bowling pins
        const backWall = new THREE.Mesh(
            new THREE.BoxGeometry(backstopThickness, backstopLength, backstopHeight),
            woodMat,
        )
        backWall.position.set(backstopX, laneCenterY, backstopHeight * 0.5)
        group.add(backWall)

        group.traverse((obj) => {
            if (obj.isMesh) {
                obj.castShadow = true
                obj.receiveShadow = true
            }
        })

        this.container.add(group)
        this.bowlingBarriers = {
            group,
            materials: [...ownedFenceMats, laneMat],
            textures: [laneTexture],
        }
    }

    /**
     * Restores the wooden jump ramps, small kicker ramps, and red-and-cream H goalpost
     * placed beside & below the bowling alley (matching image_cbf057ed.png).
     */
    setRampsAndGoalpost()
    {
        const addRampWithPhysics = (localX, localY, width, length, height, rotZ, plankCount) => {
            const ramp = createWoodenRamp(width, length, height, plankCount, this.palette)
            ramp.group.position.set(this.x + localX, this.y + localY, 0)
            ramp.group.rotation.z = rotZ
            this.container.add(ramp.group)
            this.disposables.push(ramp.dispose)

            if (this.physics?.world) {
                const slopeLen = Math.hypot(length, height)
                const thick = 0.22
                const shape = new CANNON.Box(new CANNON.Vec3(slopeLen * 0.5, width * 0.5, thick * 0.5))
                const body = new CANNON.Body({ mass: 0, material: this.physics.materials?.items?.floor })
                body.addShape(shape)

                const qYaw = new CANNON.Quaternion()
                qYaw.setFromAxisAngle(new CANNON.Vec3(0, 0, 1), rotZ)
                const qPitch = new CANNON.Quaternion()
                qPitch.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), -ramp.slopeAngle)
                body.quaternion = qYaw.mult(qPitch)

                body.position.set(this.x + localX, this.y + localY, height * 0.5 - 0.06)
                this.physics.world.addBody(body)
            }
        }

        // Big jump ramp south of the bowling lane (pointing west toward the goalpost)
        addRampWithPhysics(4.8, -5.8, 3.3, 4.4, 1.75, Math.PI, 3)

        // Second big jump ramp facing east behind the goalpost
        addRampWithPhysics(-5.4, -5.8, 3.3, 4.4, 1.75, 0, 3)

        // Two small kicker ramps flanking the play zone
        addRampWithPhysics(2.6, -11.4, 2.8, 2.2, 0.72, Math.PI * 0.75, 2)
        addRampWithPhysics(-1.6, -1.8, 2.6, 2.0, 0.65, -Math.PI * 0.5, 2)

        // Soft coral-red & cream H-shaped goalpost centered between the two big ramps
        const goal = createGoalpost(this.palette)
        goal.group.position.set(this.x - 0.3, this.y - 5.8, 0)
        goal.group.rotation.z = 0
        this.container.add(goal.group)
        this.disposables.push(goal.dispose)

        if (this.physics?.world) {
            const body = new CANNON.Body({ mass: 0, material: this.physics.materials?.items?.dummy })
            body.addShape(new CANNON.Cylinder(0.32, 0.32, 2.2, 8))
            body.position.set(this.x - 0.3, this.y - 5.8, 1.1)
            this.physics.world.addBody(body)
        }
    }

    setScenery()
    {
        // Pastel chartreuse trees, matte off-white rocks & pebbles around bowling, ramps & reset pads
        const trees = [
            { x: 16.5, y: 1.5, s: 1.08, c: 0xd9df72 },
            { x: 14.8, y: 9.8, s: 0.96, c: 0xd9df72 },
            { x: 5.2, y: 9.2, s: 1.05, c: 0xd9df72 },
            { x: -1.8, y: -0.6, s: 1.0, c: 0xd9df72 },
            { x: -9.5, y: -1.8, s: 1.1, c: 0xd9df72 },
            { x: -15.8, y: 3.5, s: 1.04, c: 0xd9df72 },
            { x: 12.2, y: -9.8, s: 1.14, c: 0xd9df72 },
            { x: -9.8, y: -10.8, s: 1.02, c: 0xd9df72 },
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
            { x: 15.8, y: 0.1, s: 0.78, tall: false },
            { x: 9.4, y: -0.8, s: 0.65, tall: false },
            { x: 3.8, y: 8.4, s: 0.74, tall: false },
            { x: -4.4, y: 8.2, s: 0.8, tall: false },
            { x: -13.6, y: -0.8, s: 0.7, tall: false },
            { x: 7.4, y: -10.4, s: 0.6, tall: false },
            { x: -6.8, y: -10.2, s: 0.75, tall: true },
        ]
        rocks.forEach((r) => {
            const rock = createLowPolyRock(r.s, r.tall, this.palette)
            rock.position.set(this.x + r.x, this.y + r.y, 0)
            rock.rotation.z = Math.random() * Math.PI
            this.container.add(rock)
            this.disposables.push(() => this.disposeObjectGeometriesOnly(rock))
        })

        const pebbleSpots = [
            { x: 8.2, y: -1.4, n: 4, spread: 0.85 },
            { x: -12.4, y: 0.4, n: 3, spread: 0.7 },
            { x: 6.2, y: -9.8, n: 4, spread: 0.8 },
            { x: -5.4, y: -9.2, n: 3, spread: 0.75 },
        ]
        pebbleSpots.forEach((p) => {
            const cluster = createPebbleCluster(p.n, p.spread, this.palette)
            cluster.position.set(this.x + p.x, this.y + p.y, 0)
            this.container.add(cluster)
            this.disposables.push(() => this.disposeObjectGeometriesOnly(cluster))
        })
    }

    destroy()
    {
        this.disposables.forEach((fn) => fn())
        this.disposables = []
        if (!this.bowlingBarriers) return
        const geometries = new Set()
        this.bowlingBarriers.group.traverse((obj) => {
            if (obj.isMesh && obj.geometry) {
                geometries.add(obj.geometry)
            }
        })
        geometries.forEach((geo) => geo.dispose())
        this.bowlingBarriers.textures.forEach((tex) => tex.dispose())
        this.bowlingBarriers.materials.forEach((mat) => mat.dispose())
        this.bowlingBarriers = null
    }

    setBricksWalls()
    {
        this.brickWalls = {}
        this.brickWalls.x = this.x + 15
        this.brickWalls.y = this.y + 14
        this.brickWalls.items = []

        const brickBase = this.resources.items.brickBase?.scene
        const brickCol = this.resources.items.brickCollision?.scene
        if (!brickBase || !brickCol) return

        this.brickWalls.brickOptions = {
            base: brickBase,
            collision: brickCol,
            offset: new THREE.Vector3(0, 0, 0.1),
            rotation: new THREE.Euler(0, 0, 0),
            duplicated: true,
            shadow: { sizeX: 1.2, sizeY: 1.8, offsetZ: - 0.15, alpha: 0.3 },
            mass: 0.5,
            soundName: 'brick'
        }

        this.brickWalls.items.push(
            this.walls.add({
                object: this.brickWalls.brickOptions,
                shape:
                {
                    type: 'rectangle',
                    widthCount: 5,
                    heightCount: 6,
                    position: new THREE.Vector3(this.brickWalls.x - 6, this.brickWalls.y, 0),
                    offsetWidth: new THREE.Vector3(0, 1.05, 0),
                    offsetHeight: new THREE.Vector3(0, 0, 0.45),
                    randomOffset: new THREE.Vector3(0, 0, 0),
                    randomRotation: new THREE.Vector3(0, 0, 0.4)
                }
            }),
            this.walls.add({
                object: this.brickWalls.brickOptions,
                shape:
                {
                    type: 'brick',
                    widthCount: 5,
                    heightCount: 6,
                    position: new THREE.Vector3(this.brickWalls.x - 12, this.brickWalls.y, 0),
                    offsetWidth: new THREE.Vector3(0, 1.05, 0),
                    offsetHeight: new THREE.Vector3(0, 0, 0.45),
                    randomOffset: new THREE.Vector3(0, 0, 0),
                    randomRotation: new THREE.Vector3(0, 0, 0.4)
                }
            }),
            this.walls.add({
                object: this.brickWalls.brickOptions,
                shape:
                {
                    type: 'triangle',
                    widthCount: 6,
                    position: new THREE.Vector3(this.brickWalls.x - 18, this.brickWalls.y, 0),
                    offsetWidth: new THREE.Vector3(0, 1.05, 0),
                    offsetHeight: new THREE.Vector3(0, 0, 0.45),
                    randomOffset: new THREE.Vector3(0, 0, 0),
                    randomRotation: new THREE.Vector3(0, 0, 0.4)
                }
            })
        )

        this.brickWalls.reset = () =>
        {
            for(const _wall of this.brickWalls.items)
            {
                for(const _brick of _wall.items)
                {
                    _brick?.collision?.reset?.()
                }
            }
        }

        this.brickWalls.resetArea = this.areas.add({
            position: new THREE.Vector2(this.brickWalls.x, this.brickWalls.y),
            halfExtents: new THREE.Vector2(2, 2)
        })
        this.brickWalls.resetArea.on('interact', () =>
        {
            this.brickWalls.reset()
        })

        this.brickWalls.areaLabelMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: this.resources.items.areaResetTexture }))
        this.brickWalls.areaLabelMesh.position.x = this.brickWalls.x
        this.brickWalls.areaLabelMesh.position.y = this.brickWalls.y
        this.brickWalls.areaLabelMesh.matrixAutoUpdate = false
        this.brickWalls.areaLabelMesh.updateMatrix()
        this.container.add(this.brickWalls.areaLabelMesh)
    }

    setBowling()
    {
        this.bowling = {}
        this.bowling.x = this.x + 15
        this.bowling.y = this.y + 4

        const pinBase = this.resources.items.bowlingPinBase?.scene
        const pinCol = this.resources.items.bowlingPinCollision?.scene
        const ballBase = this.resources.items.bowlingBallBase?.scene
        const ballCol = this.resources.items.bowlingBallCollision?.scene
        if (!pinBase || !pinCol || !ballBase || !ballCol) return

        this.bowling.pins = this.walls.add({
            object:
            {
                base: pinBase,
                collision: pinCol,
                offset: new THREE.Vector3(0, 0, 0.1),
                rotation: new THREE.Euler(0, 0, 0),
                duplicated: true,
                shadow: { sizeX: 1.4, sizeY: 1.4, offsetZ: - 0.15, alpha: 0.32 },
                mass: 0.1,
                soundName: 'bowlingPin'
            },
            shape:
            {
                type: 'triangle',
                widthCount: 4,
                position: new THREE.Vector3(this.bowling.x - 25, this.bowling.y, 0),
                offsetWidth: new THREE.Vector3(0, 1, 0),
                offsetHeight: new THREE.Vector3(0.65, 0, 0),
                randomOffset: new THREE.Vector3(0, 0, 0),
                randomRotation: new THREE.Vector3(0, 0, 0)
            }
        })

        this.bowling.ball = this.objects.add({
            base: ballBase,
            collision: ballCol,
            offset: new THREE.Vector3(this.bowling.x - 5, this.bowling.y, 0),
            rotation: new THREE.Euler(Math.PI * 0.5, 0, 0),
            duplicated: true,
            shadow: { sizeX: 1.5, sizeY: 1.5, offsetZ: - 0.15, alpha: 0.32 },
            mass: 1,
            soundName: 'bowlingBall'
        })

        this.bowling.reset = () =>
        {
            for(const _pin of this.bowling.pins.items)
            {
                _pin?.collision?.reset?.()
            }
            this.bowling.ball?.collision?.reset?.()
        }

        this.bowling.resetArea = this.areas.add({
            position: new THREE.Vector2(this.bowling.x, this.bowling.y),
            halfExtents: new THREE.Vector2(2, 2)
        })
        this.bowling.resetArea.on('interact', () =>
        {
            this.bowling.reset()
        })

        this.bowling.areaLabelMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: this.resources.items.areaResetTexture }))
        this.bowling.areaLabelMesh.position.x = this.bowling.x
        this.bowling.areaLabelMesh.position.y = this.bowling.y
        this.bowling.areaLabelMesh.matrixAutoUpdate = false
        this.bowling.areaLabelMesh.updateMatrix()
        this.container.add(this.bowling.areaLabelMesh)
    }
}
