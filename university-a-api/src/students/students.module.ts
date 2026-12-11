import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { StudentEntity } from './entities/students.entity';
import { TypeOrmStudentRepository } from './repository/typeorm-students.repository';
import { STUDENTS_REPOSITORY } from './repository/student.repository.interface';

@Module({
    imports: [
        TypeOrmModule.forFeature([StudentEntity])
    ],
    controllers: [StudentsController],
    providers: [StudentsService,

        {
            provide: STUDENTS_REPOSITORY,
            useClass: TypeOrmStudentRepository
        },

    ],
    exports: [StudentsService]
})
export class StudentsModule {}