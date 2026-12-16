import { Component, input, output } from '@angular/core';
import { TestDuration } from '../../models/typing-test.model';

@Component({
  selector: 'app-duration-selector',
  templateUrl: './duration-selector.html',
  styleUrl: './duration-selector.css',
})
export class DurationSelector {
  readonly durations: readonly TestDuration[] = [30, 60, 120];

  readonly selectedDuration = input.required<TestDuration>();
  readonly disabled = input(false);

  readonly durationChange = output<TestDuration>();

  selectDuration(duration: TestDuration): void {
    if (this.disabled()) {
      return;
    }

    this.durationChange.emit(duration);
  }
}
