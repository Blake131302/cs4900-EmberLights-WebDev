import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'duration',
  standalone: true
})
export class DurationPipe implements PipeTransform {
  transform(value: number[] | null | undefined): string {
    if (!value || value.length < 3) {
      return '00:00:00';
    }

    const [hours, minutes, seconds] = value;

    //Make sure there's always 2 digits
    const pad = (num: number) => String(num).padStart(2, '0');

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
}

@Pipe({
  name: 'durationToArray',
  standalone: true
})
export class DurationToArrayPipe implements PipeTransform {
  transform(value: number[] | string | null | undefined): string {
    if (!value) return '00:00:00';
    if (typeof value === 'string') return value;
    const [hours = 0, minutes = 0, seconds = 0] = value;
    return [hours, minutes, seconds]
      .map(part => String(part).padStart(2, '0'))
      .join(':');
  }
}

