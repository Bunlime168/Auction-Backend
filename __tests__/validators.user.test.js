const {
  registerUserSchema,
  loginUserSchema,
  resendVerificationEmailSchema,
} = require('../validators/user');

describe('registerUserSchema', () => {
  it('should accept a valid registration payload', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Str0ng!Pass',
    });
    expect(error).toBeUndefined();
  });

  it('should reject when name is missing', () => {
    const { error } = registerUserSchema.validate({
      email: 'a@b.com',
      password: 'Str0ng!Pass',
    });
    expect(error).toBeDefined();
    expect(error.details[0].path).toContain('name');
  });

  it('should reject when name is shorter than 3 characters', () => {
    const { error } = registerUserSchema.validate({
      name: 'Al',
      email: 'a@b.com',
      password: 'Str0ng!Pass',
    });
    expect(error).toBeDefined();
  });

  it('should reject when email is missing', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      password: 'Str0ng!Pass',
    });
    expect(error).toBeDefined();
    expect(error.details[0].path).toContain('email');
  });

  it('should reject an invalid email format', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'not-an-email',
      password: 'Str0ng!Pass',
    });
    expect(error).toBeDefined();
  });

  it('should reject when password is missing', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'a@b.com',
    });
    expect(error).toBeDefined();
    expect(error.details[0].path).toContain('password');
  });

  it('should reject a password shorter than 8 characters', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'a@b.com',
      password: 'Ab1!',
    });
    expect(error).toBeDefined();
  });

  it('should reject a password without uppercase letter', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'a@b.com',
      password: 'abcdefg1!',
    });
    expect(error).toBeDefined();
  });

  it('should reject a password without lowercase letter', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'a@b.com',
      password: 'ABCDEFG1!',
    });
    expect(error).toBeDefined();
  });

  it('should reject a password without a digit', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'a@b.com',
      password: 'Abcdefgh!',
    });
    expect(error).toBeDefined();
  });

  it('should reject a password without a special character', () => {
    const { error } = registerUserSchema.validate({
      name: 'Alice',
      email: 'a@b.com',
      password: 'Abcdefg1',
    });
    expect(error).toBeDefined();
  });
});

describe('loginUserSchema', () => {
  it('should accept valid login payload', () => {
    const { error } = loginUserSchema.validate({
      email: 'alice@example.com',
      password: 'anything',
    });
    expect(error).toBeUndefined();
  });

  it('should reject when email is missing', () => {
    const { error } = loginUserSchema.validate({ password: 'x' });
    expect(error).toBeDefined();
  });

  it('should reject when password is missing', () => {
    const { error } = loginUserSchema.validate({ email: 'a@b.com' });
    expect(error).toBeDefined();
  });

  it('should reject an invalid email', () => {
    const { error } = loginUserSchema.validate({
      email: 'bad',
      password: 'x',
    });
    expect(error).toBeDefined();
  });
});

describe('resendVerificationEmailSchema', () => {
  it('should accept a valid email', () => {
    const { error } = resendVerificationEmailSchema.validate({
      email: 'a@b.com',
    });
    expect(error).toBeUndefined();
  });

  it('should reject when email is missing', () => {
    const { error } = resendVerificationEmailSchema.validate({});
    expect(error).toBeDefined();
  });

  it('should reject an invalid email', () => {
    const { error } = resendVerificationEmailSchema.validate({
      email: 'nope',
    });
    expect(error).toBeDefined();
  });
});
