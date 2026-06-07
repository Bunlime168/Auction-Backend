require('dotenv').config();

const express = require('express')
const auth = require('./routes/auth')

const app = express()

app.use(express.json())
app.use('/api/auth', auth);

app.use((req, res) => {
    res.status(404).json({
        result: false,
        msg: 'Route not found'
    })
})

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        result: false,
        msg: 'Internal server error'
    })
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
})