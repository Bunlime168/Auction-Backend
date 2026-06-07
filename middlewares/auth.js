const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt')
const user = require('../model/users')

const login = async (req, res, next) => {

    try {
        let authheader = req.headers.authorization
        if (!authheader) {
            return res.status(401).json({
                result: false,
                message: "you need login"
            })
        }

        let parts = authheader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(401).json({
                result: false,
                message: "Invalid token"
            })
        }

        let token = parts[1];
        let decode = jwt.verify(token, jwtConfig.secret);

        let userInfo = await user.findByToken(token)

        if (userInfo.length === 0) {
            return res.status(401).json({
                result: false,
                message: "Invalid token or expired"
            })
        }

        req.user = decode
        next();
    } catch (error) {
        return res.status(401).json({
            result: false,
            message: "Invalid token or expired"
        })
    }

}

module.exports = {
    login
}
