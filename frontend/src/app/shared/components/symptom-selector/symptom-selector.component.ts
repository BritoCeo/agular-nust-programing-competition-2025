import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-symptom-selector',
  templateUrl: './symptom-selector.component.html',
  styleUrls: ['./symptom-selector.component.scss']
})
export class SymptomSelectorComponent {
  @Input() symptoms: any[] = [];
  @Input() selectedSymptoms: any[] = [];
  @Output() symptomSelected = new EventEmitter<any>();
  @Output() symptomDeselected = new EventEmitter<any>();

  toggleSymptom(symptom: any) {
    const index = this.selectedSymptoms.findIndex(s => s.id === symptom.id);
    if (index > -1) {
      this.selectedSymptoms.splice(index, 1);
      this.symptomDeselected.emit(symptom);
    } else {
      this.selectedSymptoms.push(symptom);
      this.symptomSelected.emit(symptom);
    }
  }
}
