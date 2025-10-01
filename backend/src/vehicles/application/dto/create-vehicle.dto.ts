import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

const NEXT_YEAR = new Date().getFullYear() + 1;

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  placa: string;

  @IsString()
  @IsNotEmpty()
  chassi: string;

  @IsString()
  @IsNotEmpty()
  renavam: string;

  @IsString()
  @IsNotEmpty()
  modelo: string;

  @IsString()
  @IsNotEmpty()
  marca: string;

  @IsInt()
  @Min(1900)
  @Max(NEXT_YEAR)
  ano: number;
}
