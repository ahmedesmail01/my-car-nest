import { BadRequestException, Injectable } from "@nestjs/common";
import { UsersService } from "./users.service.js";
import { randomBytes, scrypt as _scrypt } from "crypto";


// promisify scrypt
import { promisify } from "util";
const scrypt = promisify(_scrypt);

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService
    ) {}


    async signup(email: string, password: string) {
        // check if email is in use
        const user = await this.usersService.find(email);

        if (user.length) {
            throw new BadRequestException('email in use');
        }

        // create a salt and hash the password

        const salt = randomBytes(8).toString('hex'); 
        const hash = (await scrypt(password, salt, 32)) as Buffer;
        const result = salt + '.' + hash.toString('hex');

        // create a new user and save it

        const newUser = await this.usersService.create(email, result);


        // return the user
        return newUser;
    }

    async signin(email: string, password: string) {

        // find the user by email
        const [user] = await this.usersService.find(email);


        if (!user) {
            throw new BadRequestException('user not found');
        }

        const [salt, storedHash] = user.password.split('.');

        // check password is correct
        const hash = (await scrypt(password, salt, 32)) as Buffer;
        if (hash.toString('hex') !== storedHash) {
            throw new BadRequestException('invalid credentials');
        }

        // return the user
        return user;
    }
}