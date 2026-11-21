import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewCreativityComponent } from './new-creativity.component';
import { appConfig } from '../../../app.config';

describe('NewCreativityComponent', () => {
  let component: NewCreativityComponent;
  let fixture: ComponentFixture<NewCreativityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewCreativityComponent],
      providers: appConfig.providers
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewCreativityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
