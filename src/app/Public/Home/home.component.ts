import { Component } from '@angular/core';
import { HeaderComponent } from '../Shared/Header/header.component';
import { FooterComponent } from '../Shared/Footer/footer.component';

@Component({
  selector: 'app-home-component',
  imports: [HeaderComponent, FooterComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

}
