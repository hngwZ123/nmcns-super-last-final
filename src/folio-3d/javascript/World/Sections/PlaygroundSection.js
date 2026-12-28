import * as THREE from 'three'

export default class PlaygroundSection
{
    constructor(_options)
    {
        // Options
        this.time = _options.time
        this.resources = _options.resources
        this.objects = _options.objects
        this.areas = _options.areas
        this.walls = _options.walls
        this.tiles = _options.tiles
        this.debug = _options.debug
        this.x = _options.x
        this.y = _options.y

        // Debug
        if(this.debug)
        {
            this.debugFolder = this.debug.addFolder('playgroundSection')
            // this.debugFolder.open()
        }

        // Set up
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false

        this.resources.items.areaResetTexture.magFilter = THREE.NearestFilter
        this.resources.items.areaResetTexture.minFilter = THREE.LinearFilter

        this.bowlingBarriers = null
        this.hasStaticGlb = false

        this.setStatic()
        this.setBricksWalls()
        this.setBowling()
        if (!this.hasStaticGlb) {
            this.setBowlingLaneBarriers()
        }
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
        // Local coordinates relative to PlaygroundSection origin (this.x, this.y, 0)
        // Pins sit at x = -10..-8.05, y = 2.5..5.5; ball sits at x = 10, y = 4; reset pad at x = 15, y = 4.
        const laneCenterY = 4
        const laneStartX = 11.2
        const laneEndX = -12.6
        const laneLength = laneStartX - laneEndX // 23.8
        const laneCenterX = (laneStartX + laneEndX) * 0.5 // -0.7
        const innerHalfWidth = 2.55 // Total inner lane width = 5.10 (car width = 1.02)
        const railThickness = 0.42
        const railHeight = 0.86
        const backstopThickness = 0.48
        const backstopHeight = 1.18
        const southRailY = laneCenterY - innerHalfWidth - railThickness * 0.5
        const northRailY = laneCenterY + innerHalfWidth + railThickness * 0.5
        const backstopX = laneEndX - backstopThickness * 0.5
        const backstopLength = (innerHalfWidth + railThickness) * 2

        // 1. Register exact static Cannon-es collision boxes via Objects/Physics
        const makeColBox = (name, x, y, z, sx, sy, sz) => {
            const box = new THREE.Object3D()
            box.name = name
            box.position.set(x, y, z)
            box.scale.set(sx, sy, sz)
            return box
        }

        const collisionChildren = [
            makeColBox('Cube', laneCenterX, southRailY, railHeight * 0.5, laneLength, railThickness, railHeight),
            makeColBox('Cube.001', laneCenterX, northRailY, railHeight * 0.5, laneLength, railThickness, railHeight),
            makeColBox('Cube.002', backstopX, laneCenterY, backstopHeight * 0.5, backstopThickness, backstopLength, backstopHeight),
        ]

        this.objects.add({
            base: { children: [] },
            collision: { children: collisionChildren },
            offset: new THREE.Vector3(this.x, this.y, 0),
            mass: 0
        })

        // 2. Build crisp procedural low-poly bowling lane guardrails & lane markings
        const group = new THREE.Group()
        group.name = 'procedural_bowling_barriers'
        group.position.set(this.x, this.y, 0)

        const creamMat = new THREE.MeshStandardMaterial({
            color: 0xfff4e2,
            roughness: 0.72,
            metalness: 0.05,
            flatShading: true,
        })
        const orangeMat = new THREE.MeshStandardMaterial({
            color: 0xe6652c,
            roughness: 0.74,
            metalness: 0.06,
            flatShading: true,
        })
        const amberMat = new THREE.MeshStandardMaterial({
            color: 0xf4a942,
            roughness: 0.68,
            metalness: 0.08,
            flatShading: true,
        })
        const ulisBlueMat = new THREE.MeshStandardMaterial({
            color: 0x1f56b5,
            roughness: 0.68,
            metalness: 0.08,
            flatShading: true,
        })

        // Subtle painted lane guide surface (visual only, flush above floor without z-fighting)
        const laneCanvas = document.createElement('canvas')
        laneCanvas.width = 1024
        laneCanvas.height = 256
        const ctx = laneCanvas.getContext('2d')
        if (ctx) {
            ctx.fillStyle = '#f8e6c8'
            ctx.fillRect(0, 0, 1024, 256)
            // Soft bowling wood planks
            for (let row = 0; row < 12; row++) {
                ctx.fillStyle = row % 2 === 0 ? 'rgba(217, 130, 56, 0.14)' : 'rgba(255, 255, 255, 0.18)'
                ctx.fillRect(0, row * (256 / 12), 1024, 256 / 12)
            }
            // Gutter border strips
            ctx.fillStyle = 'rgba(217, 104, 50, 0.38)'
            ctx.fillRect(0, 0, 1024, 22)
            ctx.fillRect(0, 234, 1024, 22)
            // Foul line near ball entrance (right side)
            ctx.fillStyle = '#1f56b5'
            ctx.fillRect(885, 22, 10, 212)
            // Center aiming chevrons pointing toward pins (left side)
            ctx.fillStyle = '#d95326'
            for (const ay of [72, 100, 128, 156, 184]) {
                ctx.beginPath()
                ctx.moveTo(640, ay)
                ctx.lineTo(682, ay - 9)
                ctx.lineTo(682, ay + 9)
                ctx.closePath()
                ctx.fill()
            }
            // Subtle pin spot dots (left side)
            ctx.fillStyle = 'rgba(31, 86, 181, 0.45)'
            const spotX = 112
            for (let i = 0; i < 4; i++) {
                const count = 4 - i
                const sx = spotX + i * 28
                for (let j = 0; j < count; j++) {
                    const sy = 128 + (j - (count - 1) * 0.5) * 42
                    ctx.beginPath()
                    ctx.arc(sx, sy, 6, 0, Math.PI * 2)
                    ctx.fill()
                }
            }
        }
        const laneTexture = new THREE.CanvasTexture(laneCanvas)
        laneTexture.colorSpace = THREE.SRGBColorSpace
        laneTexture.anisotropy = 4
        const laneMat = new THREE.MeshBasicMaterial({
            map: laneTexture,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
        })
        const laneFloor = new THREE.Mesh(new THREE.PlaneGeometry(laneLength, innerHalfWidth * 2), laneMat)
        laneFloor.position.set(laneCenterX, laneCenterY, 0.025)
        group.add(laneFloor)

        // Side guardrails with alternating cream & orange bumper segments and blue end posts
        const buildSideRail = (railY) => {
            const railGroup = new THREE.Group()
            const mainBeam = new THREE.Mesh(
                new THREE.BoxGeometry(laneLength, railThickness * 0.86, railHeight * 0.62),
                creamMat,
            )
            mainBeam.position.set(laneCenterX, railY, railHeight * 0.34)
            railGroup.add(mainBeam)

            const topCap = new THREE.Mesh(
                new THREE.BoxGeometry(laneLength, railThickness, railHeight * 0.28),
                orangeMat,
            )
            topCap.position.set(laneCenterX, railY, railHeight * 0.8)
            railGroup.add(topCap)

            // Support posts with alternating warning bands along the rail length
            const postCount = 6
            for (let i = 0; i < postCount; i++) {
                const t = i / (postCount - 1)
                const px = laneEndX + t * laneLength
                const isEntrance = i === postCount - 1
                const postMat = isEntrance ? ulisBlueMat : amberMat
                const post = new THREE.Mesh(
                    new THREE.BoxGeometry(railThickness * 1.15, railThickness * 1.24, railHeight * 1.08),
                    postMat,
                )
                post.position.set(px, railY, railHeight * 0.54)
                railGroup.add(post)

                const cap = new THREE.Mesh(
                    new THREE.BoxGeometry(railThickness * 0.9, railThickness * 1.0, 0.12),
                    creamMat,
                )
                cap.position.set(px, railY, railHeight * 1.12)
                railGroup.add(cap)
            }
            return railGroup
        }
        group.add(buildSideRail(southRailY), buildSideRail(northRailY))

        // Rear backstop wall behind pins with bold striped bumper bar
        const backWall = new THREE.Mesh(
            new THREE.BoxGeometry(backstopThickness, backstopLength, backstopHeight),
            creamMat,
        )
        backWall.position.set(backstopX, laneCenterY, backstopHeight * 0.5)
        group.add(backWall)

        const backCap = new THREE.Mesh(
            new THREE.BoxGeometry(backstopThickness * 1.12, backstopLength + 0.16, 0.2),
            ulisBlueMat,
        )
        backCap.position.set(backstopX, laneCenterY, backstopHeight + 0.08)
        group.add(backCap)

        const stripeCount = 5
        const stripeStep = (backstopLength - 0.8) / stripeCount
        for (let s = 0; s < stripeCount; s++) {
            const sy = laneCenterY - (backstopLength - 0.8) * 0.5 + stripeStep * (s + 0.5)
            const stripe = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, stripeStep * 0.58, 0.54),
                s % 2 === 0 ? orangeMat : amberMat,
            )
            stripe.position.set(backstopX + backstopThickness * 0.5 + 0.02, sy, backstopHeight * 0.48)
            group.add(stripe)
        }

        group.traverse((obj) => {
            if (obj.isMesh) {
                obj.castShadow = true
                obj.receiveShadow = true
            }
        })

        this.container.add(group)
        this.bowlingBarriers = {
            group,
            materials: [creamMat, orangeMat, amberMat, ulisBlueMat, laneMat],
            textures: [laneTexture],
        }
    }

    destroy()
    {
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
        // Set up
        this.brickWalls = {}
        this.brickWalls.x = this.x + 15
        this.brickWalls.y = this.y + 14
        this.brickWalls.items = []

        // Brick options
        const brickBase = this.resources.items.brickBase?.scene
        const brickCol = this.resources.items.brickCollision?.scene
        if (!brickBase || !brickCol) return

        this.brickWalls.brickOptions = {
            base: brickBase,
            collision: brickCol,
            offset: new THREE.Vector3(0, 0, 0.1),
            rotation: new THREE.Euler(0, 0, 0),
            duplicated: true,
            shadow: { sizeX: 1.2, sizeY: 1.8, offsetZ: - 0.15, alpha: 0.35 },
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

        // Reset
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

        // Reset area
        this.brickWalls.resetArea = this.areas.add({
            position: new THREE.Vector2(this.brickWalls.x, this.brickWalls.y),
            halfExtents: new THREE.Vector2(2, 2)
        })
        this.brickWalls.resetArea.on('interact', () =>
        {
            this.brickWalls.reset()
        })

        // Reset label
        this.brickWalls.areaLabelMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: this.resources.items.areaResetTexture }))
        this.brickWalls.areaLabelMesh.position.x = this.brickWalls.x
        this.brickWalls.areaLabelMesh.position.y = this.brickWalls.y
        this.brickWalls.areaLabelMesh.matrixAutoUpdate = false
        this.brickWalls.areaLabelMesh.updateMatrix()
        this.container.add(this.brickWalls.areaLabelMesh)

        // Debug
        if(this.debugFolder)
        {
            this.debugFolder.add(this.brickWalls, 'reset').name('brickWalls reset')
        }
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
                shadow: { sizeX: 1.4, sizeY: 1.4, offsetZ: - 0.15, alpha: 0.35 },
                mass: 0.1,
                soundName: 'bowlingPin'
                // sleep: false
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
            shadow: { sizeX: 1.5, sizeY: 1.5, offsetZ: - 0.15, alpha: 0.35 },
            mass: 1,
            soundName: 'bowlingBall'
            // sleep: false
        })

        // Reset
        this.bowling.reset = () =>
        {
            // Reset pins
            for(const _pin of this.bowling.pins.items)
            {
                _pin?.collision?.reset?.()
            }

            // Reset ball
            this.bowling.ball?.collision?.reset?.()
        }

        // Reset area
        this.bowling.resetArea = this.areas.add({
            position: new THREE.Vector2(this.bowling.x, this.bowling.y),
            halfExtents: new THREE.Vector2(2, 2)
        })
        this.bowling.resetArea.on('interact', () =>
        {
            this.bowling.reset()
        })

        // Reset label
        this.bowling.areaLabelMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.72), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: this.resources.items.areaResetTexture }))
        this.bowling.areaLabelMesh.position.x = this.bowling.x
        this.bowling.areaLabelMesh.position.y = this.bowling.y
        this.bowling.areaLabelMesh.matrixAutoUpdate = false
        this.bowling.areaLabelMesh.updateMatrix()
        this.container.add(this.bowling.areaLabelMesh)

        // Debug
        if(this.debugFolder)
        {
            this.debugFolder.add(this.bowling, 'reset').name('bowling reset')
        }
    }
}
