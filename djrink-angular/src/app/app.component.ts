import { AfterViewInit, Component } from '@angular/core';
import { HeaderComponent } from './sections/header.component';
import { HeroComponent } from './sections/hero.component';
import { AboutComponent } from './sections/about.component';
import { AchievementsComponent } from './sections/achievements.component';
import { MixerComponent } from './sections/mixer.component';
import { ReleasesComponent } from './sections/releases.component';
import { ShowsComponent } from './sections/shows.component';
import { RidersComponent } from './sections/riders.component';
import { BookingComponent } from './sections/booking.component';
import { FooterComponent } from './sections/footer.component';
import { hydrateAssets, ThemeController, NavController, VinylController, AudioMixerEngine, WaveformRenderer, BookingController, initReveals, initAchievements1, initAchievements2 } from './engine';

@Component({
  selector: 'app-root',
  imports: [HeaderComponent, HeroComponent, AboutComponent, AchievementsComponent, MixerComponent, ReleasesComponent, ShowsComponent, RidersComponent, BookingComponent, FooterComponent],
  templateUrl: './app.component.html',
})
export class AppComponent implements AfterViewInit {
  ngAfterViewInit() {
    (window as any).WaveformRenderer = WaveformRenderer;
    hydrateAssets();
    ThemeController.init();
    NavController.init();
    VinylController.init();
    AudioMixerEngine.init();
    WaveformRenderer.init();
    BookingController.init();
    initReveals();
    initAchievements1();
    initAchievements2();
  }
}
