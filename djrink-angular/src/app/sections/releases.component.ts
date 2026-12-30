import { Component } from '@angular/core';
import { TRACK_CATALOG } from '../data/data';
import { AudioMixerEngine, REDUCED_MOTION, showToast } from '../engine';

@Component({
  selector: 'app-releases',
  templateUrl: './releases.component.html',
  host: { style: 'display: contents' },
})
export class ReleasesComponent {
  filter = 'all';
  get items(): any[] {
    return this.filter === 'all' ? TRACK_CATALOG : TRACK_CATALOG.filter((t: any) => t.cat === this.filter);
  }
  load(track: any, deck: number) {
    AudioMixerEngine.loadTrack(deck, track, true);
    showToast(`Playing "${track.title}" (demo audio) on Deck ${deck}.`);
    document.getElementById('mixer')!.scrollIntoView({ behavior: REDUCED_MOTION() ? 'auto' : 'smooth' });
  }
}
