import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, MoreThanOrEqual } from 'typeorm';

import { STUDENTS_REPOSITORY } from './repository/student.repository.interface';
import type { StudentsRepository } from './repository/student.repository.interface';   
import { StudentEntity } from './entities/students.entity';
import type { student } from './interfaces/student.interface';
import type { CreateStudentDto } from './dto/create-student.dto';
import type { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
// export class StudentsService {

//     constructor(
//         @InjectRepository(StudentEntity)
//         private readonly repository: Repository<StudentEntity>
//     ) {}

export class StudentsService {
    constructor(
        @Inject(STUDENTS_REPOSITORY)
        private readonly repository: StudentsRepository,
    ) {}

    // Registrar un estudiante
    async create(data: CreateStudentDto): Promise<student> {
        await this.assertUnique(data);
        return this.repository.create(data);
    }

    // Actualizar un estudiante
    async update(id: number, data: UpdateStudentDto): Promise<student> {
        await this.findById(id);

        // Los campos no enviados llegan como undefined: no deben sobrescribir nada.
        const changes: UpdateStudentDto = Object.fromEntries(
            Object.entries(data).filter(([, value]) => value !== undefined),
        );
        await this.assertUnique(changes, id);

        const updated = await this.repository.update(id, changes);

        if (!updated) {
            throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
        }

        return updated;
    }

    // Eliminar un estudiante
    async delete(id: number): Promise<void> {
        if (!(await this.repository.delete(id))) {
            throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
        }
    }

    // Matrícula, documento y email no se pueden repetir
    private async assertUnique(
        data: { matricula?: string; documento?: string; email?: string },
        ownId?: number,
    ) {
        const found = await Promise.all([
            data.matricula ? this.repository.findByEnrollment(data.matricula) : null,
            data.documento ? this.repository.findByDocumento(data.documento) : null,
            data.email ? this.repository.findByEmail(data.email) : null,
        ]);

        const errors = ['matricula', 'documento', 'email']
            .filter((_, index) => found[index] && found[index]!.id !== ownId)
            .map((field) => `El campo ${field} ya está registrado`);

        if (errors.length) {
            throw new BadRequestException(errors);
        }
    }

    // Listar todos los estudiantes
    findAll() {
        return this.repository.findAll();
    }

    // Buscar estudiante por ID
    async findById(id: number): Promise<student> {

        const student = await this.repository.findById(id);

        if (!student) {
            throw new NotFoundException(
                `Estudiante con id ${id} no encontrado`
            );
        }

        return student;
    }

    // Buscar estudiante por documento
    findByDocumento(documento: string) {
        return this.repository.findByDocumento(documento);
    }

    // Listar estudiantes activos
    FindActive() {
        return this.repository.FindActive();
    }

    // Buscar estudiante por matrícula (null si no existe). Lo usa internships.
    findByEnrollment(matricula: string) {
        return this.repository.findByEnrollment(matricula);
    }

    // Validar matrícula
    async validateEnrollment(matricula: string) {

        const student = await this.repository.findByEnrollment(
            matricula
        );

        if (!student) {
            throw new NotFoundException(
                'Matricula no existe'
            );
        }

        return {
            matricula: student.matricula,
            estado: student.estado,
            valido: student.estado === 'ACTIVO'
        };
    }

    // Buscar estudiantes por semestre
    findBySemester(semestre: number) {
        return this.repository.findBySemester(semestre);
    }

    // Buscar estudiantes por carrera
    findByCareer(carrera: string) {
        return this.repository.findByCareer(carrera);
    }

    // Buscar estudiante graduado por ID
    async findGraduatedById(id: number) {

        const student = await this.findById(id);

        if (student.estado !== 'GRADUADO') {
            throw new NotFoundException(
                `Estudiante con id ${id} no es graduado`
            );
        }

        return student;
    }

    // Listar estudiantes graduados
    findGraduates() {
        return this.repository.findGraduates();
    }

    // Buscar estudiantes por promedio mínimo
    findByMinimumAverage(minimumAverage: number) {
        return this.repository.findByMinimumAverage(
            minimumAverage
        );
    }

    // Generar estadísticas académicas
    getAcademicStatistics() {
        return this.repository.getAcademicStatistics();
    }
    }

























// import { student } from './interfaces/student.interface';
// import { STUDENTS} from './data/students.data';

// @Injectable()
// export class StudentsService {
//     private readonly students: student[] = STUDENTS;

//         findAll(): student[] { // Retorna todos los estudiantes
//         return this.students;
//         }
//         findById(id: number): student { // Retorna un estudiante por su id
//         const student = this.students.find(
//             (item) => item.id === id,
//         );  
//         if (!student) {
//             throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
//         }
//         return student;
//     }
//     findByDocumento(documento: string): student[] { // Retorna un estudiante por su documento

//        return this.students.filter(
//             (item) => item.documento === documento
//         );
//     }
//     FindActive(): student[] { // Retorna todos los estudiantes activos
//         return this.students.filter(
//             (item) => item.estado === 'ACTIVO'
//         );
//     }
//     validateEnrollment(matricula: string) { // Retorna un objeto con la matricula, estado y si es valido o no
//         const student = this.students.find(
//             (item) => item.matricula === matricula,
//         );
//         if (!student) {
//             throw new NotFoundException(`Estudiante con matricula ${matricula} no encontrado`);
//         }
//         return {
//             matricula: student.matricula,
//             estado: student.estado,
//             valido: student.estado === 'ACTIVO',
//         };
//     }
// // Buscar estudiantes por semestre
// findBySemester(semestre: number): student[] {
//     return this.students.filter(
//         (item) => item.semestre === semestre
//     );
//     }
// // Buscar estudiantes por carrera
// findByCareer(carrera: string): student[] {
//         const normalizedCareer = carrera.trim().toLowerCase();
//         return this.students.filter(
//             (item) => item.carrera.toLowerCase() === normalizedCareer,
//         );
//     }
// // Listar estudiantes Graduados
//     findGraduatedById(id: number): student {
//         const foundStudent = this.findById(id);
//         if (foundStudent.estado !== 'GRADUADO') {
//             throw new NotFoundException(`Estudiante con id ${id} no es graduado`);
//         }
//         return foundStudent;
//     }
//     findGraduates(): student[] {
//         return this.students.filter((item) => item.estado === 'GRADUADO');
//     }
// // Consultar estudiantes con promedio igual o superior al solicitado
//  findByMinimumAverage(minimumAverage: number): student[] {
//         return this.students.filter((item) => item.promedio >= minimumAverage);
//     }
// // Generar estadistica academica
// getAcademicStatistics() {
//         const careerStatistics = this.students.reduce<
//             Record<string, { totalEstudiantes: number; sumaPromedios: number }>
//         >((statistics, item) => {
//             const career = statistics[item.carrera] ?? {
//                 totalEstudiantes: 0,
//                 sumaPromedios: 0,
//             };
//             career.totalEstudiantes += 1;
//             career.sumaPromedios += item.promedio;
//             statistics[item.carrera] = career;
//             return statistics;
//         }, {});

//         const estudiantesPorEstado = this.students.reduce<Record<string, number>>(
//             (statistics, item) => {
//                 statistics[item.estado] = (statistics[item.estado] ?? 0) + 1;
//                 return statistics;
//             },
//             {},
//         );

//         const promedioGeneral = this.students.length
//             ? this.students.reduce((total, item) => total + item.promedio, 0) /
//               this.students.length
//             : 0;

//         return {
//             totalEstudiantes: this.students.length,
//             totalGraduados: estudiantesPorEstado.GRADUADO ?? 0,
//             promedioGeneral: Number(promedioGeneral.toFixed(2)),
//             estudiantesPorEstado,
//             estudiantesPorCarrera: Object.fromEntries(
//                 Object.entries(careerStatistics).map(([carrera, statistics]) => [
//                     carrera,
//                     {
//                         totalEstudiantes: statistics.totalEstudiantes,
//                         promedioGeneral: Number(
//                             (
//                                 statistics.sumaPromedios /
//                                 statistics.totalEstudiantes
//                             ).toFixed(2),
//                         ),
//                     },
//                 ]),
//             ),
//         };
//     }
    

    

    

   
    

