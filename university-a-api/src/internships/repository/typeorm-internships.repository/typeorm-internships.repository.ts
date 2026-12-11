import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, QueryFailedError, Repository } from 'typeorm';
import type { CreateInternshipDto } from '../../dto/create-internship.dto/create-internship.dto';
import {
  InternshipApplication,
  UQ_SOLICITUD_BLOQUEANTE,
} from '../../entities/internship-application.entity/internship-application.entity';
import { ESTADOS_BLOQUEANTES } from '../../interfaces/internship/internship.interface';
import type { EstadoSolicitud } from '../../interfaces/internship/internship.interface';
import type { InternshipsRepository } from '../internships-repository/internships-repository.interface';

// Máximo de un INTEGER de PostgreSQL: un id mayor no existe y haría fallar la consulta.
const MAX_INT = 2147483647;

@Injectable()
export class TypeOrmInternshipsRepository implements InternshipsRepository {
  constructor(
    @InjectRepository(InternshipApplication)
    private readonly repository: Repository<InternshipApplication>,
  ) {}

  async create(
    data: CreateInternshipDto,
  ): Promise<InternshipApplication | null> {
    try {
      return await this.repository.save(this.repository.create(data));
    } catch (error) {
      // Solo la violación de ese índice es un conflicto; el resto se propaga.
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { constraint?: string }).constraint ===
          UQ_SOLICITUD_BLOQUEANTE
      ) {
        return null;
      }
      throw error;
    }
  }

  findAll() {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  async findById(id: number) {
    return id > MAX_INT ? null : this.repository.findOneBy({ id });
  }

  findByMatricula(matricula: string) {
    return this.repository.find({ where: { matricula }, order: { id: 'ASC' } });
  }

  findBlockingByMatricula(matricula: string) {
    return this.repository.findOneBy({
      matricula,
      estado: In(ESTADOS_BLOQUEANTES),
    });
  }

  async updateStatusIfPending(id: number, estado: EstadoSolicitud) {
    const result = await this.repository.update(
      { id, estado: 'PENDIENTE' },
      { estado },
    );
    return result.affected === 1;
  }
}
