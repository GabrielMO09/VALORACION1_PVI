import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MODALIDADES } from '../../interfaces/internship/internship.interface';
import type { Modalidad } from '../../interfaces/internship/internship.interface';

// Recorta antes de validar, así "   " cuenta como vacío (RN06).
const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

export class CreateInternshipDto {
  @Trim()
  @IsString({ message: 'matricula debe ser texto' })
  @IsNotEmpty({ message: 'matricula es obligatoria' })
  @MaxLength(40)
  matricula: string;

  @Trim()
  @IsString({ message: 'empresa debe ser texto' })
  @IsNotEmpty({ message: 'empresa es obligatoria y no puede estar vacía' })
  @MaxLength(150)
  empresa: string;

  @Trim()
  @IsString({ message: 'area debe ser texto' })
  @IsNotEmpty({ message: 'area es obligatoria y no puede estar vacía' })
  @MaxLength(100)
  area: string;

  @IsInt({ message: 'horas debe ser un número entero' })
  @Min(120, { message: 'horas debe ser como mínimo 120' })
  @Max(480, { message: 'horas debe ser como máximo 480' })
  horas: number;

  @IsIn(MODALIDADES, {
    message: `modalidad debe ser ${MODALIDADES.join(', ')}`,
  })
  modalidad: Modalidad;
}
