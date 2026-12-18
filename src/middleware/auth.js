const jwt = require('jsonwebtoken')
const User = require('../models/user')

const JWT_SECRET = process.env.JWT_SECRET || 'islam500'

const auth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Missing token')
    }

    const token = authHeader.replace('Bearer ', '').trim()
    const decoded = jwt.verify(token, JWT_SECRET)

    const user = await User.findOne({ _id: decoded._id, tokens: token })
    if (!user) {
      throw new Error('User not found')
    }

    req.user = user
    req.token = token
    next()
  } catch (e) {
    res.status(401).send({ error: 'Please authenticate' })
  }
}

module.exports = auth