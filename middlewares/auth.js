const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt')
const user = require('../model/users')
const { error } = require('../utils/response')

const login = async (req, res, next) => {

    try {
        let authheader = req.headers.authorization
        if (!authheader) {
            return error(res, 'you need login')
        }

        let parts = authheader.split(' ');
        if (parts.length !== 2 || parts[0] != 'Bearer') {
            return error(res, 'Invalid token')
        }

        let token = parts[1];
        let decode = jwt.verify(token, jwtConfig.secret);

        let userInfo = await user.findByToken(token)

        if (userInfo.length == 0) {
            return error(res, 'Invalid Token or expired')
        }

        req.user = decode
        next();
    } catch (err) {
        return error(res, 'Invalid token or expired')
    }

}

module.exports = {
    login
}
