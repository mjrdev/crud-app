import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  VehicleDuplicateError,
  VehicleNotFoundError,
} from '../../domain/errors';
import { Vehicle } from '../../domain/vehicle.entity';
import { VehicleRepository } from '../../domain/vehicle.repository';
import { VehicleOrmEntity } from './vehicle.orm-entity';

const DUP_ENTRY_CODE = 'ER_DUP_ENTRY';

@Injectable()
export class TypeOrmVehicleRepository implements VehicleRepository {
  constructor(
    @InjectRepository(VehicleOrmEntity)
    private readonly repository: Repository<VehicleOrmEntity>,
  ) {}

  async save(vehicle: Vehicle): Promise<Vehicle> {
    const entity = VehicleOrmEntity.fromDomain(vehicle);

    try {
      const saved = await this.repository.save(entity);
      return saved.toDomain();
    } catch (error: any) {
      if (error?.code === DUP_ENTRY_CODE) {
        throw new VehicleDuplicateError();
      }
      throw error;
    }
  }

  async findAll(): Promise<Vehicle[]> {
    const entities = await this.repository.find();
    return entities.map((entity) => entity.toDomain());
  }

  async findById(id: number): Promise<Vehicle | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? entity.toDomain() : null;
  }

  async remove(id: number): Promise<void> {
    const result = await this.repository.delete(id);
    if (!result.affected) {
      throw new VehicleNotFoundError(id);
    }
  }
}
