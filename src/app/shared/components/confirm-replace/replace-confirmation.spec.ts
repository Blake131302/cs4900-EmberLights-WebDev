import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ReplaceConfirmation } from './replace-confirmation';

describe('ReplaceConfirmation', () => {
  let component: ReplaceConfirmation;
  let fixture: ComponentFixture<ReplaceConfirmation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReplaceConfirmation],
      providers: [
        {
          provide: MatDialogRef,
          useValue: { close: () => {} }
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { name: 'Test Song' }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ReplaceConfirmation);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the selected song name', () => {
    expect(fixture.nativeElement.textContent)
      .toContain('Test Song');
  });
});