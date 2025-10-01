import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateVehicleUseCase } from './application/use-cases/create-vehicle.use-case';
import { DeleteVehicleUseCase } from './application/use-cases/delete-vehicle.use-case';
import { GetVehicleUseCase } from './application/use-cases/get-vehicle.use-case';
import { ListVehiclesUseCase } from './application/use-cases/list-vehicles.use-case';
import { NotifyVehicleUseCase } from './application/use-cases/notify-vehicle.use-case';
import { UpdateVehicleUseCase } from './application/use-cases/update-vehicle.use-case';
import { VEHICLE_REPOSITORY } from './domain/vehicle.repository';
import { VEHICLE_NOTIFICATION_PUBLISHER } from './domain/vehicle-notification.publisher';
import { VehiclesController } from './interface/rest/vehicles.controller';
import { TypeOrmVehicleRepository } from './infrastructure/persistence/typeorm-vehicle.repository';
import { VehicleOrmEntity } from './infrastructure/persistence/vehicle.orm-entity';
import { RabbitMqVehicleNotificationPublisher } from './infrastructure/messaging/rabbitmq-vehicle-notification.publisher';

@Module({
  imports: [TypeOrmModule.forFeature([VehicleOrmEntity])],
  controllers: [VehiclesController],
  providers: [
    { provide: VEHICLE_REPOSITORY, useClass: TypeOrmVehicleRepository },
    { provide: VEHICLE_NOTIFICATION_PUBLISHER, useClass: RabbitMqVehicleNotificationPublisher },
    CreateVehicleUseCase,
    ListVehiclesUseCase,
    GetVehicleUseCase,
    UpdateVehicleUseCase,
    DeleteVehicleUseCase,
    NotifyVehicleUseCase,
  ],
})
export class VehiclesModule {}
