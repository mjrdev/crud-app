import { Inject, Injectable } from '@nestjs/common';
import { VehicleNotFoundError } from '../../domain/errors';
import { Vehicle } from '../../domain/vehicle.entity';
import { VEHICLE_REPOSITORY } from '../../domain/vehicle.repository';
import type { VehicleRepository } from '../../domain/vehicle.repository';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';

@Injectable()
export class UpdateVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(id: number, dto: UpdateVehicleDto): Promise<Vehicle> {
    const vehicle = await this.vehicleRepository.findById(id);
    if (!vehicle) {
      throw new VehicleNotFoundError(id);
    }

    vehicle.update(dto);
    return this.vehicleRepository.save(vehicle);
  }
}
