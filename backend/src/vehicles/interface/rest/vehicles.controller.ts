import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateVehicleDto } from '../../application/dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../../application/dto/update-vehicle.dto';
import { NotifyVehicleDto } from '../../application/dto/notify-vehicle.dto';
import { CreateVehicleUseCase } from '../../application/use-cases/create-vehicle.use-case';
import { DeleteVehicleUseCase } from '../../application/use-cases/delete-vehicle.use-case';
import { GetVehicleUseCase } from '../../application/use-cases/get-vehicle.use-case';
import { ListVehiclesUseCase } from '../../application/use-cases/list-vehicles.use-case';
import { UpdateVehicleUseCase } from '../../application/use-cases/update-vehicle.use-case';
import { NotifyVehicleUseCase } from '../../application/use-cases/notify-vehicle.use-case';
import {
  VehicleDuplicateError,
  VehicleNotFoundError,
} from '../../domain/errors';
import { Vehicle } from '../../domain/vehicle.entity';

@Controller('vehicles')
export class VehiclesController {
  constructor(
    private readonly createVehicleUseCase: CreateVehicleUseCase,
    private readonly listVehiclesUseCase: ListVehiclesUseCase,
    private readonly getVehicleUseCase: GetVehicleUseCase,
    private readonly updateVehicleUseCase: UpdateVehicleUseCase,
    private readonly deleteVehicleUseCase: DeleteVehicleUseCase,
    private readonly notifyVehicleUseCase: NotifyVehicleUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateVehicleDto) {
    try {
      const vehicle = await this.createVehicleUseCase.execute(dto);
      return this.toResponse(vehicle);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Get()
  async findAll() {
    const vehicles = await this.listVehiclesUseCase.execute();
    return vehicles.map((vehicle) => this.toResponse(vehicle));
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    try {
      const vehicle = await this.getVehicleUseCase.execute(id);
      return this.toResponse(vehicle);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVehicleDto,
  ) {
    try {
      const vehicle = await this.updateVehicleUseCase.execute(id, dto);
      return this.toResponse(vehicle);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    try {
      await this.deleteVehicleUseCase.execute(id);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Post(':id/notify')
  @HttpCode(202)
  async notify(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: NotifyVehicleDto,
  ) {
    try {
      await this.notifyVehicleUseCase.execute({
        vehicleId: id,
        message: dto.message,
      });
      return { status: 'enfileirado' };
    } catch (error) {
      this.handleError(error);
    }
  }

  private toResponse(vehicle: Vehicle) {
    return vehicle.toPrimitives();
  }

  private handleError(error: unknown): never {
    if (error instanceof VehicleDuplicateError) {
      throw new ConflictException('Placa, chassi ou renavam já cadastrados.');
    }
    if (error instanceof VehicleNotFoundError) {
      throw new NotFoundException(error.message);
    }
    throw error;
  }
}
