import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class NotifyVehicleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1024)
  message: string;
}
