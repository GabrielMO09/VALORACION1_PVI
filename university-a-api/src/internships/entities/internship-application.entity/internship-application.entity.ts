import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { StudentEntity } from '../../../students/entities/students.entity';
import {
  ESTADOS,
  MODALIDADES,
} from '../../interfaces/internship/internship.interface';
import type {
  EstadoSolicitud,
  Modalidad,
} from '../../interfaces/internship/internship.interface';

export const UQ_SOLICITUD_BLOQUEANTE = 'uq_internship_matricula_bloqueante';

// Índice único parcial: PostgreSQL impide dos solicitudes bloqueantes aunque lleguen a la vez.
@Index(UQ_SOLICITUD_BLOQUEANTE, ['matricula'], {
  unique: true,
  where: `"estado" IN ('PENDIENTE', 'APROBADA')`,
})
@Entity('internship_applications')
export class InternshipApplication {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 40 })
  matricula: string;

  // FK hacia students.matricula (única). No se carga en las respuestas.
  @ManyToOne(() => StudentEntity, { nullable: false })
  @JoinColumn({ name: 'matricula', referencedColumnName: 'matricula' })
  student?: StudentEntity;

  @Column({ length: 150 })
  empresa: string;

  @Column({ length: 100 })
  area: string;

  @Column({ type: 'int' })
  horas: number;

  @Column({ type: 'enum', enum: MODALIDADES })
  modalidad: Modalidad;

  @Column({ type: 'enum', enum: ESTADOS, default: 'PENDIENTE' })
  estado: EstadoSolicitud;

  @CreateDateColumn({ type: 'timestamptz' })
  fechaSolicitud: Date;
}
