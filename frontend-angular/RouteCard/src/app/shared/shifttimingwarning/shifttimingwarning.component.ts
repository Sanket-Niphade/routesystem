import { Component } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { ShifttimingwarningService } from '../shifttimingwarning.service';

@Component({
  selector: 'app-shifttimingwarning',
  standalone: true,
  imports: [CommonModule, AsyncPipe],
  templateUrl: './shifttimingwarning.component.html',
  styleUrls: ['./shifttimingwarning.component.scss']
})
export class ShifttimingwarningComponent {
  // Observable from service
  message$ = this.shiftService.message$;

  constructor(private shiftService: ShifttimingwarningService) {}
}

