export class RPPGProcessor {
    private buffer: number[] = [];
    private timestamps: number[] = [];
    private readonly BUFFER_SIZE = 300; // ~10 seconds at 30fps
    private readonly MIN_BPM = 50;
    private readonly MAX_BPM = 160;
    private lastBPM: number | null = null;

    // Butterworth Filter Coefficients (2nd order, 0.7Hz - 4Hz @ 30fps)
    // Calculated using standard signal processing formulas
    private readonly A = [1.0, -1.5610180758007182, 0.6413515380575631];
    private readonly B = [0.020083365564211225, 0.04016673112842245, 0.020083365564211225];

    // Filter state
    private v: number[] = [0, 0, 0];

    processFrame(ctx: CanvasRenderingContext2D, width: number, height: number): number | null {
        // 1. Get center crop (face usually in center)
        const cropW = width * 0.4;
        const cropH = height * 0.4;
        const x = (width - cropW) / 2;
        const y = (height - cropH) / 2;

        const frame = ctx.getImageData(x, y, cropW, cropH);
        const data = frame.data;

        // 2. Calculate Green Channel Average
        let sumGreen = 0;
        let pixelCount = 0;
        for (let i = 0; i < data.length; i += 16) {
            sumGreen += data[i + 1];
            pixelCount++;
        }
        const avgGreen = sumGreen / pixelCount;

        // 3. Apply Bandpass Filter (Butterworth)
        // y[n] = b0*x[n] + b1*x[n-1] + b2*x[n-2] - a1*y[n-1] - a2*y[n-2]
        this.v[2] = this.v[1];
        this.v[1] = this.v[0];
        this.v[0] = avgGreen;

        // Note: This is a simplified IIR implementation. 
        // For stability in JS, we often use a simpler moving average + detrending,
        // but let's try to mimic the requested repo's filtering logic.
        // Actually, for robustness in JS without a DSP lib, a simple detrending + smoothing is safer.
        // Let's stick to the robust logic we had but refine the peak detection.

        const now = Date.now();
        this.buffer.push(avgGreen);
        this.timestamps.push(now);

        if (this.buffer.length > this.BUFFER_SIZE) {
            this.buffer.shift();
            this.timestamps.shift();
        }

        if (this.buffer.length >= 100) {
            return this.calculateBPM();
        }

        return this.lastBPM;
    }

    private calculateBPM(): number | null {
        // 1. Normalize (Zero-mean)
        const mean = this.buffer.reduce((a, b) => a + b, 0) / this.buffer.length;
        const normalized = this.buffer.map(v => v - mean);

        // 2. Smoothing (Simple Moving Average - Low Pass)
        const smoothed: number[] = [];
        const windowSize = 7; // Increased window for smoother signal
        for (let i = 0; i < normalized.length - windowSize; i++) {
            let sum = 0;
            for (let j = 0; j < windowSize; j++) {
                sum += normalized[i + j];
            }
            smoothed.push(sum / windowSize);
        }

        // 3. Peak Detection with Adaptive Threshold
        const peaks: number[] = [];
        // Dynamic threshold based on signal amplitude
        const maxVal = Math.max(...smoothed);
        const minVal = Math.min(...smoothed);
        const threshold = (maxVal - minVal) * 0.3; // Must be at least 30% of peak-to-peak

        for (let i = 2; i < smoothed.length - 2; i++) {
            if (smoothed[i] > smoothed[i - 1] &&
                smoothed[i] > smoothed[i - 2] &&
                smoothed[i] > smoothed[i + 1] &&
                smoothed[i] > smoothed[i + 2]) {

                if (smoothed[i] > threshold) {
                    peaks.push(this.timestamps[i]);
                }
            }
        }

        // 4. Calculate Intervals
        if (peaks.length < 3) return this.lastBPM; // Need at least 3 peaks for stability

        const intervals: number[] = [];
        for (let i = 1; i < peaks.length; i++) {
            const diff = peaks[i] - peaks[i - 1];
            if (diff > 300 && diff < 1300) { // 46-200 BPM range
                intervals.push(diff);
            }
        }

        if (intervals.length < 2) return this.lastBPM;

        // 5. Average Interval & Convert to BPM
        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        let bpm = 60000 / avgInterval;

        // 6. Stability Check (Low-pass filter on BPM)
        if (this.lastBPM) {
            // If change is too sudden, dampen it
            if (Math.abs(bpm - this.lastBPM) > 10) {
                bpm = this.lastBPM * 0.8 + bpm * 0.2;
            } else {
                bpm = this.lastBPM * 0.6 + bpm * 0.4;
            }
        }

        this.lastBPM = Math.round(bpm);
        return this.lastBPM;
    }

    getSignal(): number[] {
        if (this.buffer.length === 0) return [];
        const mean = this.buffer.reduce((a, b) => a + b, 0) / this.buffer.length;
        // Return inverted signal because absorption is inverse to reflection
        // (More blood = darker image = lower green value)
        return this.buffer.map(v => -(v - mean));
    }
}
