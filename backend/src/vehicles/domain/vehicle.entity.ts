export interface VehicleProps {
  placa: string;
  chassi: string;
  renavam: string;
  modelo: string;
  marca: string;
  ano: number;
}

export class Vehicle {
  private constructor(
    private props: VehicleProps,
    private _id?: number,
  ) {}

  static create(props: VehicleProps, id?: number): Vehicle {
    return new Vehicle({ ...props }, id);
  }

  get id(): number | undefined {
    return this._id;
  }

  set id(id: number | undefined) {
    this._id = id;
  }

  get placa(): string {
    return this.props.placa;
  }

  get chassi(): string {
    return this.props.chassi;
  }

  get renavam(): string {
    return this.props.renavam;
  }

  get modelo(): string {
    return this.props.modelo;
  }

  get marca(): string {
    return this.props.marca;
  }

  get ano(): number {
    return this.props.ano;
  }

  update(props: Partial<VehicleProps>): void {
    this.props = { ...this.props, ...props };
  }

  toPrimitives(): VehicleProps & { id?: number } {
    return { id: this._id, ...this.props };
  }
}
