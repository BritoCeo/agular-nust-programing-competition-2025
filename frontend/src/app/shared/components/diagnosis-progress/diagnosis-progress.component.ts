import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-diagnosis-progress',
  templateUrl: './diagnosis-progress.component.html',
  styleUrls: ['./diagnosis-progress.component.scss']
})
export class DiagnosisProgressComponent {
  @Input() currentStep: number = 1;
  @Input() totalSteps: number = 4;
  @Input() stepLabels: string[] = ['Symptoms', 'Analysis', 'Diagnosis', 'Treatment'];
}
