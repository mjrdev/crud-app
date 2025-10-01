import { Inject, Injectable } from '@nestjs/common';
import { VehicleNotFoundError } from '../../domain/errors';
import { Vehicle } from '../../domain/vehicle.entity';
import { VEHICLE_REPOSITORY } from '../../domain/vehicle.repository';
import type { VehicleRepository } from '../../domain/vehicle.repository';

@Injectable()
export class GetVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(id: number): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new VehicleNotFoundError(id);
    }
    return vehicle;
  }
}
