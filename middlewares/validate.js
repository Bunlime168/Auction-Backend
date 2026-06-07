const { error } = require('../utils/response')

const validate = (schema) => (req, res, next) => {
    const { error: validationError, value } = schema.validate(req.body, {
        abortEarly: true,
        allowUnknown: true
    })

    if (validationError) {
        return error(res, validationError.details.map((d) => d.message).join(', '))
    }

    req.validatedData = value
    next();

}

module.exports = validate;
