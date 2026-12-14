// src/app/User/user.routes.ts (User Child Routes - Standalone Compatible)
import { Routes } from '@angular/router';
import { UserLayoutComponent } from './shared/user-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { NewCreativityComponent } from './Creativity/new/new-creativity.component';
import { ViewCreativityComponent } from './Creativity/view/view-creativity.component';
import { EditCreativityComponent } from './Creativity/edit/new-creativity-component';
import { CreativitySummaryComponent } from './Creativity/summary/creativity-summary.component';
//import { ReportsComponent } from './reports/reports.component';
export const USER_ROUTES: Routes = [
  {
    path: '', // matches /user
    component: UserLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'creativity/new', component: NewCreativityComponent },
      { path: 'creativity/view', component: ViewCreativityComponent },
      { path: 'creativity/edit/:id', component: EditCreativityComponent },
      { path: 'creativity/summary/:id', component: CreativitySummaryComponent },
      { path: 'poetries/new', redirectTo: 'creativity/new', pathMatch: 'full' },
      { path: 'poetries/view', redirectTo: 'creativity/view', pathMatch: 'full' },
      { path: 'poetries/edit/:id', redirectTo: 'creativity/edit/:id', pathMatch: 'full' },
      //{ path: 'reports', component: ReportsComponent },
      // add other user pages here
    ]
  }
];
