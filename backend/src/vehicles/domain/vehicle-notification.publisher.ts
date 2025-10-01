export interface VehicleNotificationPayload {
  vehicleId: number;
  message: string;
  timestamp: string;
}

export interface VehicleNotificationPublisher {
  publish(notification: VehicleNotificationPayload): Promise<void>;
}

export const VEHICLE_NOTIFICATION_PUBLISHER = Symbol('VehicleNotificationPublisher');
