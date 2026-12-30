import { Component } from '@angular/core';
import { SHOWS_DATA } from '../data/data';
import { REDUCED_MOTION, showToast } from '../engine';

@Component({
  selector: 'app-shows',
  templateUrl: './shows.component.html',
  host: { style: 'display: contents' },
})
export class ShowsComponent {
  shows: any[] = SHOWS_DATA;
  inquire(s: any) {
    const field = (id: string) => document.getElementById(id) as HTMLInputElement;
    field('bk-city').value = s.bookingCity;
    field('bk-type').value = s.bookingType;
    field('booking').scrollIntoView({ behavior: REDUCED_MOTION() ? 'auto' : 'smooth' });
    setTimeout(() => field('bk-name').focus({ preventScroll: true }), 450);
    showToast(`Pre-filled ${s.bookingCity} inquiry.`);
  }
}
