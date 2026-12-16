import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-test-stats',
  templateUrl: './test-stats.html',
  styleUrl: './test-stats.css',
})
export class TestStats {
  readonly time = input.required<number>();
  readonly wpm = input.required<number>();
  readonly accuracy = input.required<number>();

  readonly formattedTime = computed(() => {
    const minutes = Math.floor(this.time() / 60);
    const seconds = this.time() % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  });
}
