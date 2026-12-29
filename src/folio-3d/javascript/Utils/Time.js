import EventEmitter from './EventEmitter.js'

export default class Time extends EventEmitter {
    constructor(_options = {}) {
        super()
        this.isSoftwareGl = Boolean(_options.isSoftwareGl)
        this.getRenderer = _options.getRenderer || null
        this.start = performance.now()
        this.current = this.start
        this.elapsed = 0
        this.delta = 16.6667
        this.stopped = false
        this.rafId = 0
        this.timeoutId = 0
        this.tick = this.tick.bind(this)
        this.scheduleNext()
    }

    scheduleNext() {
        if (this.stopped) return
        if (this.isSoftwareGl && this.getRenderer) {
            const renderer = this.getRenderer()
            const gl = renderer?.getContext?.()
            if (gl && typeof gl.fenceSync === 'function') {
                const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
                gl.flush()
                const poll = () => {
                    if (this.stopped) {
                        if (sync) gl.deleteSync(sync)
                        return
                    }
                    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS)
                    if (state === gl.UNSIGNALED) {
                        this.timeoutId = window.setTimeout(poll, 5)
                    } else {
                        if (sync) gl.deleteSync(sync)
                        this.timeoutId = window.setTimeout(this.tick, 60)
                    }
                }
                this.timeoutId = window.setTimeout(poll, 5)
                return
            }
            this.timeoutId = window.setTimeout(this.tick, 80)
            return
        }
        this.rafId = window.requestAnimationFrame(this.tick)
    }

    tick() {
        if (this.stopped) return
        const current = performance.now()
        let delta = current - this.current
        if (!Number.isFinite(delta) || delta < 1) {
            delta = 1
        } else if (delta > 50) {
            delta = 50
        }
        this.delta = delta
        this.elapsed = current - this.start
        this.current = current
        this.trigger('tick')
        this.scheduleNext()
    }

    stop() {
        this.stopped = true
        if (this.rafId) window.cancelAnimationFrame(this.rafId)
        if (this.timeoutId) window.clearTimeout(this.timeoutId)
    }
}
