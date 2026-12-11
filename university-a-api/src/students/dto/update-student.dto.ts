import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateStudentDto } from './create-student.dto';

export class UpdateStudentDto extends PartialType(
    OmitType(CreateStudentDto, [
        'matricula',
        'documento'
    ] as const),
    // Un null explícito se rechaza: las columnas no lo admiten.
    { skipNullProperties: false }
) {}