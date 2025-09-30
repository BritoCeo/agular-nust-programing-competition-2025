import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Chart, ChartConfiguration, ChartData, ChartOptions, registerables } from 'chart.js';

export interface AppChartData {
  labels: string[];
  datasets: AppChartDataset[];
}

export interface AppChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
}

Chart.register(...registerables);

export type ChartType = 'line' | 'bar' | 'pie' | 'doughnut' | 'radar' | 'polarArea';

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="chart-container">
      <div class="chart-header" *ngIf="title">
        <h3 class="chart-title">{{ title }}</h3>
        <div class="chart-actions">
          <button mat-icon-button (click)="downloadChart()" *ngIf="allowDownload">
            <mat-icon>download</mat-icon>
          </button>
          <button mat-icon-button (click)="refreshChart()" *ngIf="allowRefresh">
            <mat-icon>refresh</mat-icon>
          </button>
        </div>
      </div>
      <div class="chart-wrapper">
        <canvas #chartCanvas></canvas>
      </div>
      <div class="chart-footer" *ngIf="showLegend">
        <div class="legend">
          <div class="legend-item" *ngFor="let dataset of chartData?.datasets; let i = index">
            <div class="legend-color" [style.background-color]="getDatasetColor(i)"></div>
            <span class="legend-label">{{ dataset.label }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chart-container {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e0e0e0;
    }

    .chart-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #333;
    }

    .chart-actions {
      display: flex;
      gap: 0.5rem;
    }

    .chart-wrapper {
      position: relative;
      height: 400px;
      padding: 1rem;
    }

    .chart-footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e0e0e0;
    }

    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .legend-color {
      width: 12px;
      height: 12px;
      border-radius: 2px;
    }

    .legend-label {
      font-size: 0.875rem;
      color: #666;
    }
  `]
})
export class ChartComponent implements OnInit, OnDestroy {
  @Input() title?: string;
  @Input() type: ChartType = 'line';
  @Input() data?: AppChartData;
  chartData?: AppChartData;
  @Input() options?: ChartOptions;
  @Input() showLegend = true;
  @Input() allowDownload = true;
  @Input() allowRefresh = true;
  @Input() height = 400;

  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private defaultColors = [
    '#2196F3', '#4CAF50', '#FF9800', '#F44336', '#9C27B0',
    '#00BCD4', '#8BC34A', '#FFC107', '#E91E63', '#607D8B'
  ];

  ngOnInit(): void {
    this.chartData = this.data;
    this.createChart();
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private createChart(): void {
    if (!this.data || !this.chartCanvas) return;

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: this.type,
      data: this.transformData(this.data),
      options: {
        ...this.getDefaultOptions(),
        ...this.options,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: this.showLegend,
            position: 'bottom'
          },
          tooltip: {
            enabled: true,
            mode: 'index',
            intersect: false
          }
        }
      }
    };

    this.chart = new Chart(ctx, config);
  }

  private transformData(data: AppChartData): ChartData {
    return {
      labels: data.labels,
      datasets: data.datasets.map((dataset: AppChartDataset, index: number) => ({
        ...dataset,
        backgroundColor: this.getDatasetColors(dataset, index),
        borderColor: this.getDatasetColors(dataset, index),
        borderWidth: 2,
        tension: this.type === 'line' ? 0.4 : 0
      }))
    };
  }

  private getDatasetColors(dataset: AppChartDataset, index: number): string | string[] {
    if (dataset.backgroundColor) return dataset.backgroundColor;
    if (dataset.borderColor) return dataset.borderColor;

    if (this.type === 'pie' || this.type === 'doughnut') {
      return this.defaultColors.slice(0, dataset.data.length);
    }

    return this.defaultColors[index % this.defaultColors.length];
  }

  private getDefaultOptions(): ChartOptions {
    const baseOptions: ChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: this.showLegend,
          position: 'bottom'
        }
      }
    };

    switch (this.type) {
      case 'line':
        return {
          ...baseOptions,
          scales: {
            x: {
              display: true,
              title: {
                display: true,
                text: 'Time'
              }
            },
            y: {
              display: true,
              title: {
                display: true,
                text: 'Value'
              }
            }
          }
        };

      case 'bar':
        return {
          ...baseOptions,
          scales: {
            x: {
              display: true
            },
            y: {
              display: true,
              beginAtZero: true
            }
          }
        };

      case 'pie':
      case 'doughnut':
        return {
          ...baseOptions,
          plugins: {
            ...baseOptions.plugins,
            legend: {
              display: this.showLegend,
              position: 'right'
            }
          }
        };

      default:
        return baseOptions;
    }
  }

  getDatasetColor(index: number): string {
    return this.defaultColors[index % this.defaultColors.length];
  }

  downloadChart(): void {
    if (!this.chart) return;

    const url = this.chart.toBase64Image('image/png', 1);
    const link = document.createElement('a');
    link.download = `${this.title || 'chart'}.png`;
    link.href = url;
    link.click();
  }

  refreshChart(): void {
    if (this.chart) {
      this.chart.update();
    }
  }

  updateData(newData: AppChartData): void {
    if (this.chart && newData) {
      this.data = newData;
      this.chart.data = this.transformData(newData);
      this.chart.update();
    }
  }
}
