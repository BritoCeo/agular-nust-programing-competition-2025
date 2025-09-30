import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-pharmacy',
  templateUrl: './pharmacy.component.html',
  styleUrls: ['./pharmacy.component.scss']
})
export class PharmacyComponent implements OnInit {
  medications = [
    { id: 1, name: 'Paracetamol', dosage: '500mg', stock: 100, price: 2.50 },
    { id: 2, name: 'Ibuprofen', dosage: '400mg', stock: 50, price: 3.00 }
  ];

  constructor() { }

  ngOnInit(): void {
  }
}