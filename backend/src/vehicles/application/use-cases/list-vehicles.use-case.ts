import { Inject, Injectable } from '@nestjs/common';
import { Vehicle } from '../../domain/vehicle.entity';
import { VEHICLE_REPOSITORY } from '../../domain/vehicle.repository';
import type { VehicleRepository } from '../../domain/vehicle.repository';

@Injectable()
export class ListVehiclesUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  execute(): Promise<Vehicle[]> {
    return this.vehicleRepository.findAll();
  }
}
