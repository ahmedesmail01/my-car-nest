import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { User } from './user.entity.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

// These unit tests call controller methods directly. HTTP validation, guards,
// decorators and serialization belong in separate HTTP integration tests.
describe('UsersController', () => {
  let controller: UsersController;
  let moduleRef: TestingModule;
  let user: User;

  const usersService = {
    find: vi.fn<UsersService['find']>(),
    findOne: vi.fn<UsersService['findOne']>(),
    update: vi.fn<UsersService['update']>(),
    remove: vi.fn<UsersService['remove']>(),
  };
  const authService = {
    signup: vi.fn<AuthService['signup']>(),
    signin: vi.fn<AuthService['signin']>(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    user = Object.assign(new User(), {
      id: 1,
      email: 'user@example.com',
      password: 'salt.hashed-password',
    });

    moduleRef = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: usersService },
        { provide: AuthService, useValue: authService },
      ],
    }).compile();

    controller = moduleRef.get(UsersController);
  });

  afterEach(async () => {
    await moduleRef?.close();
  });

  describe('createUser', () => {
    it('returns the registered user and stores their id in the session', async () => {
      const body = { email: user.email, password: 'Password123!' };
      const session: { userId?: number | null } = {};
      authService.signup.mockResolvedValue(user);

      expect(await controller.createUser(body, session)).toBe(user);
      expect(authService.signup).toHaveBeenCalledExactlyOnceWith(
        body.email,
        body.password,
      );
      expect(session.userId).toBe(user.id);
    });

    it('propagates signup errors without changing the session', async () => {
      const error = new BadRequestException('email in use');
      const session = { userId: null };
      authService.signup.mockRejectedValue(error);

      await expect(
        controller.createUser(
          { email: user.email, password: 'Password123!' },
          session,
        ),
      ).rejects.toBe(error);
      expect(session.userId).toBeNull();
    });
  });

  describe('signinUser', () => {
    it('returns the authenticated user and stores their id in the session', async () => {
      const body = { email: user.email, password: 'Password123!' };
      const session: { userId?: number | null } = {};
      authService.signin.mockResolvedValue(user);

      expect(await controller.signinUser(body, session)).toBe(user);
      expect(authService.signin).toHaveBeenCalledExactlyOnceWith(
        body.email,
        body.password,
      );
      expect(session.userId).toBe(user.id);
    });

    it('propagates invalid credentials without changing the session', async () => {
      const error = new BadRequestException('invalid credentials');
      const session = { userId: null };
      authService.signin.mockRejectedValue(error);

      await expect(
        controller.signinUser(
          { email: user.email, password: 'wrong-password' },
          session,
        ),
      ).rejects.toBe(error);
      expect(session.userId).toBeNull();
    });
  });

  describe('whoAmI', () => {
    it('returns the current user supplied by the decorator', () => {
      expect(controller.whoAmI(user)).toBe(user);
    });
  });

  describe('signOut', () => {
    it('clears the user id while preserving other session data', () => {
      const session = { userId: user.id, theme: 'dark' };

      controller.signOut(session);

      expect(session).toEqual({ userId: null, theme: 'dark' });
    });
  });

  describe('findAllUsers', () => {
    it.each([undefined, 'user@example.com'])(
      'returns users using the email filter %s',
      async (email) => {
        const users = [user];
        usersService.find.mockResolvedValue(users);

        expect(await controller.findAllUsers(email)).toBe(users);
        expect(usersService.find).toHaveBeenCalledExactlyOnceWith(email);
      },
    );
  });

  describe('findOneUser', () => {
    it('returns the user with the requested id', async () => {
      usersService.findOne.mockResolvedValue(user);

      expect(await controller.findOneUser(user.id)).toBe(user);
      expect(usersService.findOne).toHaveBeenCalledExactlyOnceWith(user.id);
    });

    it('throws a not-found error when the user does not exist', async () => {
      usersService.findOne.mockResolvedValue(null);

      await expect(controller.findOneUser(99)).rejects.toThrow(
        new NotFoundException('User not found with id 99'),
      );
    });
  });

  describe('updateUser', () => {
    it('passes the id and requested changes to the service', async () => {
      const body = { email: 'updated@example.com' };
      const updatedUser = Object.assign(new User(), user, body);
      usersService.update.mockResolvedValue(updatedUser);

      expect(await controller.updateUser(user.id, body)).toBe(updatedUser);
      expect(usersService.update).toHaveBeenCalledExactlyOnceWith(
        user.id,
        body,
      );
    });

    it('propagates the service error when the user does not exist', async () => {
      const error = new NotFoundException('User not found');
      usersService.update.mockRejectedValue(error);

      await expect(
        controller.updateUser(99, {
          email: 'updated@example.com',
        }),
      ).rejects.toBe(error);
    });
  });

  describe('deleteUser', () => {
    it('removes the requested user and returns the service result', async () => {
      usersService.remove.mockResolvedValue(user);

      expect(await controller.deleteUser(user.id)).toBe(user);
      expect(usersService.remove).toHaveBeenCalledExactlyOnceWith(user.id);
    });

    it('propagates the service error when the user does not exist', async () => {
      const error = new NotFoundException('User not found');
      usersService.remove.mockRejectedValue(error);

      await expect(controller.deleteUser(99)).rejects.toBe(error);
    });
  });
});
