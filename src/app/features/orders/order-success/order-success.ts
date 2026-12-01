import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-order-success',
  styleUrl: './order-success.scss',
  templateUrl: './order-success.html',
})
export class OrderSuccess {
  id = input.required<string>();
}
