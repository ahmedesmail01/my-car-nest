import { Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Query } from "@nestjs/common";
import { CreateUserDto } from "./dtos/create-user.dto.js";
import { UsersService } from "./users.service.js";
import { UpdateUserDto } from "./dtos/update-user.dto.js";

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) {}
    @Post('signup')
    createUser(@Body() body: CreateUserDto) {
        return this.usersService.create(body.email, body.password)
    }

    @Get()
    findAllUsers(@Query('email') email?: string) {
        return this.usersService.find(email);
    }

    @Get('/:id')
    async findOneUser(@Param('id') id: number) {
        
        const user = await this.usersService.findOne(id);
        if (!user) {
            throw new NotFoundException('User not found with id ' + id );
        }
        return user;
    }

@Delete('/:id')
deleteUser(@Param('id') id: number) {
        return this.usersService.remove(id);
    }


    @Patch('/:id')
    updateUser(@Param('id') id: number, @Body() body: Partial<UpdateUserDto>) {
        return this.usersService.update(id, body);
    }

}