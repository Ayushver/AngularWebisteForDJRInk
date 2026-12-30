import { Component } from '@angular/core';
import { RIDERS_DATA } from '../data/data';

@Component({
  selector: 'app-riders',
  templateUrl: './riders.component.html',
  host: { style: 'display: contents' },
})
export class RidersComponent {
  riders: any[] = RIDERS_DATA;
  open = [true, false, false, false];
}
