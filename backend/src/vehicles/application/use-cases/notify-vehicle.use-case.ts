import { Inject, Injectable } from '@nestjs/common';
import {
  VEHICLE_NOTIFICATION_PUBLISHER,
  type VehicleNotificationPublisher,
} from '../../domain/vehicle-notification.publisher';
import { VehicleNotFoundError } from '../../domain/errors';
import {
  VEHICLE_REPOSITORY,
  type VehicleRepository,
} from '../../domain/vehicle.repository';

export interface NotifyVehicleInput {
  vehicleId: number;
  message: string;
}

@Injectable()
export class NotifyVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
    @Inject(VEHICLE_NOTIFICATION_PUBLISHER)
    private readonly notificationPublisher: VehicleNotificationPublisher,
  ) {}

  async execute({ vehicleId, message }: NotifyVehicleInput): Promise<void> {
    const vehicle = await this.vehicleRepository.findById(vehicleId);

    if (!vehicle) {
      throw new VehicleNotFoundError(vehicleId);
    }

    await this.notificationPublisher.publish({
      vehicleId,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
