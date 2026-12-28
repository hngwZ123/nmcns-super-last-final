import EventEmitter from '../Utils/EventEmitter.js'

export default class Controls extends EventEmitter {
    constructor(_options) {
        super()

        this.config = _options.config
        this.sizes = _options.sizes
        this.time = _options.time
        this.camera = _options.camera
        this.sounds = _options.sounds
        this.signal = _options.signal
        this.mountContainer = _options.mountContainer || document.body
        this.paused = false

        this.setActions()
        this.setKeyboard()
    }

    resetActions() {
        this.actions.up = false
        this.actions.right = false
        this.actions.down = false
        this.actions.left = false
        this.actions.brake = false
        this.actions.boost = false
    }

    setPaused(value) {
        this.paused = Boolean(value)
        if (this.paused) {
            this.resetActions()
        }
    }

    setActions() {
        this.actions = {
            up: false,
            right: false,
            down: false,
            left: false,
            brake: false,
            boost: false,
        }

        document.addEventListener(
            'visibilitychange',
            () => {
                if (!document.hidden) {
                    this.resetActions()
                }
            },
            this.signal ? { signal: this.signal } : undefined,
        )
    }

    setKeyboard() {
        this.keyboard = {}
        this.keyboard.events = {}

        this.keyboard.events.keyDown = (_event) => {
            if (this.paused) return
            const target = _event.target
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.tagName === 'SELECT' ||
                    target.isContentEditable)
            ) {
                return
            }

            switch (_event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.camera.pan.reset()
                    this.actions.up = true
                    break
                case 'ArrowRight':
                case 'KeyD':
                    this.actions.right = true
                    break
                case 'ArrowDown':
                case 'KeyS':
                    this.camera.pan.reset()
                    this.actions.down = true
                    break
                case 'ArrowLeft':
                case 'KeyA':
                    this.actions.left = true
                    break
                case 'ControlLeft':
                case 'ControlRight':
                case 'Space':
                    if (['Space', 'ArrowUp', 'ArrowDown'].includes(_event.code)) {
                        _event.preventDefault()
                    }
                    this.actions.brake = true
                    break
                case 'ShiftLeft':
                case 'ShiftRight':
                    this.actions.boost = true
                    break
            }
        }

        this.keyboard.events.keyUp = (_event) => {
            switch (_event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.actions.up = false
                    break
                case 'ArrowRight':
                case 'KeyD':
                    this.actions.right = false
                    break
                case 'ArrowDown':
                case 'KeyS':
                    this.actions.down = false
                    break
                case 'ArrowLeft':
                case 'KeyA':
                    this.actions.left = false
                    break
                case 'ControlLeft':
                case 'ControlRight':
                case 'Space':
                    this.actions.brake = false
                    break
                case 'ShiftLeft':
                case 'ShiftRight':
                    this.actions.boost = false
                    break
                case 'KeyR':
                    if (!this.paused) this.trigger('action', ['reset'])
                    break
            }
        }

        const opts = this.signal ? { signal: this.signal } : undefined
        document.addEventListener('keydown', this.keyboard.events.keyDown, opts)
        document.addEventListener('keyup', this.keyboard.events.keyUp, opts)
    }

    setTouch() {
        // React touch controls call this.actions directly for zero DOM leak & crisp Vietnamese styling
        this.touch = {
            reveal: () => {},
        }
    }

    destroy() {
        this.resetActions()
    }
}
