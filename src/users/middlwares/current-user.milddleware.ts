import { Injectable, NestMiddleware } from "@nestjs/common";
import { Response , Request, NextFunction} from "express";
import { UsersService } from "../users.service.js";
import { User } from "../user.entity.js";

declare global {
    namespace Express {
        interface Request {
            currentUser?: User | null
        }
    }
}

@Injectable()
export class CurrentUserMiddleware implements NestMiddleware{
    constructor(private userService: UsersService){}
    async use(req: Request, res: Response, next: NextFunction) {
        const {userId} = req.session || {};
        if(userId){
            const user = await this.userService.findOne(userId);
            req.currentUser = user
        }

        next()
    }
}
