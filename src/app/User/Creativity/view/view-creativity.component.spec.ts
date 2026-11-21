import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewPoetryComponent } from './view-creativity.component';

describe('ViewPoetryComponent', () => {
  let component: ViewPoetryComponent;
  let fixture: ComponentFixture<ViewPoetryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewPoetryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewPoetryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
