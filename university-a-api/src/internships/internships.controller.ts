import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateInternshipDto } from './dto/create-internship.dto/create-internship.dto';
import { UpdateInternshipStatusDto } from './dto/update-internship-status.dto/update-internship-status.dto';
import { InternshipsService } from './internships.service';

@Controller('internships')
export class InternshipsController {
  constructor(private readonly internshipsService: InternshipsService) {}

  @Post()
  create(@Body() data: CreateInternshipDto) {
    return this.internshipsService.create(data);
  }

  @Get()
  findAll() {
    return this.internshipsService.findAll();
  }

  @Get('student/:matricula')
  findByMatricula(@Param('matricula') matricula: string) {
    return this.internshipsService.findByMatricula(matricula);
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.internshipsService.findById(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() { estado }: UpdateInternshipStatusDto,
  ) {
    return this.internshipsService.updateStatus(id, estado);
  }
}
