// aplicar patron de diseño repository para solucion alterna a la memoria.
import { Injectable } from '@nestjs/common';
import { STUDENTS } from '../data/students.data';
import {student} from '../interfaces/student.interface';
import { StudentsRepository } from './student.repository.interface';
import type { CreateStudentDto } from '../dto/create-student.dto';
import type { UpdateStudentDto } from '../dto/update-student.dto';
import { read } from 'fs';
import { on } from 'events';

@Injectable()
export class MemoryStudentRepository implements StudentsRepository {
    private readonly students: student[] = STUDENTS;
    async findByEmail(email: string): Promise<student | null> {
        return this.students.find(student => student.email === email) || null;
    }
    async create(data: CreateStudentDto): Promise<student> {
        const id = Math.max(0, ...this.students.map(student => student.id)) + 1;
        const created = { id, ...data };
        this.students.push(created);
        return created;
    }
    async update(id: number, data: UpdateStudentDto): Promise<student | null> {
        const student = this.students.find(student => student.id === id);
        return student ? Object.assign(student, data) : null;
    }
    async delete(id: number): Promise<boolean> {
        const index = this.students.findIndex(student => student.id === id);
        if (index === -1) return false;
        this.students.splice(index, 1);
        return true;
    }
    async findAll(): Promise<student[]> {
        return this.students;
    }
    async findByEnrollment(matricula: string): Promise<student | null> {
        const student = this.students.find(student => student.matricula === matricula);
        return student || null;
    }
    async findById(id: number): Promise<student | null> {
        const student = this.students.find(student => student.id === id);
        return student || null;
    }
    async FindActive(): Promise<student[]> {
        return this.students.filter(student => student.estado === 'ACTIVO');
    }
    async findByDocumento(documento: string): Promise<student | null> {
        const student = this.students.find(student => student.documento === documento);
        return student || null;
    }
    async validateEnrollment(matricula: string): Promise<boolean> {
        const student = this.students.find(student => student.matricula === matricula);
        return student ? student.estado === 'ACTIVO' : false;
    }
    async findGraduatedById(id: number): Promise<student | null> {
        const student = this.students.find(student => student.id === id && student.estado === 'GRADUADO');
        return student || null;
    }
    async findBySemester(semestre: number): Promise<student[]> {
        return this.students.filter(student => student.semestre === semestre);
    }
    async findByCareer(carrera: string): Promise<student[]> {
        return this.students.filter(student => student.carrera === carrera);
    }
    async findGraduates(): Promise<student[]> {
        return this.students.filter(student => student.estado === 'GRADUADO');
    }
    async findByMinimumAverage(promedio: number): Promise<student[]> {
        return this.students.filter(student => student.promedio >= promedio);
    }
    async getAcademicStatistics(): Promise<{
        totalStudents: number;
        activeStudents: number;
        inactiveStudents: number;
        graduatedStudents: number;
        averageGrade: number;
    }> {
        const totalStudents = this.students.length;
        const activeStudents = this.students.filter(student => student.estado === 'ACTIVO').length;
        const inactiveStudents = this.students.filter(student => student.estado === 'INACTIVO').length;
        const graduatedStudents = this.students.filter(student => student.estado === 'GRADUADO').length;
        const averageGrade = totalStudents > 0 ? this.students.reduce((sum, student) => sum + student.promedio, 0) / totalStudents : 0;

        return {
            totalStudents,
            activeStudents,
            inactiveStudents,
            graduatedStudents,
            averageGrade
        };
    }
}