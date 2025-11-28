interface VitalLensConfig {
    method: string;
    apiKey?: string;
    targetFps?: number;
}

declare class VitalLens {
    constructor(config: VitalLensConfig);
    start(videoElement: HTMLVideoElement): Promise<void>;
    stop(): void;
    on(event: string, callback: (data: any) => void): void;
}

interface Window {
    VitalLens: typeof VitalLens;
}
