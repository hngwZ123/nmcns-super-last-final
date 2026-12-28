import * as THREE from 'three'
import Loader from './Utils/Loader.js'
import EventEmitter from './Utils/EventEmitter.js'
import {
    makeAreaPadLabelTexture,
    makeKeyHintTexture,
    makeKeyIconTexture,
} from '../utils/canvasLabels'
import {
    createProceduralMatcapTexture,
    isValidLoadedImage,
} from '../utils/proceduralFallbacks'

export default class Resources extends EventEmitter {
    constructor() {
        super()

        this.loader = new Loader()
        this.items = {}

        // Pre-seed crisp Vietnamese Be Vietnam Pro procedural textures for interactive areas
        this.items.areaKeyEnterTexture = makeKeyIconTexture('↵')
        this.items.areaEnterTexture = makeKeyHintTexture('NHẤN ENTER')
        this.items.areaOpenTexture = makeAreaPadLabelTexture('MỞ XEM')
        this.items.areaResetTexture = makeAreaPadLabelTexture('ĐẶT LẠI')
        this.items.areaQuestionMarkTexture = makeKeyIconTexture('?')

        this.loader.load([
            // Matcaps
            { name: 'matcapBeige', source: '/folio-3d/models/matcaps/beige.png', type: 'texture' },
            { name: 'matcapBlack', source: '/folio-3d/models/matcaps/black.png', type: 'texture' },
            { name: 'matcapOrange', source: '/folio-3d/models/matcaps/orange.png', type: 'texture' },
            { name: 'matcapRed', source: '/folio-3d/models/matcaps/red.png', type: 'texture' },
            { name: 'matcapWhite', source: '/folio-3d/models/matcaps/white.png', type: 'texture' },
            { name: 'matcapGreen', source: '/folio-3d/models/matcaps/green.png', type: 'texture' },
            { name: 'matcapBrown', source: '/folio-3d/models/matcaps/brown.png', type: 'texture' },
            { name: 'matcapGray', source: '/folio-3d/models/matcaps/gray.png', type: 'texture' },
            { name: 'matcapEmeraldGreen', source: '/folio-3d/models/matcaps/emeraldGreen.png', type: 'texture' },
            { name: 'matcapPurple', source: '/folio-3d/models/matcaps/purple.png', type: 'texture' },
            { name: 'matcapBlue', source: '/folio-3d/models/matcaps/blue.png', type: 'texture' },
            { name: 'matcapYellow', source: '/folio-3d/models/matcaps/yellow.png', type: 'texture' },
            { name: 'matcapMetal', source: '/folio-3d/models/matcaps/metal.png', type: 'texture' },

            // Intro static & arrow keycap
            { name: 'introStaticBase', source: '/folio-3d/models/intro/static/base.glb' },
            { name: 'introStaticCollision', source: '/folio-3d/models/intro/static/collision.glb' },
            { name: 'introStaticFloorShadow', source: '/folio-3d/models/intro/static/floorShadow.png', type: 'texture' },
            { name: 'introInstructionsLabels', source: '/folio-3d/models/intro/instructions/labels.glb' },
            { name: 'introArrowKeyBase', source: '/folio-3d/models/intro/arrowKey/base.glb' },
            { name: 'introArrowKeyCollision', source: '/folio-3d/models/intro/arrowKey/collision.glb' },

            // Crossroads
            { name: 'crossroadsStaticBase', source: '/folio-3d/models/crossroads/static/base.glb' },
            { name: 'crossroadsStaticCollision', source: '/folio-3d/models/crossroads/static/collision.glb' },
            { name: 'crossroadsStaticFloorShadow', source: '/folio-3d/models/crossroads/static/floorShadow.png', type: 'texture' },

            // Car (default)
            { name: 'carDefaultChassis', source: '/folio-3d/models/car/default/chassis.glb' },
            { name: 'carDefaultWheel', source: '/folio-3d/models/car/default/wheel.glb' },
            { name: 'carDefaultBackLightsBrake', source: '/folio-3d/models/car/default/backLightsBrake.glb' },
            { name: 'carDefaultBackLightsReverse', source: '/folio-3d/models/car/default/backLightsReverse.glb' },
            { name: 'carDefaultAntena', source: '/folio-3d/models/car/default/antena.glb' },

            // Projects board & distinctions
            { name: 'projectsBoardStructure', source: '/folio-3d/models/projects/board/structure.glb' },
            { name: 'projectsBoardCollision', source: '/folio-3d/models/projects/board/collision.glb' },
            { name: 'projectsBoardStructureFloorShadow', source: '/folio-3d/models/projects/board/floorShadow.png', type: 'texture' },
            { name: 'projectsBoardPlane', source: '/folio-3d/models/projects/board/plane.glb' },
            { name: 'projectsDistinctionsAwwwardsBase', source: '/folio-3d/models/projects/distinctions/awwwards/base.glb' },
            { name: 'projectsDistinctionsAwwwardsCollision', source: '/folio-3d/models/projects/distinctions/awwwards/collision.glb' },
            { name: 'projectsDistinctionsFWABase', source: '/folio-3d/models/projects/distinctions/fwa/base.glb' },
            { name: 'projectsDistinctionsFWACollision', source: '/folio-3d/models/projects/distinctions/fwa/collision.glb' },
            { name: 'projectsDistinctionsCSSDABase', source: '/folio-3d/models/projects/distinctions/cssda/base.glb' },
            { name: 'projectsDistinctionsCSSDACollision', source: '/folio-3d/models/projects/distinctions/cssda/collision.glb' },

            // Information static base (keeps tactile desk/pedestal, replaces text labels with Vietnamese!)
            { name: 'informationStaticBase', source: '/folio-3d/models/information/static/base.glb' },
            { name: 'informationStaticCollision', source: '/folio-3d/models/information/static/collision.glb' },
            { name: 'informationStaticFloorShadow', source: '/folio-3d/models/information/static/floorShadow.png', type: 'texture' },
            { name: 'thapRuaModel', source: '/folio-3d/models/thapRua/thap_rua.glb' },

            // Playground
            { name: 'playgroundStaticBase', source: '/folio-3d/models/playground/static/base.glb' },
            { name: 'playgroundStaticCollision', source: '/folio-3d/models/playground/static/collision.glb' },
            { name: 'playgroundStaticFloorShadow', source: '/folio-3d/models/playground/static/floorShadow.png', type: 'texture' },

            // Physics props
            { name: 'brickBase', source: '/folio-3d/models/brick/base.glb' },
            { name: 'brickCollision', source: '/folio-3d/models/brick/collision.glb' },
            { name: 'hornBase', source: '/folio-3d/models/horn/base.glb' },
            { name: 'hornCollision', source: '/folio-3d/models/horn/collision.glb' },
            { name: 'webbyTrophyBase', source: '/folio-3d/models/webbyTrophy/base.glb' },
            { name: 'webbyTrophyCollision', source: '/folio-3d/models/webbyTrophy/collision.glb' },
            { name: 'lemonBase', source: '/folio-3d/models/lemon/base.glb' },
            { name: 'lemonCollision', source: '/folio-3d/models/lemon/collision.glb' },
            { name: 'bowlingBallBase', source: '/folio-3d/models/bowlingBall/base.glb' },
            { name: 'bowlingBallCollision', source: '/folio-3d/models/bowlingBall/collision.glb' },
            { name: 'bowlingPinBase', source: '/folio-3d/models/bowlingPin/base.glb' },
            { name: 'bowlingPinCollision', source: '/folio-3d/models/bowlingPin/collision.glb' },

            // Tiles
            { name: 'tilesABase', source: '/folio-3d/models/tiles/a/base.glb' },
            { name: 'tilesACollision', source: '/folio-3d/models/tiles/a/collision.glb' },
            { name: 'tilesBBase', source: '/folio-3d/models/tiles/b/base.glb' },
            { name: 'tilesBCollision', source: '/folio-3d/models/tiles/b/collision.glb' },
            { name: 'tilesCBase', source: '/folio-3d/models/tiles/c/base.glb' },
            { name: 'tilesCCollision', source: '/folio-3d/models/tiles/c/collision.glb' },
            { name: 'tilesDBase', source: '/folio-3d/models/tiles/d/base.glb' },
            { name: 'tilesDCollision', source: '/folio-3d/models/tiles/d/collision.glb' },
            { name: 'tilesEBase', source: '/folio-3d/models/tiles/e/base.glb' },
            { name: 'tilesECollision', source: '/folio-3d/models/tiles/e/collision.glb' },
        ])

        this.loader.on('fileEnd', (_resource, _data) => {
            if (_data !== null) {
                this.items[_resource.name] = _data
                if (_resource.type === 'texture') {
                    if (isValidLoadedImage(_data)) {
                        const texture = new THREE.Texture(_data)
                        if (_resource.name.startsWith('matcap')) {
                            texture.colorSpace = THREE.SRGBColorSpace
                        }
                        texture.needsUpdate = true
                        this.items[`${_resource.name}Texture`] = texture
                    } else if (_resource.name.startsWith('matcap')) {
                        const key = _resource.name.replace(/^matcap/, '')
                        const matcapKey = `${key.charAt(0).toLowerCase()}${key.slice(1)}`
                        this.items[`${_resource.name}Texture`] = createProceduralMatcapTexture(matcapKey)
                    }
                }
            } else if (_resource.type === 'texture' && _resource.name.startsWith('matcap')) {
                const key = _resource.name.replace(/^matcap/, '')
                const matcapKey = `${key.charAt(0).toLowerCase()}${key.slice(1)}`
                this.items[`${_resource.name}Texture`] = createProceduralMatcapTexture(matcapKey)
            }
            this.trigger('progress', [this.loader.loaded / this.loader.toLoad])
        })

        this.loader.on('end', () => {
            this.trigger('ready')
        })
    }

    dispose() {
        this.loader.dispose()
        Object.values(this.items).forEach((item) => {
            if (item && typeof item.dispose === 'function') {
                try {
                    item.dispose()
                } catch {
                    // ignore
                }
            }
        })
    }
}
