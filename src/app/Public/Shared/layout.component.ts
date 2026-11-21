import { Component } from '@angular/core';
import { HeaderComponent } from './Header/header.component';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './Footer/footer.component';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styles: [],
  imports: [HeaderComponent, RouterOutlet, FooterComponent],
})
export class LayoutComponent {
  constructor() {}
}
