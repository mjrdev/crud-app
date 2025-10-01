import { Inject, Injectable } from '@nestjs/common';
import { VEHICLE_REPOSITORY } from '../../domain/vehicle.repository';
import type { VehicleRepository } from '../../domain/vehicle.repository';

@Injectable()
export class DeleteVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(id: number): Promise<void> {
    await this.vehicleRepository.remove(id);
  }
}
