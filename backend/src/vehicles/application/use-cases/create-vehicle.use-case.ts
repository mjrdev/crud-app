import { Inject, Injectable } from '@nestjs/common';
import { Vehicle } from '../../domain/vehicle.entity';
import { VEHICLE_REPOSITORY } from '../../domain/vehicle.repository';
import type { VehicleRepository } from '../../domain/vehicle.repository';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';

@Injectable()
export class CreateVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(dto: CreateVehicleDto): Promise<Vehicle> {
    const vehicle = Vehicle.create({
      placa: dto.placa,
      chassi: dto.chassi,
      renavam: dto.renavam,
      marca: dto.marca,
      modelo: dto.modelo,
      ano: dto.ano,
    });

    return this.vehicleRepository.save(vehicle);
  }
}
