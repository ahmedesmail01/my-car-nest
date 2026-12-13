import { Test } from "@nestjs/testing"
import { AuthService } from "./auth.service.js"
import { User } from "./user.entity.js"
import { UsersService } from "./users.service.js"

describe('AuthService', ()=>{
    let service : AuthService
    let fakeUsersService :Partial<UsersService>
    beforeEach(async ()=>{
        // create a fake copy of user service 
        fakeUsersService  = {
            find: ()=>Promise.resolve([]),
            create: (email: string, password: string)=>Promise.resolve({id:1, email, password}as User)
        };

        const module = await Test.createTestingModule({
            providers : [
                AuthService,
                {
                    provide: UsersService,
                    useValue: fakeUsersService
                }
            ]
        }).compile();

        service = module.get(AuthService);
    })

    it('can create an instance of user services', async ()=>{
        expect(service).toBeDefined();
    })

    it('test the user password is salted and hashed', async ()=>{
        const user = await service.signup('sama@gmail.com', 'snsn');
        expect(user.password).not.equal('snsn');
        const [salt, hash] = user.password.split('.');
        expect(salt).toBeDefined()
        expect(hash).toBeDefined()
    })

    it('throws if the signin with not existed email', async(done)=>{
        try {
        await service.signin('amal@gmail.com', 'amola')
            
        } catch (error) {
            console.log(error);
            
            // done()
        }
    })

    it('should fire if the password mismatch', async ()=>{
        const user = await service.signup('amal@gmail.com', 'amola')
        fakeUsersService.find = ()=> Promise.resolve([user as User])

        await expect(service.signin('amal@gmail.com','asd')).rejects.toThrow('invalid credentials')
    })
})