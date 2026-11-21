import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditCreativityComponent } from './new-creativity-component';
import { appConfig } from '../../../app.config';

describe('EditCreativityComponent', () => {
  let component: EditCreativityComponent;
  let fixture: ComponentFixture<EditCreativityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditCreativityComponent],
      providers: appConfig.providers
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditCreativityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
