declare module './javascript/Application.js' {
  export default class Application {
    constructor(options: {
      $canvas: HTMLCanvasElement;
      mountContainer: HTMLElement;
      data: unknown;
      callbacks?: Record<string, (...args: any[]) => void>;
    });
    startExperience(): void;
    teleportTo(zoneName: string): void;
    resetCar(): void;
    triggerHorn(): void;
    setPaused(paused: boolean): void;
    toggleMute(): boolean;
    setTouchControl(key: 'up' | 'down' | 'left' | 'right' | 'brake' | 'boost', active: boolean): void;
    destructor(): void;
  }
}
