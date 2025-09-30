import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-medical-card',
  templateUrl: './medical-card.component.html',
  styleUrls: ['./medical-card.component.scss']
})
export class MedicalCardComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() value: string | number = '';
  @Input() icon: string = '';
  @Input() color: 'primary' | 'success' | 'warning' | 'info' | 'danger' = 'primary';
  @Input() trend?: {
    value: string;
    direction: 'up' | 'down';
    color: 'positive' | 'negative';
  };
  @Input() clickable: boolean = false;
  @Input() loading: boolean = false;
  @Output() cardClick = new EventEmitter<void>();

  onCardClick() {
    if (this.clickable && !this.loading) {
      this.cardClick.emit();
    }
  }
}
