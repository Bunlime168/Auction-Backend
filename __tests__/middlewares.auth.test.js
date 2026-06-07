const jwt = require('jsonwebtoken');

jest.mock('../config/jwt', () => ({ secret: 'test-secret', expireIn: '1d' }));
jest.mock('../model/users');

const userModel = require('../model/users');
const { login } = require('../middlewares/auth');

const buildReqResNext = (headers = {}) => {
  const req = { headers };
  const res = { json: jest.fn() };
  const next = jest.fn();
  return { req, res, next };
};

describe('auth middleware – login', () => {
  afterEach(() => jest.restoreAllMocks());

  it('should respond with error when authorization header is missing', async () => {
    const { req, res, next } = buildReqResNext({});
    await login(req, res, next);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ result: false })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should respond with error when token format is invalid (no Bearer prefix)', async () => {
    const { req, res, next } = buildReqResNext({
      authorization: 'Token abc',
    });
    await login(req, res, next);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ result: false })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should respond with error when token has too many parts', async () => {
    const { req, res, next } = buildReqResNext({
      authorization: 'Bearer a b',
    });
    await login(req, res, next);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ result: false })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should respond with error when jwt.verify fails', async () => {
    const { req, res, next } = buildReqResNext({
      authorization: 'Bearer invalidtoken',
    });
    await login(req, res, next);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ result: false })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should respond with error when user is not found by token', async () => {
    const token = jwt.sign({ id: 1, email: 'a@b.com' }, 'test-secret');
    userModel.findByToken.mockResolvedValue([]);

    const { req, res, next } = buildReqResNext({
      authorization: `Bearer ${token}`,
    });
    await login(req, res, next);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ result: false })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should set req.user and call next on valid token', async () => {
    const payload = { id: 42, email: 'a@b.com' };
    const token = jwt.sign(payload, 'test-secret');
    userModel.findByToken.mockResolvedValue([{ id: 42 }]);

    const { req, res, next } = buildReqResNext({
      authorization: `Bearer ${token}`,
    });
    await login(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toBeDefined();
    expect(req.user.id).toBe(42);
    expect(req.user.email).toBe('a@b.com');
  });
});
