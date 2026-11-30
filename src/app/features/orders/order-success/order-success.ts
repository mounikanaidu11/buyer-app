import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-order-success',
  styleUrl: './order-success.scss',
  templateUrl: './order-success.html',
})
export class OrderSuccess {
  id = input.required<string>();
}
