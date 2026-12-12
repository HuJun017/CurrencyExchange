import { Component } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConversionService } from '../../services/conversion-service/conversion-service';
import { VALUTE, VALUTE_FREQUENTI } from '../../valute';

interface RigaListino {
  valuta: string;
  tasso: number;
  valore: number;
}

@Component({
  selector: 'app-conversion',
  imports: [FormsModule, DecimalPipe, DatePipe],
  templateUrl: './conversion.html',
  styleUrl: './conversion.css',
})
export class Conversion {
  valute = VALUTE;

  valutaDa = 'EUR';
  valutaA: string[] = ['USD', 'GBP'];
  amount: number | null = 100;

  risultato: RigaListino[] | null = null;
  dataTassi: string | null = null;
  loading = false;
  errore: string | null = null;

  amountStatica: number | null = null;
  valutaDaStatica: string | null = null;

  constructor(private conversionService: ConversionService) {}

  get puoAggiungere(): boolean {
    return this.valutaA.length < this.valute.length - 1;
  }

  /** Aggiunge la prima valuta libera, partendo dalle più usate. */
  aggiungiValuta() {
    const ordine = [...VALUTE_FREQUENTI, ...this.valute];
    const libera = ordine.find((v) => !this.valutaA.includes(v) && v !== this.valutaDa);
    if (libera) this.valutaA.push(libera);
  }

  rimuoviValuta(index: number) {
    this.valutaA.splice(index, 1);
  }

  /** Se la valuta di partenza è anche tra quelle di arrivo, la toglie. */
  rimuoviValutaDaDaValuteA() {
    this.valutaA = this.valutaA.filter((v) => v !== this.valutaDa);
  }

  converti(event: Event) {
    event.preventDefault();
    this.errore = null;

    if (this.amount === null || this.amount < 0) {
      this.errore = 'Scrivi un importo pari o maggiore di zero.';
      return;
    }
    if (this.valutaA.length === 0) {
      this.errore = 'Aggiungi almeno una valuta di arrivo.';
      return;
    }

    const amount = this.amount;
    const da = this.valutaDa;
    const a = [...this.valutaA];

    this.loading = true;
    this.conversionService.getConversion(da, a).subscribe({
      next: (risposta) => {
        const tassi = risposta.rates;
        this.risultato = a.map((valuta) => ({
          valuta,
          tasso: tassi[valuta],
          valore: amount * tassi[valuta],
        }));
        this.dataTassi = risposta.date ?? null;
        this.amountStatica = amount;
        this.valutaDaStatica = da;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errore = 'Non riesco a raggiungere il servizio dei tassi. Controlla la connessione e riprova.';
      },
    });
  }
}
