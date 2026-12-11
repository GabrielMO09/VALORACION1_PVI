import type { CreateInternshipDto } from '../../dto/create-internship.dto/create-internship.dto';
import type {
  EstadoSolicitud,
  Internship,
} from '../../interfaces/internship/internship.interface';

export const INTERNSHIPS_REPOSITORY = Symbol('INTERNSHIPS_REPOSITORY');

export interface InternshipsRepository {
  /** Devuelve null si la matrícula ya tiene una solicitud bloqueante. */
  create(data: CreateInternshipDto): Promise<Internship | null>;
  findAll(): Promise<Internship[]>;
  findById(id: number): Promise<Internship | null>;
  findByMatricula(matricula: string): Promise<Internship[]>;
  findBlockingByMatricula(matricula: string): Promise<Internship | null>;
  /** Solo actualiza si sigue PENDIENTE. Devuelve false si no cambió nada. */
  updateStatusIfPending(id: number, estado: EstadoSolicitud): Promise<boolean>;
}
