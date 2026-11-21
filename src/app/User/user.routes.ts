// src/app/User/user.routes.ts (User Child Routes - Standalone Compatible)
import { Routes } from '@angular/router';
import { UserLayoutComponent } from './shared/user-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { NewPoetryComponent } from './Creativity/new/new-creativity.component';
import { ViewPoetryComponent } from './Creativity/view/view-creativity.component';
import { NewPoetryComponent as EditPoetryComponent } from './Creativity/edit/new-creativity-component';
//import { ReportsComponent } from './reports/reports.component';
export const USER_ROUTES: Routes = [
  {
    path: '', // matches /user
    component: UserLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'creativity/new', component: NewPoetryComponent },
      { path: 'creativity/view', component: ViewPoetryComponent },
      { path: 'creativity/edit/:id', component: EditPoetryComponent },
      { path: 'poetries/new', redirectTo: 'creativity/new', pathMatch: 'full' },
      { path: 'poetries/view', redirectTo: 'creativity/view', pathMatch: 'full' },
      { path: 'poetries/edit/:id', redirectTo: 'creativity/edit/:id', pathMatch: 'full' },
      //{ path: 'reports', component: ReportsComponent },
      // add other user pages here
    ]
  }
];
