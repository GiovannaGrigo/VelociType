import { Component, computed, input, output, signal } from '@angular/core';

import { SpeedSample } from '../../models/typing-test.model';

interface ChartPoint {
  x: number;
  y: number;
  rawY: number;
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
  hasError: boolean;
}

interface AxisTick {
  position: number;
  label: string;
}

@Component({
  selector: 'app-test-results',
  templateUrl: './test-results.html',
  styleUrl: './test-results.css',
  host: {
    '(window:keydown.enter)': 'onEnterKey($event)',
    '(window:keydown.escape)': 'onEscapeKey()',
  },
})
export class TestResults {
  readonly wpm = input.required<number>();
  readonly rawWpm = input.required<number>();
  readonly accuracy = input.required<number>();
  readonly correctCharacters = input.required<number>();
  readonly incorrectCharacters = input.required<number>();
  readonly consistency = input.required<number>();
  readonly elapsedSeconds = input.required<number>();
  readonly duration = input.required<number>();
  readonly samples = input<SpeedSample[]>([]);

  readonly tryAgain = output<void>();
  readonly newText = output<void>();

  readonly hoveredPoint = signal<ChartPoint | null>(null);
  readonly isHowItWorksOpen = signal(false);

  private readonly chartWidth = 560;
  private readonly chartLeft = 52;
  private readonly chartRight = 548;
  private readonly chartTop = 12;
  private readonly chartBottom = 160;

  readonly totalTimeSeconds = computed(() => Math.max(1, this.elapsedSeconds() || this.duration()));
  readonly totalCharacters = computed(() => this.correctCharacters() + this.incorrectCharacters());
  readonly formattedMinutes = computed(() => Number((this.totalTimeSeconds() / 60).toFixed(2)));

  readonly maxChartWpm = computed(() => {
    const samples = this.samples();
    const peak = samples.reduce(
      (max, sample) => Math.max(max, sample.wpm, sample.rawWpm),
      Math.max(this.wpm(), this.rawWpm(), 0),
    );

    return Math.max(100, Math.ceil(peak / 25) * 25);
  });

  readonly yAxisTicks = computed<AxisTick[]>(() => {
    const maxWpm = this.maxChartWpm();
    const steps = 4;
    const ticks: AxisTick[] = [];

    for (let i = 0; i <= steps; i++) {
      const value = Math.round((maxWpm / steps) * i);
      const y = this.chartBottom - (value / maxWpm) * (this.chartBottom - this.chartTop);
      ticks.push({
        position: y,
        label: String(value),
      });
    }

    return ticks;
  });

  readonly xAxisTicks = computed<AxisTick[]>(() => {
    const total = this.duration();
    const step = 2;
    const ticks: AxisTick[] = [];

    for (let second = 0; second <= total; second += step) {
      const x = this.chartLeft + (second / total) * (this.chartRight - this.chartLeft);
      ticks.push({
        position: x,
        label: String(second),
      });
    }

    return ticks;
  });

  readonly chartPoints = computed<ChartPoint[]>(() => {
    const samples = this.samples();
    const total = this.duration();
    const maxWpm = this.maxChartWpm();
    const width = this.chartRight - this.chartLeft;
    const height = this.chartBottom - this.chartTop;

    const effectiveSamples: SpeedSample[] =
      samples.length > 0
        ? samples
        : [
            {
              second: this.totalTimeSeconds(),
              wpm: this.wpm(),
              rawWpm: this.rawWpm(),
              errors: this.incorrectCharacters(),
            },
          ];

    return effectiveSamples.map((sample) => {
      const ratioX = Math.min(1, Math.max(0, sample.second / total));
      const ratioY = Math.min(1, Math.max(0, sample.wpm / maxWpm));
      const rawRatioY = Math.min(1, Math.max(0, sample.rawWpm / maxWpm));

      return {
        x: this.chartLeft + ratioX * width,
        y: this.chartBottom - ratioY * height,
        rawY: this.chartBottom - rawRatioY * height,
        second: sample.second,
        wpm: sample.wpm,
        rawWpm: sample.rawWpm,
        errors: sample.errors,
        hasError: sample.errors > 0,
      };
    });
  });

  readonly hoverColumnWidth = computed(() => {
    const count = this.chartPoints().length;
    if (count <= 1) {
      return this.chartRight - this.chartLeft;
    }

    return (this.chartRight - this.chartLeft) / count;
  });

  readonly tooltipLeftPercent = computed(() => {
    const point = this.hoveredPoint();
    if (!point) {
      return 0;
    }

    const percent = (point.x / this.chartWidth) * 100;
    return Math.min(82, Math.max(18, percent));
  });

  readonly wpmPolylinePoints = computed(() =>
    this.chartPoints()
      .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
      .join(' '),
  );

  readonly rawWpmPolylinePoints = computed(() =>
    this.chartPoints()
      .map((point) => `${point.x.toFixed(1)},${point.rawY.toFixed(1)}`)
      .join(' '),
  );

  onPointHover(point: ChartPoint): void {
    this.hoveredPoint.set(point);
  }

  onChartLeave(): void {
    this.hoveredPoint.set(null);
  }

  readonly errorPoints = computed(() => this.chartPoints().filter((point) => point.hasError));

  readonly chartAriaLabel = computed(() => {
    const points = this.chartPoints();

    if (points.length === 0) {
      return `Speed over time chart: ${this.wpm()} WPM average, ${this.rawWpm()} raw WPM over ${this.totalTimeSeconds()} seconds.`;
    }

    const first = points[0];
    const last = points[points.length - 1];
    const peak = points.reduce((max, point) => Math.max(max, point.wpm), 0);
    const errorSeconds = points.filter((point) => point.hasError).map((point) => `${point.second}s`);

    const trend =
      last.wpm > first.wpm
        ? `rose from ${first.wpm} to ${last.wpm} WPM`
        : last.wpm < first.wpm
          ? `decreased from ${first.wpm} to ${last.wpm} WPM`
          : `stayed steady around ${last.wpm} WPM`;

    const errorSummary =
      errorSeconds.length > 0 ? ` Errors occurred at ${errorSeconds.join(', ')}.` : ' No errors recorded.';

    return `Speed over time chart over ${this.totalTimeSeconds()} seconds: WPM ${trend}, peaking at ${peak} WPM with ${this.rawWpm()} raw WPM.${errorSummary}`;
  });

  openHowItWorks(): void {
    this.isHowItWorksOpen.set(true);
  }

  closeHowItWorks(): void {
    this.isHowItWorksOpen.set(false);
  }

  onEscapeKey(): void {
    if (this.isHowItWorksOpen()) {
      this.closeHowItWorks();
    }
  }

  onEnterKey(event: Event): void {
    if (this.isHowItWorksOpen()) {
      return;
    }

    const target = event.target as HTMLElement | null;

    if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
      return;
    }

    event.preventDefault();
    this.tryAgain.emit();
  }
}
