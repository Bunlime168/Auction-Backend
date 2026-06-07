const validate = require('../middlewares/validate');
const Joi = require('joi');

const schema = Joi.object({
  name: Joi.string().required(),
});

const buildReqResNext = (body) => {
  const req = { body };
  const res = { json: jest.fn() };
  const next = jest.fn();
  return { req, res, next };
};

describe('validate middleware', () => {
  it('should call next and attach validatedData when body is valid', () => {
    const { req, res, next } = buildReqResNext({ name: 'Alice' });
    validate(schema)(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.validatedData).toEqual({ name: 'Alice' });
    expect(res.json).not.toHaveBeenCalled();
  });

  it('should return validation error and not call next when body is invalid', () => {
    const { req, res, next } = buildReqResNext({});
    validate(schema)(req, res, next);

    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Validate Error',
        details: expect.any(Array),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('should return details array with Joi message strings', () => {
    const { req, res, next } = buildReqResNext({ name: 123 });
    validate(schema)(req, res, next);

    expect(res.json).toHaveBeenCalled();
    const call = res.json.mock.calls[0][0];
    expect(call.details.length).toBeGreaterThan(0);
    expect(typeof call.details[0]).toBe('string');
  });
});
