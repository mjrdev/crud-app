export class VehicleNotFoundError extends Error {
  constructor(id: number) {
    super(`Veículo com id ${id} não foi encontrado.`);
  }
}

export class VehicleDuplicateError extends Error {
  constructor() {
    super('Veículo com placa, chassi ou renavam duplicado.');
  }
}
