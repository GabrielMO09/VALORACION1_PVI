import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Client } from 'pg';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { INTERNSHIPS_REPOSITORY } from '../src/internships/repository/internships-repository/internships-repository.interface';
import type { InternshipsRepository } from '../src/internships/repository/internships-repository/internships-repository.interface';

// Usa PostgreSQL real, en una base aparte para no tocar los datos de práctica.
const TEST_DB = 'university_a_test';

describe('Internships (e2e, PostgreSQL)', () => {
  let app: INestApplication<App>;
  const run = Date.now();
  let n = 0;

  const http = () => request(app.getHttpServer());
  const nuevoAlumno = async () => {
    const key = `${run}-${++n}`;
    await http()
      .post('/api/students')
      .send({
        nombres: 'Test',
        apellidos: 'E2E',
        matricula: `E2E-${key}`,
        carrera: 'Sistemas',
        semestre: 6,
        promedio: 90,
        documento: key,
        email: `${key}@example.com`,
        estado: 'ACTIVO',
      })
      .expect(201);
    return `E2E-${key}`;
  };
  const solicitud = (matricula: string) => ({
    matricula,
    empresa: 'Empresa',
    area: 'Area',
    horas: 240,
    modalidad: 'HIBRIDA' as const,
  });

  beforeAll(async () => {
    process.loadEnvFile();
    const admin = new Client({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
    });
    await admin.connect();
    const found = await admin.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [TEST_DB],
    );
    if (!found.rowCount) await admin.query(`CREATE DATABASE ${TEST_DB}`);
    await admin.end();

    process.env.DB_DATABASE = TEST_DB;
    process.env.DB_SYNCHRONIZE = 'true';
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(() => app?.close());

  it('POST ignora el reloj y el estado del cliente: nacen en el servidor', async () => {
    const matricula = await nuevoAlumno();
    const { body } = await http()
      .post('/api/internships')
      .send(solicitud(matricula))
      .expect(201);
    expect(body).toMatchObject({ matricula, estado: 'PENDIENTE' });
    expect(body.id).toEqual(expect.any(Number));
    expect(Date.parse(body.fechaSolicitud)).not.toBeNaN();
  });

  it('POST simultáneos de la misma matrícula: un 201 y el resto 409', async () => {
    const matricula = await nuevoAlumno();
    const responses = await Promise.all(
      Array.from({ length: 8 }, () =>
        http().post('/api/internships').send(solicitud(matricula)),
      ),
    );
    expect(responses.map((r) => r.status).sort((a, b) => a - b)).toEqual([
      201, 409, 409, 409, 409, 409, 409, 409,
    ]);
  });

  it('el índice único parcial bloquea aunque se salte la verificación previa', async () => {
    const matricula = await nuevoAlumno();
    const repository = app.get<InternshipsRepository>(INTERNSHIPS_REPOSITORY);
    await expect(
      repository.create(solicitud(matricula)),
    ).resolves.not.toBeNull();
    await expect(repository.create(solicitud(matricula))).resolves.toBeNull();
  });

  it('PATCH simultáneos: solo uno cambia el estado', async () => {
    const matricula = await nuevoAlumno();
    const { body } = await http()
      .post('/api/internships')
      .send(solicitud(matricula))
      .expect(201);
    const responses = await Promise.all(
      ['APROBADA', 'RECHAZADA'].map((estado) =>
        http().patch(`/api/internships/${body.id}/status`).send({ estado }),
      ),
    );
    expect(responses.map((r) => r.status).sort((a, b) => a - b)).toEqual([
      200, 409,
    ]);
  });

  it('no permite eliminar un estudiante con solicitudes', async () => {
    const matricula = await nuevoAlumno();
    await http()
      .post('/api/internships')
      .send(solicitud(matricula))
      .expect(201);
    const students = await http().get('/api/students').expect(200);
    const { id } = students.body.find(
      (s: { matricula: string }) => s.matricula === matricula,
    );
    await http().delete(`/api/students/${id}`).expect(409);
  });
});
