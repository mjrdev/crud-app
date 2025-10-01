# CRUD de Veículos (NestJS + MySQL)

Aplicação NestJS construída segundo princípios de Domain-Driven Design (DDD) para gerenciar um cadastro de veículos. O serviço expõe um conjunto de endpoints REST para criar, listar, consultar, atualizar e remover veículos, persistindo os dados em MySQL (em produção) e usando SQLite em memória para os testes automatizados.

## Visão Geral da Arquitetura

- **Domain** (`src/vehicles/domain`): entidade `Vehicle`, contratos de repositório e erros de domínio.
- **Application** (`src/vehicles/application`): DTOs e casos de uso (create/list/get/update/delete) que contêm as regras de negócio.
- **Infrastructure** (`src/vehicles/infrastructure`): integrações externas como o repositório TypeORM e o publisher RabbitMQ.
- **Interface** (`src/vehicles/interface/rest`): controller REST que publica os endpoints e traduz erros de domínio em respostas HTTP.
- **Configuração**: `TypeOrmModule` carrega as entidades automaticamente via `autoLoadEntities`, utiliza variáveis de ambiente (ver `.env`).

## Requisitos

- Node.js 18+ (para desenvolvimento local) ou Docker 24+
- NPM 10+
- Docker Compose caso execute via contêineres

## Configuração Inicial

2. Copie o arquivo `.env` (ajuste conforme necessário):
   ```bash
   cp .env.example .env
   ```
3. Certifique-se de que o volume `mysql_data` esteja limpo quando trocar de versão do MySQL:
   ```bash
   docker compose down -v   # remove os volumes nomeados
   ```

### Variáveis de ambiente relevantes

- `RABBITMQ_URL` (padrão `amqp://localhost`)
- `RABBITMQ_VEHICLE_NOTIFICATIONS_QUEUE` (padrão `vehicle.notifications`)

## Executando com Docker (recomendado)

```bash
docker compose up --build

# Logs em modo contínuo
docker compose logs -f app
```

A aplicação ficará disponível em `http://localhost:3000`. O serviço só inicia após MySQL e RabbitMQ reportarem saúde; o painel do RabbitMQ pode ser acessado em `http://localhost:15672` usando as credenciais definidas nas variáveis `RABBITMQ_DEFAULT_USER` / `RABBITMQ_DEFAULT_PASS` (padrão `guest`/`guest`).

## Executando em Ambiente Local (sem Docker)

## Endpoints Principais

Todos os endpoints estão definidos em `src/vehicles/interface/rest/vehicles.controller.ts`. Um arquivo `.rest` já está configurado na raiz para testes rápidos com o VS Code REST Client.

```
POST   /vehicles         # cria veículo
GET    /vehicles         # lista todos
GET    /vehicles/:id     # consulta por ID
PATCH  /vehicles/:id     # atualiza parcialmente
DELETE /vehicles/:id     # remove
POST   /vehicles/:id/notify  # publica uma notificação no RabbitMQ
```

## Testes Automatizados

A suíte utiliza SQLite em memória para isolar os testes do MySQL.

```bash
docker compose exec app npm test              # executa toda a suíte (unitária + casos de uso)
docker compose exec app npm run test:e2e      # testa os endpoints usando Nest Testing + Supertest
docker compose exec app npm run test:cov      # gera relatório de cobertura
```

## Estrutura de Pastas

```
src/
 ├─ vehicles/
 │   ├─ application/
 │   │   ├─ dto/
 │   │   └─ use-cases/
│   ├─ domain/
│   ├─ infrastructure/
│   │   ├─ messaging/
│   │   └─ persistence/
 │   └─ interface/
 │       └─ rest/
 └─ app.module.ts
```
