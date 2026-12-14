import { Injectable } from "@nestjs/common";
import { CreateReportDto } from "./dtos/create-report.dto.js";
import { InjectRepository } from "@nestjs/typeorm";
import { Report } from "./report.entity.js";
import { Repository } from "typeorm";

@Injectable()
export class ReportsService {
    constructor(@InjectRepository(Report) private repo:Repository<Report>){}
    
    create(body:CreateReportDto){

        const repo = this.repo.create(body);

        return this.repo.save(repo);

    }
}