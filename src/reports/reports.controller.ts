import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { CreateReportDto } from "./dtos/create-report.dto.js";
import { ReportsService } from "./reports.service.js";
import { AuthGuard } from "../guards/auth.guard.js";
import { CurrentUser } from "../users/decorators/current-user.decorator.js";
import { User } from "../users/user.entity.js";
import { Serialize } from "../interceptors/serializer.interceptor.js";
import { ReportDto } from "./dtos/report.dto.js";
import { ApproveReportDto } from "./dtos/approve-report.dto.js";
import { GetEstimateDto } from "./dtos/get-estimate.dto.js";

@Controller('reports')
export class ReportsController {

    constructor(private reportsService: ReportsService){

    }

    @Get('/')
    getEstimate(@Query() query: GetEstimateDto){

        return this.reportsService.getEstimate(query)

    }

    @Post('create')
    @UseGuards(AuthGuard)
    @Serialize(ReportDto)
    createReport(@Body() body: CreateReportDto, @CurrentUser() user: User){
        return this.reportsService.create(body, user);
    }

    @Patch('/:id')
    updateApproval(@Param('id') id: string, @Body() body: ApproveReportDto){
        const approved = body.approved;
        return this.reportsService.updateApproval(id, approved)
    }
}
