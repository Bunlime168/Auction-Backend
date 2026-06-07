jest.mock('../service/auth');

const authService = require('../service/auth');
const controller = require('../controller/auth');

const buildReqRes = (overrides = {}) => {
  const req = {
    validatedData: {},
    user: { id: 1 },
    query: {},
    ...overrides,
  };
  const res = { json: jest.fn() };
  return { req, res };
};

describe('controller/auth – register', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should return success with data on successful registration', async () => {
    authService.register.mockResolvedValue({ id: 1, name: 'Bob' });
    const { req, res } = buildReqRes({ validatedData: { name: 'Bob' } });

    await controller.register(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: true,
      msg: 'Register User Successfully',
      data: { id: 1, name: 'Bob' },
    });
  });

  it('should return failure when service throws', async () => {
    authService.register.mockRejectedValue(new Error('dup email'));
    const { req, res } = buildReqRes();

    await controller.register(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: false,
      msg: 'dup email',
    });
  });
});

describe('controller/auth – login', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should return success on valid login', async () => {
    authService.login.mockResolvedValue({ id: 1, token: 't' });
    const { req, res } = buildReqRes({
      validatedData: { email: 'a@b.com', password: 'x' },
    });

    await controller.login(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: true,
      msg: 'Login User Successfully',
      data: { id: 1, token: 't' },
    });
  });

  it('should return failure when service throws', async () => {
    authService.login.mockRejectedValue(new Error('bad creds'));
    const { req, res } = buildReqRes();

    await controller.login(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: false,
      msg: 'bad creds',
    });
  });
});

describe('controller/auth – getMe', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should return user data on success', async () => {
    authService.getById.mockResolvedValue([{ id: 1, name: 'A' }]);
    const { req, res } = buildReqRes({ user: { id: 1 } });

    await controller.getMe(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: true,
      msg: 'Get User Successfully',
      data: { id: 1, name: 'A' },
    });
  });

  it('should return failure when service throws', async () => {
    authService.getById.mockRejectedValue(new Error('db error'));
    const { req, res } = buildReqRes();

    await controller.getMe(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: false,
      msg: 'db error',
    });
  });
});

describe('controller/auth – logout', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should return success on logout', async () => {
    authService.logout.mockResolvedValue();
    const { req, res } = buildReqRes({ user: { id: 5 } });

    await controller.logout(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: true,
      msg: 'Logout Successfully',
      data: [],
    });
  });

  it('should return failure when service throws', async () => {
    authService.logout.mockRejectedValue(new Error('fail'));
    const { req, res } = buildReqRes();

    await controller.logout(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: false,
      msg: 'invalid Token or expired',
    });
  });
});

describe('controller/auth – verifyEmail', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should return success with service message', async () => {
    authService.verifyEmail.mockResolvedValue({ message: 'Email Verify Successfully' });
    const { req, res } = buildReqRes({ query: { token: 'tok' } });

    await controller.verifyEmail(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: true,
      msg: 'Email Verify Successfully',
      data: [],
    });
  });

  it('should return failure when service throws', async () => {
    authService.verifyEmail.mockRejectedValue(new Error('expired'));
    const { req, res } = buildReqRes({ query: { token: 'bad' } });

    await controller.verifyEmail(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: false,
      msg: 'expired',
    });
  });
});

describe('controller/auth – resendVerificationEmail', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should return success with service message', async () => {
    authService.resendVerificationEmail.mockResolvedValue({
      message: 'Verification email resent successfully',
    });
    const { req, res } = buildReqRes({
      validatedData: { email: 'a@b.com' },
    });

    await controller.resendVerificationEmail(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: true,
      msg: 'Verification email resent successfully',
      data: [],
    });
  });

  it('should return failure when service throws', async () => {
    authService.resendVerificationEmail.mockRejectedValue(
      new Error('not found')
    );
    const { req, res } = buildReqRes();

    await controller.resendVerificationEmail(req, res);

    expect(res.json).toHaveBeenCalledWith({
      result: false,
      msg: 'not found',
    });
  });
});
