import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsModule } from '../students/students.module';
import { InternshipApplication } from './entities/internship-application.entity/internship-application.entity';
import { InternshipsController } from './internships.controller';
import { InternshipsService } from './internships.service';
import { INTERNSHIPS_REPOSITORY } from './repository/internships-repository/internships-repository.interface';
import { TypeOrmInternshipsRepository } from './repository/typeorm-internships.repository/typeorm-internships.repository';

@Module({
  imports: [TypeOrmModule.forFeature([InternshipApplication]), StudentsModule],
  controllers: [InternshipsController],
  providers: [
    InternshipsService,
    { provide: INTERNSHIPS_REPOSITORY, useClass: TypeOrmInternshipsRepository },
  ],
})
export class InternshipsModule {}
