import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReportDto } from './dtos/create-report.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Report } from './report.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity.js';
import { GetEstimateDto } from './dtos/get-estimate.dto.js';

@Injectable()
export class ReportsService {
  constructor(@InjectRepository(Report) private repo: Repository<Report>) {}

  create(body: CreateReportDto, user: User) {
    const repo = this.repo.create(body);
    repo.user = user;

    return this.repo.save(repo);
  }

  async updateApproval(id: string, approved: boolean) {
    const report = await this.repo.findOne({ where: { id: Number(id) } });
    if (!report) {
      return new NotFoundException('report you need not found');
    }
    report.approved = approved;

    return this.repo.save(report);
  }

  getEstimate({make, model, lng , lat, year, mileage}: GetEstimateDto){
    return this.repo.createQueryBuilder()
    .select('AVG(price)', 'price')
    .where('make = :make', {make})
    .andWhere('model = :model' , {model})
    .andWhere('lng - :lng BETWEEN -5 and 5', {lng})
    .andWhere('lat - :lat BETWEEN -5 and 5', {lat})
    .andWhere('year - :year BETWEEN -3 and 3', {year})
    .orderBy('ABS(mileage - :mileage)', 'DESC')
    .setParameters({mileage})
    .limit(3)
    .getRawOne()
  }
}
