const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

jest.mock('../model/users');
jest.mock('../config/jwt', () => ({ secret: 'test-secret', exprieIn: '1d' }));
jest.mock('../service/mailerService', () => ({
  sendVerificationEmail: jest.fn().mockResolvedValue(true),
}));

const userModel = require('../model/users');
const mailerService = require('../service/mailerService');
const authService = require('../service/auth');

describe('service/auth – register', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should throw when name is missing', async () => {
    await expect(
      authService.register({ email: 'a@b.com', password: 'x' })
    ).rejects.toThrow('Name, Email, Password is required');
  });

  it('should throw when email is missing', async () => {
    await expect(
      authService.register({ name: 'Bob', password: 'x' })
    ).rejects.toThrow('Name, Email, Password is required');
  });

  it('should throw when password is missing', async () => {
    await expect(
      authService.register({ name: 'Bob', email: 'a@b.com' })
    ).rejects.toThrow('Name, Email, Password is required');
  });

  it('should throw when email already exists', async () => {
    userModel.getByEmail.mockResolvedValue([{ id: 1 }]);

    await expect(
      authService.register({ name: 'Bob', email: 'a@b.com', password: 'x' })
    ).rejects.toThrow('Email already exist');
  });

  it('should create user, send verification email, and return user row on success', async () => {
    userModel.getByEmail.mockResolvedValue([]);
    userModel.create.mockResolvedValue(99);
    userModel.findById.mockResolvedValue([{ id: 99, name: 'Bob' }]);

    const result = await authService.register({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'Secret1!',
    });

    expect(userModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Bob',
        email: 'bob@example.com',
      })
    );
    expect(mailerService.sendVerificationEmail).toHaveBeenCalledWith(
      'bob@example.com',
      expect.any(String)
    );
    expect(result).toEqual([{ id: 99, name: 'Bob' }]);
  });

  it('should hash the password before storing', async () => {
    userModel.getByEmail.mockResolvedValue([]);
    userModel.create.mockResolvedValue(1);
    userModel.findById.mockResolvedValue([{ id: 1 }]);

    await authService.register({
      name: 'Alice',
      email: 'a@b.com',
      password: 'Secret1!',
    });

    const storedPassword = userModel.create.mock.calls[0][0].password;
    expect(storedPassword).not.toBe('Secret1!');
    const isHashed = await bcrypt.compare('Secret1!', storedPassword);
    expect(isHashed).toBe(true);
  });
});

describe('service/auth – login', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should throw when email is missing', async () => {
    await expect(authService.login({ password: 'x' })).rejects.toThrow(
      'Email, Password is required'
    );
  });

  it('should throw when password is missing', async () => {
    await expect(authService.login({ email: 'a@b.com' })).rejects.toThrow(
      'Email, Password is required'
    );
  });

  it('should throw when user is not found', async () => {
    userModel.getByEmail.mockResolvedValue([]);
    await expect(
      authService.login({ email: 'no@one.com', password: 'x' })
    ).rejects.toThrow('Email or Password id invalid');
  });

  it('should throw when email is not verified', async () => {
    const hashed = await bcrypt.hash('pass', 10);
    userModel.getByEmail.mockResolvedValue([
      { id: 1, email: 'a@b.com', password: hashed, is_verified: 0 },
    ]);

    await expect(
      authService.login({ email: 'a@b.com', password: 'pass' })
    ).rejects.toThrow('Please verify your email before login');
  });

  it('should add token and return user on successful login', async () => {
    const hashed = await bcrypt.hash('pass', 10);
    userModel.getByEmail.mockResolvedValue([
      { id: 5, email: 'a@b.com', password: hashed, is_verified: 1 },
    ]);
    userModel.addToken.mockResolvedValue();
    userModel.findById.mockResolvedValue([{ id: 5, email: 'a@b.com' }]);

    const result = await authService.login({
      email: 'a@b.com',
      password: 'pass',
    });

    expect(userModel.addToken).toHaveBeenCalledWith(expect.any(String), 5);
    expect(result).toEqual([{ id: 5, email: 'a@b.com' }]);
  });
});

describe('service/auth – logout', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should call deleteToken with the user id', async () => {
    userModel.deleteToken.mockResolvedValue();
    await authService.logout(7);
    expect(userModel.deleteToken).toHaveBeenCalledWith(7);
  });
});

describe('service/auth – getById', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should return user found by id', async () => {
    userModel.findById.mockResolvedValue([{ id: 3 }]);
    const result = await authService.getById(3);
    expect(result).toEqual([{ id: 3 }]);
  });
});

describe('service/auth – verifyEmail', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should throw when token is falsy', async () => {
    await expect(authService.verifyEmail(null)).rejects.toThrow(
      'Token is reqired'
    );
    await expect(authService.verifyEmail('')).rejects.toThrow(
      'Token is reqired'
    );
  });

  it('should throw when verification token is not found', async () => {
    userModel.findVerificationToken.mockResolvedValue([]);
    await expect(authService.verifyEmail('badtoken')).rejects.toThrow(
      'Invalid Token'
    );
  });

  it('should throw when email is already verified', async () => {
    userModel.findVerificationToken.mockResolvedValue([
      { id: 1, is_verified: 1, verification_expires: new Date(Date.now() + 60000) },
    ]);
    await expect(authService.verifyEmail('tok')).rejects.toThrow(
      'Email is already Verify'
    );
  });

  it('should throw when token is expired', async () => {
    userModel.findVerificationToken.mockResolvedValue([
      {
        id: 1,
        is_verified: 0,
        verification_expires: new Date(Date.now() - 60000),
      },
    ]);
    await expect(authService.verifyEmail('tok')).rejects.toThrow(
      'Token is expires'
    );
  });

  it('should verify email and return success message', async () => {
    userModel.findVerificationToken.mockResolvedValue([
      {
        id: 10,
        is_verified: 0,
        verification_expires: new Date(Date.now() + 60000),
      },
    ]);
    userModel.verifyEmail.mockResolvedValue();

    const result = await authService.verifyEmail('validtoken');
    expect(userModel.verifyEmail).toHaveBeenCalledWith(10);
    expect(result).toEqual({ message: 'Email Verify Successfully' });
  });
});

describe('service/auth – resendVerificationEmail', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should throw when email is falsy', async () => {
    await expect(authService.resendVerificationEmail('')).rejects.toThrow(
      'Email is reqired'
    );
  });

  it('should throw when user is not found', async () => {
    userModel.getByEmail.mockResolvedValue([]);
    await expect(
      authService.resendVerificationEmail('no@one.com')
    ).rejects.toThrow('Invalid Email');
  });

  it('should throw when email is already verified', async () => {
    userModel.getByEmail.mockResolvedValue([{ id: 1, is_verified: 1 }]);
    await expect(
      authService.resendVerificationEmail('a@b.com')
    ).rejects.toThrow('Email is already Verify');
  });

  it('should update token, send email, and return success message', async () => {
    userModel.getByEmail.mockResolvedValue([{ id: 2, is_verified: 0 }]);
    userModel.resendVerificationEmail.mockResolvedValue();

    const result = await authService.resendVerificationEmail('user@mail.com');

    expect(userModel.resendVerificationEmail).toHaveBeenCalledWith(
      expect.objectContaining({ id: 2 })
    );
    expect(mailerService.sendVerificationEmail).toHaveBeenCalledWith(
      'user@mail.com',
      expect.any(String)
    );
    expect(result).toEqual({
      message: 'Verification email resent successfully',
    });
  });
});
