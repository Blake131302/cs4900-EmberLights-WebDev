import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  imports: [MatDialogModule, MatButtonModule],
  selector: 'app-replace-confirmation',
  styleUrl: './replace-confirmation.scss',
  templateUrl: './replace-confirmation.html',
})
export class ReplaceConfirmation {
  dialogRef = inject(MatDialogRef<ReplaceConfirmation>);
  data = inject<{ name: string }>(MAT_DIALOG_DATA);
}
