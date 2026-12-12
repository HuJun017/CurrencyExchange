import { Routes } from '@angular/router';
import { Conversion } from './components/conversion/conversion';
import { Storico } from './components/storico/storico';
import { Grafico } from './components/grafico/grafico';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'conversion' },
  { path: 'conversion', component: Conversion, title: 'Converti — Cambio' },
  { path: 'storico', component: Storico, title: 'Cambio a una data — Cambio' },
  { path: 'grafico', component: Grafico, title: 'Andamento — Cambio' },
  { path: '**', redirectTo: 'conversion' },
];
