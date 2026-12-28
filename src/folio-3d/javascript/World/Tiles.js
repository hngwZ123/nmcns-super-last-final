import * as THREE from 'three'

export default class Tiles
{
    constructor(_options)
    {
        // Options
        this.resources = _options.resources
        this.objects = _options.objects
        this.materials = _options.materials
        this.debug = _options.debug

        // Set up
        this.container = new THREE.Object3D()
        this.container.matrixAutoUpdate = false
        this.items = []
        this.interDistance = 1.65
        this.tangentDistance = 0.28
        this.positionRandomess = 0.26
        this.rotationRandomess = 0.14
        this.proceduralGeos = []

        this.setModels()
    }

    setModels()
    {
        this.models = {}

        this.models.items = [
            {
                base: this.resources.items.tilesABase?.scene,
                collision: this.resources.items.tilesACollision?.scene,
                chances: 8
            },
            {
                base: this.resources.items.tilesBBase?.scene,
                collision: this.resources.items.tilesBCollision?.scene,
                chances: 1
            },
            {
                base: this.resources.items.tilesCBase?.scene,
                collision: this.resources.items.tilesCCollision?.scene,
                chances: 2
            },
            {
                base: this.resources.items.tilesDBase?.scene,
                collision: this.resources.items.tilesDCollision?.scene,
                chances: 4
            },
            {
                base: this.resources.items.tilesEBase?.scene,
                collision: this.resources.items.tilesECollision?.scene,
                chances: 2
            }
        ].filter((_item) => _item.base?.children?.length && _item.collision?.children?.length)

        const totalChances = this.models.items.reduce((_totalChances, _item) => _totalChances + _item.chances, 0) || 1
        let chances = 0
        this.models.items = this.models.items.map((_item) =>
        {
            _item.minChances = chances
            chances += _item.chances / totalChances
            _item.maxChances = chances
            _item.rotationIndex = 0
            return _item
        })

        this.models.pick = () =>
        {
            if (this.models.items.length === 0) return null
            const random = Math.random()
            const model =
                this.models.items.find((_item) => random >= _item.minChances && random <= _item.maxChances) ||
                this.models.items[this.models.items.length - 1]
            model.rotationIndex++
            if(model.rotationIndex > 3) model.rotationIndex = 0
            return model
        }
    }

    ensureProceduralGeometry()
    {
        if (this.proceduralGeos.length) return

        // Slightly beveled cream-white stepping stone tiles matching original Bruno Simon paths
        const shapes = [
            // Full slightly rounded square tile
            (() => {
                const s = new THREE.Shape()
                const r = 0.56
                s.moveTo(-r, -r)
                s.lineTo(r, -r)
                s.lineTo(r, r)
                s.lineTo(-r, r)
                s.closePath()
                return s
            })(),
            // Slightly narrower rectangular paving stone
            (() => {
                const s = new THREE.Shape()
                s.moveTo(-0.58, -0.44)
                s.lineTo(0.56, -0.48)
                s.lineTo(0.52, 0.46)
                s.lineTo(-0.52, 0.48)
                s.closePath()
                return s
            })(),
            // Subtle chipped corner tile for natural character
            (() => {
                const s = new THREE.Shape()
                s.moveTo(-0.54, -0.5)
                s.lineTo(0.52, -0.5)
                s.lineTo(0.54, 0.34)
                s.lineTo(0.32, 0.54)
                s.lineTo(-0.54, 0.5)
                s.closePath()
                return s
            })(),
        ]

        for (const sh of shapes) {
            const geo = new THREE.ExtrudeGeometry(sh, {
                depth: 0.055,
                bevelEnabled: true,
                bevelThickness: 0.018,
                bevelSize: 0.025,
                bevelSegments: 1,
                steps: 1,
            })
            geo.computeVertexNormals()
            this.proceduralGeos.push(geo)
        }
    }

    add(_options)
    {
        const tilePath = {}
        tilePath.start = _options.start
        tilePath.delta = _options.delta

        tilePath.distance = tilePath.delta.length()
        if (tilePath.distance < 0.5) return
        tilePath.count = Math.floor(tilePath.distance / this.interDistance)
        tilePath.directionVector = tilePath.delta.clone().normalize()
        tilePath.interVector = tilePath.directionVector.clone().multiplyScalar(this.interDistance)
        tilePath.centeringVector = tilePath.delta.clone().sub(tilePath.interVector.clone().multiplyScalar(tilePath.count))
        tilePath.tangentVector = tilePath.directionVector.clone().rotateAround(new THREE.Vector2(0, 0), Math.PI * 0.5).multiplyScalar(this.tangentDistance)
        tilePath.angle = tilePath.directionVector.angle()

        const useProcedural = this.models.items.length === 0
        if (useProcedural) {
            this.ensureProceduralGeometry()
        }

        const tileMat =
            this.materials?.shades?.items?.white ||
            new THREE.MeshBasicMaterial({ color: '#f0e6da' })

        for(let i = 0; i < tilePath.count; i++)
        {
            const position = tilePath.start.clone().add(tilePath.interVector.clone().multiplyScalar(i)).add(tilePath.centeringVector)
            position.x += (Math.random() - 0.5) * this.positionRandomess
            position.y += (Math.random() - 0.5) * this.positionRandomess

            const sideSign = i % 2 === 0 ? 1 : -1
            position.add(tilePath.tangentVector.clone().multiplyScalar(sideSign))

            let rotation = tilePath.angle + (Math.random() - 0.5) * this.rotationRandomess

            if (useProcedural) {
                const geoIdx = i % 7 === 4 ? 2 : i % 3 === 1 ? 1 : 0
                const geo = this.proceduralGeos[geoIdx]
                const mesh = new THREE.Mesh(geo, tileMat)
                const scale = 0.88 + (Math.sin(i * 3.7) * 0.5 + 0.5) * 0.22
                mesh.scale.set(scale, scale, 1)
                mesh.position.set(position.x, position.y, 0.008)
                mesh.rotation.z = rotation + (Math.floor(Math.random() * 4) * Math.PI * 0.5)
                mesh.matrixAutoUpdate = false
                mesh.updateMatrix()
                this.container.add(mesh)
                this.items.push(mesh)
            } else {
                const model = this.models.pick()
                rotation += model.rotationIndex / 4 * Math.PI * 2
                this.objects.add({
                    base: model.base,
                    collision: model.collision,
                    offset: new THREE.Vector3(position.x, position.y, 0),
                    rotation: new THREE.Euler(0, 0, rotation),
                    duplicated: true,
                    mass: 0
                })
            }
        }
    }

    destroy()
    {
        this.proceduralGeos.forEach((g) => g.dispose())
        this.proceduralGeos = []
    }
}
