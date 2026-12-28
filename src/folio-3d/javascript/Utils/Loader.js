import EventEmitter from './EventEmitter.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'

export default class Loader extends EventEmitter {
    constructor() {
        super()
        this.toLoad = 0
        this.loaded = 0
        this.items = {}
        this.disposed = false
        this.setLoaders()
    }

    setLoaders() {
        this.loaders = []

        // Images
        this.loaders.push({
            extensions: ['jpg', 'png', 'webp'],
            action: (_resource) => {
                const image = new Image()
                image.addEventListener('load', () => {
                    if (this.disposed) return
                    if (image.naturalWidth > 0 && image.naturalHeight > 0) {
                        this.fileLoadEnd(_resource, image)
                    } else {
                        console.warn(`[Folio3D] Decoded empty image ${_resource.source}`)
                        this.fileLoadEnd(_resource, null)
                    }
                })
                image.addEventListener('error', () => {
                    console.warn(`[Folio3D] Failed to load image ${_resource.source}`)
                    if (!this.disposed) this.fileLoadEnd(_resource, null)
                })
                image.src = _resource.source
            },
        })

        // Draco
        const dracoLoader = new DRACOLoader()
        dracoLoader.setDecoderPath('/folio-3d/draco/')
        this.dracoLoader = dracoLoader

        this.loaders.push({
            extensions: ['drc'],
            action: (_resource) => {
                dracoLoader.load(
                    _resource.source,
                    (_data) => {
                        if (!this.disposed) this.fileLoadEnd(_resource, _data)
                    },
                    undefined,
                    (_err) => {
                        console.warn(`[Folio3D] Failed to load DRC ${_resource.source}:`, _err)
                        if (!this.disposed) this.fileLoadEnd(_resource, null)
                    },
                )
            },
        })

        // GLTF
        const gltfLoader = new GLTFLoader()
        gltfLoader.setDRACOLoader(dracoLoader)
        this.loaders.push({
            extensions: ['glb', 'gltf'],
            action: (_resource) => {
                gltfLoader.load(
                    _resource.source,
                    (_data) => {
                        if (!this.disposed) this.fileLoadEnd(_resource, _data)
                    },
                    undefined,
                    (_err) => {
                        console.warn(`[Folio3D] Failed to load GLB ${_resource.source}:`, _err)
                        if (!this.disposed) this.fileLoadEnd(_resource, null)
                    },
                )
            },
        })
    }

    load(_resources = []) {
        if (_resources.length === 0) {
            this.trigger('end')
            return
        }
        for (const _resource of _resources) {
            this.toLoad++
            const extensionMatch = _resource.source.match(/\.([a-z]+)(?:\?.*)?$/i)
            if (extensionMatch && extensionMatch[1]) {
                const extension = extensionMatch[1].toLowerCase()
                const loader = this.loaders.find((_loader) =>
                    _loader.extensions.includes(extension),
                )
                if (loader) {
                    loader.action(_resource)
                } else {
                    this.fileLoadEnd(_resource, null)
                }
            } else {
                this.fileLoadEnd(_resource, null)
            }
        }
    }

    fileLoadEnd(_resource, _data) {
        this.loaded++
        if (_data !== null) {
            this.items[_resource.name] = _data
        }
        this.trigger('fileEnd', [_resource, _data])
        if (this.loaded === this.toLoad) {
            this.trigger('end')
        }
    }

    dispose() {
        this.disposed = true
        try {
            this.dracoLoader?.dispose()
        } catch {
            // ignore
        }
    }
}
