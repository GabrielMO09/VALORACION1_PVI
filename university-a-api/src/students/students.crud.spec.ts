import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { MemoryStudentRepository } from './repository/memory-students.repository';
import { STUDENTS_REPOSITORY } from './repository/student.repository.interface';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';

// Usa el repositorio en memoria: no toca PostgreSQL.
describe('Students POST, PATCH y DELETE', () => {
    let app: INestApplication;

    const nuevo = {
        nombres: 'Eva', apellidos: 'Paz', matricula: 'MAT-TEST-1', carrera: 'Derecho',
        semestre: 1, promedio: 70, documento: '99999999', email: 'eva@example.com', estado: 'ACTIVO',
    };

    beforeAll(async () => {
        const module = await Test.createTestingModule({
            controllers: [StudentsController],
            providers: [
                StudentsService,
                { provide: STUDENTS_REPOSITORY, useClass: MemoryStudentRepository },
            ],
        }).compile();

        app = module.createNestApplication();
        // Misma configuración que main.ts
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
        await app.init();
    });

    afterAll(() => app.close());

    it('crea, actualiza y elimina', async () => {
        const http = request(app.getHttpServer());

        const { body } = await http.post('/students').send(nuevo).expect(201);
        expect(body).toEqual({ id: 11, ...nuevo });

        const actualizado = await http.patch('/students/11').send({ promedio: 80 }).expect(200);
        expect(actualizado.body).toEqual({ id: 11, ...nuevo, promedio: 80 });

        await http.delete('/students/11').expect(204);
        await http.delete('/students/11').expect(404);
        await http.patch('/students/11').send({ promedio: 80 }).expect(404);
    });

    it('rechaza datos inválidos o repetidos', async () => {
        const http = request(app.getHttpServer());

        await http.post('/students').send({}).expect(400);
        await http.post('/students').send({ ...nuevo, documento: '10000001' }).expect(400);
        await http.post('/students').send({ ...nuevo, carrera: 'x'.repeat(101) }).expect(400);
        await http.patch('/students/1').send({ matricula: 'OTRA' }).expect(400);
        await http.patch('/students/1').send({ promedio: null }).expect(400);
        await http.patch('/students/1').send({ email: 'maria.rojas@example.com' }).expect(400);
        await http.patch('/students/1').send({ email: 'carlos.vargas@example.com' }).expect(200);
    });
});
