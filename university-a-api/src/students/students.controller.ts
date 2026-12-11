import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Patch,
    Post,
    Param,
    ParseFloatPipe,
    ParseIntPipe
} from '@nestjs/common';

import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';

@Controller('students')
export class StudentsController {

    constructor(
        private readonly studentsService: StudentsService
    ) {}

    // Registrar un estudiante
    @Post()
    create(@Body() data: CreateStudentDto) {
        return this.studentsService.create(data);
    }

    // Actualizar un estudiante
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() data: UpdateStudentDto
    ) {
        return this.studentsService.update(id, data);
    }

    // Eliminar un estudiante
    @Delete(':id')
    @HttpCode(204)
    delete(@Param('id', ParseIntPipe) id: number) {
        return this.studentsService.delete(id);
    }

    @Get()
    findAll() {
        return this.studentsService.findAll();
    }

    @Get('Active')
    FindActive() {
        return this.studentsService.FindActive();
    }

    @Get('Documento/:documento')
    findByDocumento(
        @Param('documento') documento: string
    ) {
        return this.studentsService.findByDocumento(documento);
    }

    @Get('validate/:matricula')
    validateEnrollment(
        @Param('matricula') matricula: string
    ) {
        return this.studentsService.validateEnrollment(matricula);
    }

    @Get('Graduado/:id')
    findGraduatedById(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.studentsService.findGraduatedById(id);
    }

    // Buscar estudiantes por semestre
    @Get('Semestre/:semestre')
    findBySemester(
        @Param('semestre', ParseIntPipe) semestre: number
    ) {
        return this.studentsService.findBySemester(semestre);
    }

    // Buscar estudiantes por carrera
    @Get('Carrera/:carrera')
    findByCareer(
        @Param('carrera') carrera: string
    ) {
        return this.studentsService.findByCareer(carrera);
    }

    // Listar estudiantes graduados
    @Get('Graduados')
    findGraduates() {
        return this.studentsService.findGraduates();
    }

    // Consultar estudiantes con promedio igual o superior al solicitado
    @Get('Promedio/:minimo')
    findByMinimumAverage(
        @Param('minimo', ParseFloatPipe) minimumAverage: number
    ) {
        return this.studentsService.findByMinimumAverage(minimumAverage);
    }

    // Generar estadística académica
    @Get('Estadisticas')
    getAcademicStatistics() {
        return this.studentsService.getAcademicStatistics();
    }

    // Buscar estudiante por ID
    @Get(':id')
    findById(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.studentsService.findById(id);
    }
    
}