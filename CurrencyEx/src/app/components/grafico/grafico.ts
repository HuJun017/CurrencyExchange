import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { GraficoService } from '../../services/grafico-service/grafico-service';
import { DatepickerDirective } from '../../directives/datepicker.directive';
import { VALUTE } from '../../valute';

Chart.register(...registerables);

@Component({
  selector: 'app-grafico',
  imports: [FormsModule, DecimalPipe, DatePipe, DatepickerDirective],
  templateUrl: './grafico.html',
  styleUrl: './grafico.css',
})
export class Grafico implements OnDestroy {
  readonly primaData = '1999-01-04';
  valute = VALUTE;

  valutaDa = 'EUR';
  valutaA = 'USD';
  periodo = '3M';
  dataInizio = '';
  dataFine = '';
  oggi = new Date().toISOString().split('T')[0];

  loading = false;
  errore: string | null = null;

  cercatoValutaDa: string | null = null;
  cercatoValutaA: string | null = null;
  cercatoInizio: string | null = null;
  cercatoFine: string | null = null;

  minRate: number | null = null;
  maxRate: number | null = null;
  avgRate: number | null = null;
  firstRate: number | null = null;
  lastRate: number | null = null;
  variazione: number | null = null;

  periodi = [
    { label: '1 mese', value: '1M' },
    { label: '3 mesi', value: '3M' },
    { label: '6 mesi', value: '6M' },
    { label: '1 anno', value: '1Y' },
    { label: 'Date', value: 'custom' },
  ];

  private chart: Chart | null = null;
  private serie: { labels: string[]; values: number[] } | null = null;
  private schema = window.matchMedia('(prefers-color-scheme: dark)');
  private onSchema = () => this.serie && this.renderChart(this.serie.labels, this.serie.values);

  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  constructor(private graficoService: GraficoService) {
    this.aggiornaPeriodo();
    this.schema.addEventListener('change', this.onSchema);
  }

  scambia() {
    [this.valutaDa, this.valutaA] = [this.valutaA, this.valutaDa];
  }

  scegliPeriodo(value: string) {
    this.periodo = value;
    if (value !== 'custom') this.aggiornaPeriodo();
  }

  aggiornaPeriodo() {
    const fine = new Date();
    const inizio = new Date();
    switch (this.periodo) {
      case '1M': inizio.setMonth(inizio.getMonth() - 1); break;
      case '3M': inizio.setMonth(inizio.getMonth() - 3); break;
      case '6M': inizio.setMonth(inizio.getMonth() - 6); break;
      case '1Y': inizio.setFullYear(inizio.getFullYear() - 1); break;
    }
    this.dataFine = fine.toISOString().split('T')[0];
    this.dataInizio = inizio.toISOString().split('T')[0];
  }

  cerca(event: Event) {
    event.preventDefault();
    this.errore = null;

    if (this.valutaDa === this.valutaA) {
      this.errore = 'Scegli due valute diverse.';
      return;
    }
    if (!this.dataInizio || !this.dataFine || this.dataInizio > this.dataFine) {
      this.errore = 'La data di inizio deve venire prima della data di fine.';
      return;
    }

    const da = this.valutaDa;
    const a = this.valutaA;
    this.loading = true;

    this.graficoService.getSerie(da, a, this.dataInizio, this.dataFine).subscribe({
      next: (data) => {
        this.loading = false;
        const labels = Object.keys(data.rates ?? {});
        const values: number[] = labels.map((d) => data.rates[d][a]);
        if (values.length === 0) {
          this.errore = 'Nessun tasso pubblicato in questo intervallo. Allarga il periodo.';
          return;
        }

        this.firstRate = values[0];
        this.lastRate = values[values.length - 1];
        this.minRate = Math.min(...values);
        this.maxRate = Math.max(...values);
        this.avgRate = values.reduce((x, y) => x + y, 0) / values.length;
        this.variazione = ((this.lastRate - this.firstRate) / this.firstRate) * 100;

        this.cercatoValutaDa = da;
        this.cercatoValutaA = a;
        this.cercatoInizio = labels[0];
        this.cercatoFine = labels[labels.length - 1];
        this.serie = { labels, values };

        setTimeout(() => this.renderChart(labels, values), 0);
      },
      error: () => {
        this.loading = false;
        this.errore = 'Non riesco a recuperare la serie storica. Controlla le date e riprova.';
      },
    });
  }

  private token(name: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  renderChart(labels: string[], values: number[]) {
    if (!this.chartCanvas) return;
    this.chart?.destroy();

    const accent = this.token('--accent');
    const ink2 = this.token('--ink-2');
    const rule = this.token('--rule-soft');
    const sheet = this.token('--sheet');
    const ink = this.token('--ink');
    const fontNum = this.token('--font-num');
    const fmtData = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: '2-digit' });
    const fmtAsse = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short' });
    const fmtTasso = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: `${this.cercatoValutaDa}/${this.cercatoValutaA}`,
            data: values,
            borderColor: accent,
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointBackgroundColor: accent,
            fill: false,
            tension: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: ink,
            titleColor: sheet,
            bodyColor: sheet,
            titleFont: { family: fontNum, size: 12 },
            bodyFont: { family: fontNum, size: 13 },
            padding: 8,
            cornerRadius: 4,
            displayColors: false,
            callbacks: {
              title: (items) => fmtData.format(new Date(items[0].label)),
              label: (ctx) => `${fmtTasso.format(ctx.parsed.y ?? 0)} ${this.cercatoValutaA}`,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 4,
              maxRotation: 0,
              autoSkipPadding: 24,
              color: ink2,
              font: { family: fontNum, size: 11 },
              callback: (_v, i) => fmtAsse.format(new Date(labels[i])),
            },
            grid: { display: false },
            border: { color: rule },
          },
          y: {
            position: 'right',
            ticks: {
              maxTicksLimit: 6,
              color: ink2,
              font: { family: fontNum, size: 11 },
              callback: (v) => fmtTasso.format(Number(v)),
            },
            grid: { color: rule },
            border: { display: false },
          },
        },
      },
    });
  }

  ngOnDestroy() {
    this.schema.removeEventListener('change', this.onSchema);
    this.chart?.destroy();
  }
}
