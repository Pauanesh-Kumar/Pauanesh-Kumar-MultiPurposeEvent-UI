import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { HeaderComponent } from '../Shared/Header/header.component';
import { FooterComponent } from '../Shared/Footer/footer.component';
import { PublicFeedComponent } from './public-feed.component';

@Component({
  selector: 'app-home-component',
  imports: [HeaderComponent, FooterComponent, PublicFeedComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  private readonly route = inject(ActivatedRoute);
  readonly isSingle = toSignal(this.route.paramMap.pipe(map(params => params.has('id'))), { initialValue: this.route.snapshot.paramMap.has('id') });
}
