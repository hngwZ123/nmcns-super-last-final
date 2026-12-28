import EventEmitter from './EventEmitter.js'

export default class Sizes extends EventEmitter {
    constructor(_options = {}) {
        super()
        this.container = _options.container || document.documentElement
        this.viewport = { width: 1, height: 1 }
        this.width = window.innerWidth
        this.height = window.innerHeight

        this.resize = this.resize.bind(this)
        window.addEventListener('resize', this.resize)
        this.resize()
    }

    resize() {
        const w = this.container?.clientWidth || window.innerWidth
        const h = this.container?.clientHeight || window.innerHeight
        this.viewport.width = Math.max(1, w)
        this.viewport.height = Math.max(1, h)
        this.width = this.viewport.width
        this.height = this.viewport.height
        this.trigger('resize')
    }

    destroy() {
        window.removeEventListener('resize', this.resize)
    }
}
