import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { StudentsService } from '../students/students.service';
import type { CreateInternshipDto } from './dto/create-internship.dto/create-internship.dto';
import { INTERNSHIPS_REPOSITORY } from './repository/internships-repository/internships-repository.interface';
import type { InternshipsRepository } from './repository/internships-repository/internships-repository.interface';

@Injectable()
export class InternshipsService {
  constructor(
    @Inject(INTERNSHIPS_REPOSITORY)
    private readonly repository: InternshipsRepository,
    private readonly studentsService: StudentsService,
  ) {}

  async create(data: CreateInternshipDto) {
    await this.assertEligible(data.matricula);

    const duplicada = `La matrícula ${data.matricula} ya tiene una solicitud pendiente o aprobada`;
    if (await this.repository.findBlockingByMatricula(data.matricula)) {
      throw new ConflictException(duplicada);
    }

    const created = await this.repository.create(data);
    if (!created) throw new ConflictException(duplicada);
    return created;
  }

  findAll() {
    return this.repository.findAll();
  }

  async findById(id: number) {
    const internship = await this.repository.findById(id);
    if (!internship) {
      throw new NotFoundException(`Solicitud con id ${id} no encontrada`);
    }
    return internship;
  }

  findByMatricula(matricula: string) {
    return this.repository.findByMatricula(matricula);
  }

  async updateStatus(id: number, estado: 'APROBADA' | 'RECHAZADA') {
    await this.findById(id);
    if (!(await this.repository.updateStatusIfPending(id, estado))) {
      throw new ConflictException(
        'Solo se puede cambiar el estado de una solicitud PENDIENTE',
      );
    }
    return this.findById(id);
  }

  // RN01 a RN04: los datos académicos salen de students, nunca del cliente.
  private async assertEligible(matricula: string) {
    const student = await this.studentsService.findByEnrollment(matricula);
    if (!student) {
      throw new NotFoundException(`La matrícula ${matricula} no existe`);
    }
    if (student.estado !== 'ACTIVO') {
      throw new UnprocessableEntityException(
        `El estudiante debe estar ACTIVO (estado actual: ${student.estado})`,
      );
    }
    if (student.semestre < 5) {
      throw new UnprocessableEntityException(
        `Se requiere semestre 5 o superior (actual: ${student.semestre})`,
      );
    }
    if (student.promedio < 80) {
      throw new UnprocessableEntityException(
        `Se requiere promedio de 80 o superior (actual: ${student.promedio})`,
      );
    }
  }
}
