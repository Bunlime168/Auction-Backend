const validate = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
        abortEarly: true,
        allowUnknown: true
    })

    if (error) {
        return res.status(400).json({
            message: 'Validate Error',
            details: error.details.map((d) => d.message)
        })
    }

    req.validatedData = value   
    next(); 

}

module.exports = validate;