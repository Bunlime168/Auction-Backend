const { error } = require('./response')

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
        console.log(err)
        error(res, err.message)
    })
}

module.exports = asyncHandler
