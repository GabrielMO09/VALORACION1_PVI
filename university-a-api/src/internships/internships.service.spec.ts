import {
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { StudentsService } from '../students/students.service';
import { InternshipsService } from './internships.service';
import { INTERNSHIPS_REPOSITORY } from './repository/internships-repository/internships-repository.interface';

describe('InternshipsService', () => {
  const alumno = { estado: 'ACTIVO', semestre: 5, promedio: 80 };
  const dto = {
    matricula: 'UA-2026-001',
    empresa: 'E',
    area: 'A',
    horas: 240,
    modalidad: 'REMOTA' as const,
  };
  const students = { findByEnrollment: jest.fn() };
  const repository = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByMatricula: jest.fn(),
    findBlockingByMatricula: jest.fn(),
    updateStatusIfPending: jest.fn(),
  };
  let service: InternshipsService;

  beforeEach(async () => {
    jest.resetAllMocks();
    students.findByEnrollment.mockResolvedValue(alumno);
    repository.findBlockingByMatricula.mockResolvedValue(null);
    repository.create.mockResolvedValue({ id: 1, ...dto });
    const module = await Test.createTestingModule({
      providers: [
        InternshipsService,
        { provide: StudentsService, useValue: students },
        { provide: INTERNSHIPS_REPOSITORY, useValue: repository },
      ],
    }).compile();
    service = module.get(InternshipsService);
  });

  it('crea con los límites académicos exactos (semestre 5, promedio 80)', async () => {
    await expect(service.create(dto)).resolves.toMatchObject({ id: 1 });
    expect(repository.create).toHaveBeenCalledWith(dto);
  });

  it.each([
    ['RN01 matrícula inexistente', null, NotFoundException],
    [
      'RN02 inactivo',
      { ...alumno, estado: 'INACTIVO' },
      UnprocessableEntityException,
    ],
    [
      'RN02 graduado',
      { ...alumno, estado: 'GRADUADO' },
      UnprocessableEntityException,
    ],
    [
      'RN03 semestre 4',
      { ...alumno, semestre: 4 },
      UnprocessableEntityException,
    ],
    [
      'RN04 promedio 79.99',
      { ...alumno, promedio: 79.99 },
      UnprocessableEntityException,
    ],
  ])('%s', async (_caso, student, error) => {
    students.findByEnrollment.mockResolvedValue(student);
    await expect(service.create(dto)).rejects.toThrow(error);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('RN07 rechaza si ya existe una solicitud bloqueante', async () => {
    repository.findBlockingByMatricula.mockResolvedValue({ id: 9 });
    await expect(service.create(dto)).rejects.toThrow(ConflictException);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('RN07 devuelve 409 si el índice único gana la carrera', async () => {
    repository.create.mockResolvedValue(null);
    await expect(service.create(dto)).rejects.toThrow(ConflictException);
  });

  it('404 al consultar o actualizar un id inexistente', async () => {
    repository.findById.mockResolvedValue(null);
    await expect(service.findById(7)).rejects.toThrow(NotFoundException);
    await expect(service.updateStatus(7, 'APROBADA')).rejects.toThrow(
      NotFoundException,
    );
    expect(repository.updateStatusIfPending).not.toHaveBeenCalled();
  });

  it('actualiza una pendiente y devuelve el registro nuevo', async () => {
    repository.findById.mockResolvedValue({ id: 1, estado: 'APROBADA' });
    repository.updateStatusIfPending.mockResolvedValue(true);
    await expect(service.updateStatus(1, 'APROBADA')).resolves.toMatchObject({
      estado: 'APROBADA',
    });
  });

  it('409 si la solicitud ya no está pendiente', async () => {
    repository.findById.mockResolvedValue({ id: 1, estado: 'APROBADA' });
    repository.updateStatusIfPending.mockResolvedValue(false);
    await expect(service.updateStatus(1, 'APROBADA')).rejects.toThrow(
      ConflictException,
    );
  });
});
