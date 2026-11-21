import { Routes } from '@angular/router';
import { HomeComponent } from './Home/home.component';
import { FullsizeLayoutComponent } from './Shared/fullsize-layout.component';
import { LayoutComponent } from './Shared/layout.component';
import { RegisterUserComponent } from './RegisterUser/registeruser.component';
import { UnauthorizeComponent } from './unauthorize/unauthorize.component';
import { LoginComponent } from './login/login.component';
import { NotfoundComponent } from './notfound/notfound.component';

export const PUBLIC_ROUTES: Routes = [
  // ←←← EXACT ROOT → Fullsize layout + Home (this wins because it is first + pathMatch: 'full')
  {
    path: '',
    pathMatch: 'full',                      // <─ important
    component: FullsizeLayoutComponent,
    children: [
      { path: '', component: HomeComponent }
    ]
  },

  // All other public pages → normal layout with header/footer
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'login',       component: LoginComponent },
      { path: 'register',    component: RegisterUserComponent },
      { path: 'unauthorize', component: UnauthorizeComponent },
      { path: 'notfound',    component: NotfoundComponent },

      // Unknown public URLs → notfound (or you can redirect to login if you want)
      { path: '**', redirectTo: 'notfound', pathMatch: 'full' }
    ]
  }
];