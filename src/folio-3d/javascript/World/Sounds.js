import { Howl, Howler } from 'howler'
import { webAudioSynth } from '../../utils/webAudioSynth'

export default class Sounds
{
    constructor(_options)
    {
        // Options
        this.time = _options.time
        this.debug = _options.debug
        this.signal = _options.signal
        this.onMuteChange = _options.onMuteChange

        // Debug
        if(this.debug)
        {
            this.debugFolder = this.debug.addFolder('sounds')
        }

        // Set up
        this.items = []
        this.unlocked = false
        this.startupPlayed = false
        this.destroyed = false

        this.setSettings()
        this.setMasterVolume()
        this.setMute()
        this.setEngine()
        this.setUnlockListeners()
    }

    setSettings()
    {
        this.settings = [
            {
                name: 'reveal',
                sounds: ['/folio-3d/sounds/reveal/reveal-1.mp3'],
                minDelta: 100,
                velocityMin: 0,
                velocityMultiplier: 1,
                volumeMin: 0.75,
                volumeMax: 1,
                rateMin: 1,
                rateMax: 1
            },
            {
                name: 'brick',
                sounds: [
                    '/folio-3d/sounds/bricks/brick-1.mp3',
                    '/folio-3d/sounds/bricks/brick-2.mp3',
                    '/folio-3d/sounds/bricks/brick-3.mp3',
                    '/folio-3d/sounds/bricks/brick-4.mp3',
                    '/folio-3d/sounds/bricks/brick-5.mp3',
                    '/folio-3d/sounds/bricks/brick-6.mp3',
                    '/folio-3d/sounds/bricks/brick-7.mp3',
                    '/folio-3d/sounds/bricks/brick-8.mp3'
                ],
                minDelta: 90,
                velocityMin: 1,
                velocityMultiplier: 0.75,
                volumeMin: 0.25,
                volumeMax: 0.9,
                rateMin: 0.65,
                rateMax: 1.05
            },
            {
                name: 'bowlingPin',
                sounds: ['/folio-3d/sounds/bowling/pin-1.mp3'],
                minDelta: 25,
                velocityMin: 0.8,
                velocityMultiplier: 0.55,
                volumeMin: 0.4,
                volumeMax: 1,
                rateMin: 0.65,
                rateMax: 1.15
            },
            {
                name: 'bowlingBall',
                sounds: ['/folio-3d/sounds/bowling/pin-1.mp3'],
                minDelta: 40,
                velocityMin: 0.8,
                velocityMultiplier: 0.5,
                volumeMin: 0.4,
                volumeMax: 1,
                rateMin: 0.22,
                rateMax: 0.38
            },
            {
                name: 'carHit',
                sounds: [
                    '/folio-3d/sounds/car-hits/car-hit-1.mp3',
                    '/folio-3d/sounds/car-hits/car-hit-2.mp3',
                    '/folio-3d/sounds/car-hits/car-hit-3.mp3',
                    '/folio-3d/sounds/car-hits/car-hit-4.mp3',
                    '/folio-3d/sounds/car-hits/car-hit-5.mp3'
                ],
                minDelta: 100,
                velocityMin: 1.6,
                velocityMultiplier: 0.9,
                volumeMin: 0.25,
                volumeMax: 0.75,
                rateMin: 0.55,
                rateMax: 0.95
            },
            {
                name: 'woodHit',
                sounds: ['/folio-3d/sounds/wood-hits/wood-hit-1.mp3'],
                minDelta: 35,
                velocityMin: 0.8,
                velocityMultiplier: 1,
                volumeMin: 0.5,
                volumeMax: 1,
                rateMin: 0.8,
                rateMax: 1.4
            },
            {
                name: 'screech',
                sounds: ['/folio-3d/sounds/screeches/screech-1.mp3'],
                minDelta: 1200,
                velocityMin: 0,
                velocityMultiplier: 1,
                volumeMin: 0.55,
                volumeMax: 0.8,
                rateMin: 0.92,
                rateMax: 1.12
            },
            {
                name: 'uiArea',
                sounds: ['/folio-3d/sounds/ui/area-1.mp3'],
                minDelta: 80,
                velocityMin: 0,
                velocityMultiplier: 1,
                volumeMin: 0.55,
                volumeMax: 0.75,
                rateMin: 0.95,
                rateMax: 1.05
            },
            {
                name: 'carHorn1',
                sounds: ['/folio-3d/sounds/car-horns/car-horn-1.mp3'],
                minDelta: 120,
                velocityMin: 0,
                velocityMultiplier: 1,
                volumeMin: 0.9,
                volumeMax: 1,
                rateMin: 0.96,
                rateMax: 1.04
            },
            {
                name: 'carHorn2',
                sounds: ['/folio-3d/sounds/car-horns/car-horn-2.mp3'],
                minDelta: 120,
                velocityMin: 0,
                velocityMultiplier: 1,
                volumeMin: 0.9,
                volumeMax: 1,
                rateMin: 1,
                rateMax: 1
            },
            {
                name: 'horn',
                sounds: [
                    '/folio-3d/sounds/horns/horn-1.mp3',
                    '/folio-3d/sounds/horns/horn-2.mp3',
                    '/folio-3d/sounds/horns/horn-3.mp3'
                ],
                minDelta: 100,
                velocityMin: 1,
                velocityMultiplier: 0.75,
                volumeMin: 0.5,
                volumeMax: 1,
                rateMin: 0.75,
                rateMax: 1.05
            }
        ]

        for(const _settings of this.settings)
        {
            this.add(_settings)
        }
    }

    setMasterVolume()
    {
        this.masterVolume = 0.55
        Howler.volume(this.masterVolume)

        window.requestAnimationFrame(() =>
        {
            if (!this.destroyed) {
                Howler.volume(this.masterVolume)
            }
        })

        if(this.debug)
        {
            this.debugFolder.add(this, 'masterVolume').step(0.001).min(0).max(1).onChange(() =>
            {
                Howler.volume(this.masterVolume)
            })
        }
    }

    setMute()
    {
        this.muted = false
        Howler.mute(this.muted)
        webAudioSynth.setMuted(this.muted)

        this.toggleMute = () => {
            this.setMuted(!this.muted)
            return this.muted
        }

        this.setMuted = (_muted) => {
            this.muted = Boolean(_muted)
            Howler.mute(document.hidden ? true : this.muted)
            webAudioSynth.setMuted(this.muted)
            if (!this.muted) {
                this.unlock()
            }
            this.onMuteChange?.(this.muted)
        }

        const opts = this.signal ? { signal: this.signal } : undefined
        window.addEventListener('keydown', (_event) => {
            if(_event.code === 'KeyM') {
                const target = _event.target
                if(target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
                this.toggleMute()
            }
        }, opts)

        document.addEventListener('visibilitychange', () => {
            if(document.hidden) {
                Howler.mute(true)
                webAudioSynth.setMuted(true)
            } else {
                Howler.mute(this.muted)
                webAudioSynth.setMuted(this.muted)
            }
        }, opts)
    }

    setUnlockListeners()
    {
        const onUserGesture = () => {
            this.unlock()
        }

        const opts = this.signal ? { once: true, signal: this.signal, passive: true } : { once: true, passive: true }
        window.addEventListener('pointerdown', onUserGesture, opts)
        window.addEventListener('keydown', onUserGesture, opts)
        window.addEventListener('touchstart', onUserGesture, opts)
    }

    unlock()
    {
        if (this.destroyed) return

        try {
            if (Howler.ctx && Howler.ctx.state === 'suspended') {
                Howler.ctx.resume().catch(() => {})
            }
        } catch {}

        webAudioSynth.unlock()

        this.unlocked = true
        this.startEngineLoops()

        if (!this.startupPlayed && !this.muted && this.engine?.startup) {
            const tryPlayStartup = () => {
                if (this.destroyed || this.startupPlayed || this.muted) return
                this.startupPlayed = true
                try {
                    this.engine.startup.volume(0.45 * Math.max(this.engine.volume.master, 0.55))
                    this.engine.startup.play()
                } catch {}
            }

            if (this.engine.startup.state() === 'loaded') {
                tryPlayStartup()
            } else {
                this.engine.startup.once('load', tryPlayStartup)
            }
        }
    }

    startEngineLoops()
    {
        if (this.destroyed || !this.engine?.layers) return
        for (const layer of this.engine.layers) {
            if (layer.failed) continue
            if (layer.sound.state() === 'loaded' && !layer.sound.playing()) {
                try {
                    layer.sound.play()
                } catch {}
            }
        }
    }

    setEngine()
    {
        this.engine = {}

        this.engine.progress = 0
        this.engine.progressEasingUp = 0.25
        this.engine.progressEasingDown = 0.12

        this.engine.speed = 0
        this.engine.speedMultiplier = 2.6
        this.engine.acceleration = 0
        this.engine.accelerationMultiplier = 0.45

        this.engine.rate = {
            min: 0.72,
            max: 1.38
        }

        this.engine.volume = {
            min: 0.22,
            max: 0.52,
            master: 0
        }

        // One-shot startup engine sound
        this.engine.startup = new Howl({
            src: ['/folio-3d/sounds/engines/1/startup.mp3'],
            volume: 0.4,
            preload: true,
        })

        // Multi-layer looping engine audio mapped across idle -> low -> med -> high RPM
        const layerSpecs = [
            { key: 'idle',    src: '/folio-3d/sounds/engines/1/idle.mp3',    rateMin: 0.92, rateMax: 1.25 },
            { key: 'lowOff',  src: '/folio-3d/sounds/engines/1/low_off.mp3', rateMin: 0.65, rateMax: 1.25 },
            { key: 'lowOn',   src: '/folio-3d/sounds/engines/1/low_on.mp3',  rateMin: 0.72, rateMax: 1.30 },
            { key: 'medOff',  src: '/folio-3d/sounds/engines/1/med_off.mp3', rateMin: 0.72, rateMax: 1.25 },
            { key: 'medOn',   src: '/folio-3d/sounds/engines/1/med_on.mp3',  rateMin: 0.75, rateMax: 1.32 },
            { key: 'highOff', src: '/folio-3d/sounds/engines/1/high_off.mp3', rateMin: 0.78, rateMax: 1.28 },
            { key: 'highOn',  src: '/folio-3d/sounds/engines/1/high_on.mp3',  rateMin: 0.80, rateMax: 1.35 },
            { key: 'maxRPM',  src: '/folio-3d/sounds/engines/1/maxRPM.mp3',   rateMin: 0.88, rateMax: 1.22 },
        ]

        this.engine.layers = layerSpecs.map((spec) => {
            const layer = {
                ...spec,
                failed: false,
                loaded: false,
                sound: null,
            }
            layer.sound = new Howl({
                src: [spec.src],
                loop: true,
                volume: 0,
                preload: true,
                onload: () => {
                    layer.loaded = true
                    if (this.unlocked && !this.destroyed && !layer.sound.playing()) {
                        try { layer.sound.play() } catch {}
                    }
                },
                onloaderror: () => {
                    layer.failed = true
                },
                onplayerror: () => {
                    // Do not permanently disable: retry once audio is unlocked
                    layer.sound.once('unlock', () => {
                        if (!this.destroyed && !layer.sound.playing()) {
                            try { layer.sound.play() } catch {}
                        }
                    })
                },
            })
            return layer
        })

        // Keep legacy reference for compatibility
        this.engine.sound = this.engine.layers[1].sound

        // Smooth triangle crossfade helper
        const tri = (x, center, halfWidth) => Math.max(0, 1 - Math.abs(x - center) / halfWidth)

        let lastEngineUpdate = 0
        this.time.on('tick', () =>
        {
            if (this.destroyed || !this.unlocked || this.muted || document.hidden) return
            const now = performance.now()
            if (now - lastEngineUpdate < 50) return
            const dtScale = Math.min(now - lastEngineUpdate, 100) / 16.6667
            lastEngineUpdate = now

            let targetProgress =
                Math.abs(this.engine.speed) * this.engine.speedMultiplier +
                Math.max(this.engine.acceleration, 0) * this.engine.accelerationMultiplier
            targetProgress = Math.min(Math.max(targetProgress, 0), 1)

            const baseEasing = this.engine[targetProgress > this.engine.progress ? 'progressEasingUp' : 'progressEasingDown']
            const alpha = 1 - Math.pow(1 - Math.min(baseEasing, 0.99), dtScale)
            this.engine.progress += (targetProgress - this.engine.progress) * alpha

            const p = this.engine.progress
            const onThrottle = Math.min(Math.max(this.engine.acceleration * 1.4, 0), 1)
            const master = this.engine.volume.master
            const baseGain = (this.engine.volume.min + (this.engine.volume.max - this.engine.volume.min) * p) * master

            const weights = {
                idle:    tri(p, 0.00, 0.24),
                lowOff:  tri(p, 0.24, 0.28) * (1 - onThrottle * 0.72),
                lowOn:   tri(p, 0.26, 0.30) * (0.28 + onThrottle * 0.72),
                medOff:  tri(p, 0.56, 0.30) * (1 - onThrottle * 0.72),
                medOn:   tri(p, 0.56, 0.30) * (0.28 + onThrottle * 0.72),
                highOff: tri(p, 0.84, 0.28) * (1 - onThrottle * 0.72),
                highOn:  tri(p, 0.84, 0.28) * (0.28 + onThrottle * 0.72),
                maxRPM:  Math.max(0, (p - 0.82) / 0.18) * (0.35 + onThrottle * 0.65),
            }

            for (const layer of this.engine.layers) {
                if (!layer.loaded || layer.failed) continue
                const w = weights[layer.key] ?? 0
                const nextVol = baseGain * w
                const nextRate = layer.rateMin + (layer.rateMax - layer.rateMin) * p
                if (layer._lastVol === undefined || Math.abs(nextVol - layer._lastVol) > 0.004) {
                    layer._lastVol = nextVol
                    layer.sound.volume(nextVol)
                }
                if (layer._lastRate === undefined || Math.abs(nextRate - layer._lastRate) > 0.004) {
                    layer._lastRate = nextRate
                    layer.sound.rate(nextRate)
                }
            }
        })

        if(this.debug)
        {
            const folder = this.debugFolder.addFolder('engine')
            folder.open()
            folder.add(this.engine, 'progressEasingUp').step(0.001).min(0).max(1).name('progressEasingUp')
            folder.add(this.engine, 'progressEasingDown').step(0.001).min(0).max(1).name('progressEasingDown')
            folder.add(this.engine, 'speedMultiplier').step(0.01).min(0).max(5).name('speedMultiplier')
            folder.add(this.engine, 'accelerationMultiplier').step(0.01).min(0).max(10).name('accelerationMultiplier')
            folder.add(this.engine, 'progress').step(0.01).min(0).max(1).name('progress').listen()
        }
    }

    add(_options)
    {
        const item = {
            name: _options.name,
            minDelta: _options.minDelta,
            velocityMin: _options.velocityMin,
            velocityMultiplier: _options.velocityMultiplier,
            volumeMin: _options.volumeMin,
            volumeMax: _options.volumeMax,
            rateMin: _options.rateMin,
            rateMax: _options.rateMax,
            lastTime: 0,
            sounds: []
        }

        for(const _sound of _options.sounds)
        {
            const sound = new Howl({
                src: [_sound],
                preload: true,
                onloaderror: () => {
                    sound._failed = true
                },
                onplayerror: () => {
                    // Never mark _failed on autoplay block; just retry after unlock
                    sound.once('unlock', () => {
                        if (!this.destroyed) {
                            try { sound.play() } catch {}
                        }
                    })
                },
            })

            item.sounds.push(sound)
        }

        this.items.push(item)
    }

    play(_name, _velocity)
    {
        if (this.destroyed || this.muted) return false

        const item = this.items.find((_item) => _item.name === _name)
        const time = Date.now()
        const velocity = typeof _velocity === 'undefined' ? 0 : _velocity

        if(item && time > item.lastTime + item.minDelta && (item.velocityMin === 0 || velocity > item.velocityMin))
        {
            const available = item.sounds.filter((s) => !s._failed && s.state() === 'loaded')
            if (available.length === 0) return false

            const sound = available[Math.floor(Math.random() * available.length)]

            let volume = Math.min(Math.max((velocity - item.velocityMin) * item.velocityMultiplier, item.volumeMin), item.volumeMax)
            volume = Math.pow(volume, 2)
            sound.volume(volume)

            const rateAmplitude = item.rateMax - item.rateMin
            sound.rate(item.rateMin + Math.random() * rateAmplitude)

            try {
                sound.play()
                item.lastTime = time
                return true
            } catch {
                return false
            }
        }
        return false
    }

    destroy()
    {
        this.destroyed = true
        try {
            this.engine?.startup?.stop()
            this.engine?.startup?.unload()
            if (this.engine?.layers) {
                for (const layer of this.engine.layers) {
                    layer.sound.stop()
                    layer.sound.unload()
                }
            }
            for(const item of this.items) {
                for(const s of item.sounds) {
                    s.stop()
                    s.unload()
                }
            }
        } catch {}
    }
}
