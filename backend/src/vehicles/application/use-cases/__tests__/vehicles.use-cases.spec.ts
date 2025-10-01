import { Vehicle } from '../../../domain/vehicle.entity';
import {
  VehicleDuplicateError,
  VehicleNotFoundError,
} from '../../../domain/errors';
import { VEHICLE_REPOSITORY } from '../../../domain/vehicle.repository';
import { CreateVehicleUseCase } from '../create-vehicle.use-case';
import { DeleteVehicleUseCase } from '../delete-vehicle.use-case';
import { GetVehicleUseCase } from '../get-vehicle.use-case';
import { ListVehiclesUseCase } from '../list-vehicles.use-case';
import { UpdateVehicleUseCase } from '../update-vehicle.use-case';
import { CreateVehicleDto } from '../../dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../../dto/update-vehicle.dto';

class InMemoryVehicleRepository {
  private items: Vehicle[] = [];
  private nextId = 1;

  async save(vehicle: Vehicle): Promise<Vehicle> {
    if (!vehicle.id) {
      const duplicate = this.items.find(
        (existing) =>
          existing.placa === vehicle.placa ||
          existing.chassi === vehicle.chassi ||
          existing.renavam === vehicle.renavam,
      );

      if (duplicate) {
        throw new VehicleDuplicateError();
      }

      vehicle.id = this.nextId++;
      this.items.push(vehicle);
      return vehicle;
    }

    const index = this.items.findIndex((item) => item.id === vehicle.id);
    if (index === -1) {
      throw new VehicleNotFoundError(vehicle.id);
    }

    const duplicate = this.items.find(
      (existing, existingIndex) =>
        existingIndex !== index &&
        (existing.placa === vehicle.placa ||
          existing.chassi === vehicle.chassi ||
          existing.renavam === vehicle.renavam),
    );

    if (duplicate) {
      throw new VehicleDuplicateError();
    }

    this.items[index] = vehicle;
    return vehicle;
  }

  async findAll(): Promise<Vehicle[]> {
    return this.items.map((item) => Vehicle.create(item.toPrimitives(), item.id));
  }

  async findById(id: number): Promise<Vehicle | null> {
    const vehicle = this.items.find((item) => item.id === id);
    return vehicle ? Vehicle.create(vehicle.toPrimitives(), vehicle.id) : null;
  }

  async remove(id: number): Promise<void> {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new VehicleNotFoundError(id);
    }
    this.items.splice(index, 1);
  }
}

describe('Vehicle use cases', () => {
  const repository = new InMemoryVehicleRepository();
  const dependencies = { [VEHICLE_REPOSITORY]: repository } as const;

  const createVehicle = new CreateVehicleUseCase(
    dependencies[VEHICLE_REPOSITORY],
  );
  const listVehicles = new ListVehiclesUseCase(
    dependencies[VEHICLE_REPOSITORY],
  );
  const getVehicle = new GetVehicleUseCase(dependencies[VEHICLE_REPOSITORY]);
  const updateVehicle = new UpdateVehicleUseCase(
    dependencies[VEHICLE_REPOSITORY],
  );
  const deleteVehicle = new DeleteVehicleUseCase(
    dependencies[VEHICLE_REPOSITORY],
  );

  const baseVehicle: CreateVehicleDto = {
    placa: 'ABC1D23',
    chassi: '9BWZZZ377VT004251',
    renavam: '12345678901',
    modelo: 'Corolla',
    marca: 'Toyota',
    ano: 2024,
  };

  beforeEach(() => {
    (repository as any).items = [];
    (repository as any).nextId = 1;
  });

  it('creates a vehicle', async () => {
    const vehicle = await createVehicle.execute(baseVehicle);

    expect(vehicle.id).toBeDefined();
    expect(vehicle.marca).toBe(baseVehicle.marca);
  });

  it('prevents duplicate identifiers', async () => {
    await createVehicle.execute(baseVehicle);

    await expect(createVehicle.execute(baseVehicle)).rejects.toBeInstanceOf(
      VehicleDuplicateError,
    );
  });

  it('lists vehicles', async () => {
    await createVehicle.execute(baseVehicle);
    const vehicles = await listVehicles.execute();

    expect(vehicles).toHaveLength(1);
    expect(vehicles[0].placa).toBe(baseVehicle.placa);
  });

  it('gets a vehicle by id', async () => {
    const created = await createVehicle.execute(baseVehicle);
    const found = await getVehicle.execute(created.id!);

    expect(found.id).toEqual(created.id);
  });

  it('updates a vehicle', async () => {
    const created = await createVehicle.execute(baseVehicle);

    const update: UpdateVehicleDto = {
      modelo: 'Corolla Altis',
      ano: 2025,
    };

    const updated = await updateVehicle.execute(created.id!, update);

    expect(updated.modelo).toBe(update.modelo);
    expect(updated.ano).toBe(update.ano);
  });

  it('deletes a vehicle', async () => {
    const created = await createVehicle.execute(baseVehicle);
    await deleteVehicle.execute(created.id!);

    await expect(getVehicle.execute(created.id!)).rejects.toBeInstanceOf(
      VehicleNotFoundError,
    );
  });
});
