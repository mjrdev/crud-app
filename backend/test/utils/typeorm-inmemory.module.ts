import { TypeOrmModule } from '@nestjs/typeorm';
import { DynamicModule } from '@nestjs/common';
import { VehicleOrmEntity } from '../../src/vehicles/infrastructure/persistence/vehicle.orm-entity';

export function createTypeOrmInMemoryModule(): DynamicModule {
  return TypeOrmModule.forRoot({
    type: 'sqlite',
    database: ':memory:',
    entities: [VehicleOrmEntity],
    synchronize: true,
    dropSchema: true,
  });
}
