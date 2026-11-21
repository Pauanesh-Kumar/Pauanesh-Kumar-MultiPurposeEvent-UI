import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewCreativityComponent } from './view-creativity.component';
import { appConfig } from '../../../app.config';

describe('ViewCreativityComponent', () => {
  let component: ViewCreativityComponent;
  let fixture: ComponentFixture<ViewCreativityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewCreativityComponent],
      providers: appConfig.providers
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewCreativityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
