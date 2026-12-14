import { Routes } from '@angular/router';
import { HomeComponent } from './Home/home.component';
import { FullsizeLayoutComponent } from './Shared/fullsize-layout.component';
import { LayoutComponent } from './Shared/layout.component';
import { RegisterUserComponent } from './RegisterUser/registeruser.component';
import { UnauthorizeComponent } from './unauthorize/unauthorize.component';
import { LoginComponent } from './login/login.component';
import { NotfoundComponent } from './notfound/notfound.component';
import { LoggedInRedirectGuard } from '../Guards/loggedin-redirect.guard';
import { authenticatedGuard } from '../Guards/authenticated.guard';
import { QuestionsComponent } from './Questions/questions.component';
import { MessagesComponent } from './Messages/messages.component';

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

  {
    path: '',
    component: FullsizeLayoutComponent,
    children: [{ path: 'creativity/:id', component: HomeComponent }]
  },

  // All other public pages → normal layout with header/footer
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'questions', component: QuestionsComponent },
      { path: 'messages', component: MessagesComponent, canActivate: [authenticatedGuard] },
      { path: 'login',       component: LoginComponent, canActivate: [LoggedInRedirectGuard] },
      { path: 'register',    component: RegisterUserComponent, canActivate: [LoggedInRedirectGuard] },
      { path: 'unauthorize', component: UnauthorizeComponent },
      { path: 'notfound',    component: NotfoundComponent },

      // Unknown public URLs → notfound (or you can redirect to login if you want)
      { path: '**', redirectTo: 'notfound', pathMatch: 'full' }
    ]
  }
];
