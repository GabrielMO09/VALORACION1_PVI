import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateStudentDto } from './create-student.dto';

import {
    IsOptional,
    IsNumber,
    Min,
    Max
} from 'class-validator';

import { Type } from 'class-transformer';

export class QueryStudentDto extends PartialType(
    OmitType(CreateStudentDto, [
        'promedio',
        'semestre'
    ] as const)
) {

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @Max(100)
    promedioMinimo?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    @Max(100)
    promedioMaximo?: number;

}