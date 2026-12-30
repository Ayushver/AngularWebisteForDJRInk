import { Component } from '@angular/core';

@Component({
  selector: 'app-hero',
  templateUrl: './hero.component.html',
  host: { style: 'display: contents' },
})
export class HeroComponent {}
