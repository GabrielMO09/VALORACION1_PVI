import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('students')
export class StudentEntity {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    nombres: string;

    @Column({ length: 100 })
    apellidos: string;

    @Column({ length: 40, unique: true })
    matricula: string;

    @Column({ length: 100 })
    carrera: string;

    @Column({ type: 'int' })
    semestre: number;

    @Column({ type: 'float' })
    promedio: number;

    @Column({ length: 20, unique: true })
    documento: string;

    @Column({ length: 100, unique: true })
    email: string;

    @Column({
        type: 'enum',
        enum: ['ACTIVO', 'INACTIVO', 'GRADUADO'],
        default: 'ACTIVO'
    })
    estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}