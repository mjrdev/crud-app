import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Channel, Connection, connect } from 'amqplib';
import {
  type VehicleNotificationPayload,
  type VehicleNotificationPublisher,
} from '../../domain/vehicle-notification.publisher';

const DEFAULT_URL = 'amqp://localhost';
const DEFAULT_QUEUE = 'vehicle.notifications';

@Injectable()
export class RabbitMqVehicleNotificationPublisher
  implements VehicleNotificationPublisher, OnModuleDestroy
{
  private readonly logger = new Logger(
    RabbitMqVehicleNotificationPublisher.name,
  );
  private connection?: Connection;
  private channel?: Channel;
  private readonly queueName =
    process.env.RABBITMQ_VEHICLE_NOTIFICATIONS_QUEUE ?? DEFAULT_QUEUE;

  private async ensureChannel(): Promise<Channel> {
    if (this.channel) {
      return this.channel;
    }

    const url = process.env.RABBITMQ_URL || DEFAULT_URL;

    this.connection = await connect(url);
    this.channel = await this.connection.createChannel();
    await this.channel.assertQueue(this.queueName, {
      durable: true,
    });

    return this.channel;
  }

  async publish(notification: VehicleNotificationPayload): Promise<void> {
    const channel = await this.ensureChannel();
    const payload = Buffer.from(JSON.stringify(notification));
    const sent = channel.sendToQueue(this.queueName, payload, {
      persistent: true,
      contentType: 'application/json',
    });

    if (!sent) {
      this.logger.warn(
        `Failed to enqueue notification for vehicle ${notification.vehicleId}.`,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    try {
      if (this.channel) {
        await this.channel.close();
      }
    } catch (error) {
      this.logger.warn(
        `Failed to close RabbitMQ channel cleanly: ${(error as Error).message}`,
      );
    }

    try {
      if (this.connection) {
        await this.connection.close();
      }
    } catch (error) {
      this.logger.warn(
        `Failed to close RabbitMQ connection cleanly: ${(error as Error).message}`,
      );
    }
  }
}
