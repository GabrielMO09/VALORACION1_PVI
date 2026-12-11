import { IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ParamsStudentDto {

    @Type(() => Number)
    @IsInt()
    @Min(1)
    id: number;

}
