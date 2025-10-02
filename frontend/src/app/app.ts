import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

interface Vehicle {
  id?: number | string;
  name?: string;
  brand?: string;
  model?: string;
  year?: number | string;
  price?: number | string;
  color?: string;
  [key: string]: unknown;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/vehicles';

  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly vehicles = signal<Vehicle[]>([]);
  protected readonly hasVehicles = computed(() => this.vehicles().length > 0);

  ngOnInit(): void {
    void this.loadVehicles();
  }

  protected async loadVehicles(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      const vehicles = await firstValueFrom(this.http.get<Vehicle[]>(this.apiUrl));
      this.vehicles.set(vehicles);
    } catch (error) {
      console.error('Erro ao buscar veículos', error);
      this.errorMessage.set('Não foi possível carregar os veículos. Tente novamente.');
      this.vehicles.set([]);
    } finally {
      this.isLoading.set(false);
    }
  }

  protected resolveTitle(vehicle: Vehicle): string {
    const pieces = [vehicle.brand, vehicle.model].filter(Boolean);
    if (vehicle.name) {
      return vehicle.name;
    }

    if (pieces.length > 0) {
      return pieces.join(' ');
    }

    return 'Veículo disponível';
  }

  protected resolveDetails(vehicle: Vehicle): string {
    const details: string[] = [];

    if (vehicle.year !== undefined && vehicle.year !== null) {
      details.push(String(vehicle.year));
    }

    if (typeof vehicle.color === 'string' && vehicle.color.trim().length) {
      details.push(vehicle.color.trim());
    }

    const price =
      typeof vehicle.price === 'number'
        ? vehicle.price
        : Number(vehicle.price);

    if (!Number.isNaN(price) && price > 0) {
      details.push(
        `R$ ${price.toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        })}`
      );
    } else if (typeof vehicle.price === 'string' && vehicle.price.trim().length) {
      details.push(vehicle.price.trim());
    }

    if (!details.length) {
      if (vehicle.id !== undefined) {
        details.push(`ID ${vehicle.id}`);
      }
    }

    return details.join(' • ');
  }

  protected extractMeta(vehicle: Vehicle): Array<{ label: string; value: string }> {
    const skipKeys = new Set(['id', 'name', 'brand', 'model', 'year', 'price', 'color']);

    return Object.entries(vehicle)
      .filter(([key, value]) => {
        if (skipKeys.has(key)) {
          return false;
        }

        if (value === null || value === undefined) {
          return false;
        }

        const textual = typeof value === 'string' ? value.trim() : String(value);
        return textual.length > 0 && textual !== '[object Object]';
      })
      .slice(0, 3)
      .map(([key, value]) => ({
        label: this.normalizeKey(key),
        value: typeof value === 'string' ? value.trim() : String(value)
      }));
  }

  protected trackByVehicle = (index: number, vehicle: Vehicle): number | string => {
    if (vehicle.id !== undefined && vehicle.id !== null) {
      return vehicle.id;
    }

    const fallback = [vehicle.name, vehicle.brand, vehicle.model, vehicle.year]
      .filter((part) => part !== undefined && part !== null)
      .join('-');

    return fallback || index;
  };

  private normalizeKey(key: string): string {
    return key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
}
