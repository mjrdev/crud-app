import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Vehicle } from '../../domain/vehicle.entity';

@Entity({ name: 'vehicles' })
export class VehicleOrmEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  placa!: string;

  @Column({ unique: true })
  chassi!: string;

  @Column({ unique: true })
  renavam!: string;

  @Column()
  modelo!: string;

  @Column()
  marca!: string;

  @Column({ type: 'int' })
  ano!: number;

  static fromDomain(vehicle: Vehicle): VehicleOrmEntity {
    const orm = new VehicleOrmEntity();
    const props = vehicle.toPrimitives();
    if (props.id) {
      orm.id = props.id;
    }
    orm.placa = props.placa;
    orm.chassi = props.chassi;
    orm.renavam = props.renavam;
    orm.modelo = props.modelo;
    orm.marca = props.marca;
    orm.ano = props.ano;
    return orm;
  }

  toDomain(): Vehicle {
    return Vehicle.create(
      {
        placa: this.placa,
        chassi: this.chassi,
        renavam: this.renavam,
        modelo: this.modelo,
        marca: this.marca,
        ano: this.ano,
      },
      this.id,
    );
  }
}
