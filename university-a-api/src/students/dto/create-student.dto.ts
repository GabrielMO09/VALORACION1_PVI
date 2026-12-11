import {
    IsString,
    IsNumber,
    IsNotEmpty,
    IsInt,
    IsIn,
    IsEmail,
    Min,
    Max,
    MaxLength
} from 'class-validator';

export class CreateStudentDto {

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombres: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    apellidos: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    matricula: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    carrera: string;

    @IsInt()
    @Min(1)
    @Max(12)
    semestre: number;

    @IsNumber()
    @Min(0)
    @Max(100)
    promedio: number;

    @IsEmail()
    @IsNotEmpty()
    @MaxLength(100)
    email: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    documento: string;

    @IsString()
    @IsNotEmpty()
    @IsIn(['ACTIVO', 'INACTIVO', 'GRADUADO'])
    estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';

}

// registrar un estudiante
// actualizar su semestre, su estado
// consultar estadisticas academicas de los estudiantes
//