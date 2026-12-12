import { Component } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StoricoService } from '../../services/storico-service/storico-service';
import { DatepickerDirective } from '../../directives/datepicker.directive';
import { VALUTE } from '../../valute';

@Component({
  selector: 'app-storico',
  imports: [FormsModule, DecimalPipe, DatePipe, DatepickerDirective],
  templateUrl: './storico.html',
  styleUrl: './storico.css',
})
export class Storico {
  readonly primaData = '1999-01-04';
  oggi = new Date().toISOString().split('T')[0];
  valute = VALUTE;

  valutaDa = 'EUR';
  valutaA = 'USD';
  amount: number | null = 100;
  DataAnno = this.oggi;

  loading = false;
  errore: string | null = null;

  // Valori congelati al momento della ricerca: il risultato non cambia mentre l'utente modifica il modulo
  risultato: number | null = null;
  tasso: number | null = null;
  amountStatica: number | null = null;
  valutaDaStatica: string | null = null;
  valutaAStatica: string | null = null;
  dataRichiesta: string | null = null;
  dataEffettiva: string | null = null;

  constructor(private storicoService: StoricoService) {}

  scambia() {
    [this.valutaDa, this.valutaA] = [this.valutaA, this.valutaDa];
  }

  converti(event: Event) {
    event.preventDefault();
    this.errore = null;

    if (this.amount === null || this.amount < 0) {
      this.errore = 'Scrivi un importo pari o maggiore di zero.';
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(this.DataAnno) || this.DataAnno < this.primaData || this.DataAnno > this.oggi) {
      this.errore = 'Scegli una data tra il 4 gennaio 1999 e oggi.';
      return;
    }

    const amount = this.amount;
    const da = this.valutaDa;
    const a = this.valutaA;
    const data = this.DataAnno;

    this.loading = true;
    this.storicoService.getConversion(da, data).subscribe({
      next: (risposta) => {
        const tasso = da === a ? 1 : risposta.rates?.[a];
        this.loading = false;
        if (tasso == null) {
          this.errore = `La BCE non pubblicava ${a} in quella data. Prova una data più recente.`;
          return;
        }
        this.tasso = tasso;
        this.risultato = amount * tasso;
        this.amountStatica = amount;
        this.valutaDaStatica = da;
        this.valutaAStatica = a;
        this.dataRichiesta = data;
        this.dataEffettiva = risposta.date ?? data;
      },
      error: () => {
        this.loading = false;
        this.errore = 'Non riesco a recuperare i tassi di quella data. Controlla la connessione e riprova.';
      },
    });
  }
}
