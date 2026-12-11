import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { StudentEntity } from '../entities/students.entity';
import { StudentsRepository } from './student.repository.interface';
import type { CreateStudentDto } from '../dto/create-student.dto';
import type { UpdateStudentDto } from '../dto/update-student.dto';

@Injectable()
export class TypeOrmStudentRepository implements StudentsRepository {
    constructor(
        @InjectRepository(StudentEntity)
        private readonly repository: Repository<StudentEntity>
    ) {} 
    findByEmail(email: string): Promise<StudentEntity | null> {
        return this.repository.findOneBy({ email });
    }
    create(data: CreateStudentDto): Promise<StudentEntity> {
        return this.repository.save(this.repository.create(data));
    }
    async update(id: number, data: UpdateStudentDto): Promise<StudentEntity | null> {
        const student = await this.repository.findOneBy({ id });
        return student ? this.repository.save(this.repository.merge(student, data)) : null;
    }
    async delete(id: number): Promise<boolean> {
        try {
            const result = await this.repository.delete(id);
            return !!result.affected;
        } catch (error) {
            // 23503: otra tabla referencia al estudiante (p. ej. internship_applications).
            if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23503') {
                throw new ConflictException('El estudiante tiene registros asociados y no se puede eliminar');
            }
            throw error;
        }
    }
    findAll(): Promise<StudentEntity[]> {
        return this.repository.find();
    }
    findById(id: number): Promise<StudentEntity | null> {
        return this.repository.findOneBy({ id });
    }
    FindActive(): Promise<StudentEntity[]> {
        return this.repository.findBy({ estado: 'ACTIVO' });
    }
    findByDocumento(documento: string): Promise<StudentEntity | null> {
        return this.repository.findOneBy({ documento });
    }
    findByEnrollment(matricula: string): Promise<StudentEntity | null> {
        return this.repository.findOneBy({ matricula });
    }
    async validateEnrollment(matricula: string): Promise<boolean> {
        const student = await this.repository.findOneBy({ matricula });
        return student ? student.estado === 'ACTIVO' : false;
    }
    findGraduatedById(id: number): Promise<StudentEntity | null> {
        return this.repository.findOneBy({ id, estado: 'GRADUADO' });
    }
    findBySemester(semestre: number): Promise<StudentEntity[]> {
        return this.repository.findBy({ semestre });
    }
    findByCareer(carrera: string): Promise<StudentEntity[]> {
        return this.repository.findBy({ carrera });
    }
    findGraduates(): Promise<StudentEntity[]> {
        return this.repository.findBy({ estado: 'GRADUADO' });
    }
    findByMinimumAverage(promedio: number): Promise<StudentEntity[]> {
        return this.repository.createQueryBuilder('student')
            .where('student.promedio >= :promedio', { promedio })
            .getMany();
    }
    async getAcademicStatistics(): Promise<{
        totalStudents: number;
        activeStudents: number;
        inactiveStudents: number;
        graduatedStudents: number;
        averageGrade: number;
    }> {
        const totalStudents = await this.repository.count();
        const activeStudents = await this.repository.count({ where: { estado: 'ACTIVO' } });
        const inactiveStudents = await this.repository.count({ where: { estado: 'INACTIVO' } });
        const graduatedStudents = await this.repository.count({ where: { estado: 'GRADUADO' } });
        const averageGrade = await this.repository.createQueryBuilder('student')
            .select('AVG(student.promedio)', 'average')
            .getRawOne();

        return {
            totalStudents,
            activeStudents,
            inactiveStudents,
            graduatedStudents,
            averageGrade: parseFloat(averageGrade.average)
        };
    
    }
}
