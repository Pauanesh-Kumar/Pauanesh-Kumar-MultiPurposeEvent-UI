import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewPoetryComponent } from './new-creativity-component';

describe('NewPoetryComponent', () => {
  let component: NewPoetryComponent;
  let fixture: ComponentFixture<NewPoetryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewPoetryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewPoetryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
