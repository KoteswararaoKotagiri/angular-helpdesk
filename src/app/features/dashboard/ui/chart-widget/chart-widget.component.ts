import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartSeriesItem, ChartWidgetModel } from '../../models/dashboard.models';
import { DashboardCardComponent } from '../dashboard-card/dashboard-card.component';

// Used when a series item has no colour of its own (the app's accent colour).
const DEFAULT_COLOR = 'var(--accent)';

// A simple bar, donut or line chart drawn with plain HTML and CSS from the numbers passed in.
// Status and priority charts use the colours set in the master data.
@Component({
  selector: 'app-chart-widget',
  standalone: true,
  imports: [CommonModule, DashboardCardComponent],
  templateUrl: './chart-widget.component.html',
  styleUrl: './chart-widget.component.scss'
})
export class ChartWidgetComponent {
  @Input({ required: true }) widget!: ChartWidgetModel;

  color(item: ChartSeriesItem): string {
    return item.color || DEFAULT_COLOR;
  }

  maxValue(): number {
    return Math.max(...this.widget.series.map((item) => item.value), 1);
  }

  barHeight(value: number): number {
    return value === 0 ? 2 : Math.max(8, Math.round((value / this.maxValue()) * 104));
  }

  total(): number {
    return this.widget.series.reduce((sum, item) => sum + item.value, 0);
  }

  percent(value: number): number {
    return Math.round((value / Math.max(this.total(), 1)) * 100);
  }

  // Height of a point on the trend chart, relative to the busiest day.
  lineHeight(value: number): number {
    return value === 0 ? 2 : Math.max(8, Math.round((value / this.maxValue()) * 100));
  }

  // The donut is a CSS conic gradient built from the real shares of each item.
  donutBackground(): string {
    const total = this.total();
    if (total === 0) {
      return 'var(--surface3)';
    }

    let start = 0;
    const slices = this.widget.series
      .filter((item) => item.value > 0)
      .map((item) => {
        const end = start + (item.value / total) * 100;
        const slice = `${this.color(item)} ${start}% ${end}%`;
        start = end;
        return slice;
      });

    return `conic-gradient(${slices.join(', ')})`;
  }
}
