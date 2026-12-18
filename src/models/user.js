const mongoose = require('mongoose')
const validator = require('validator')
const bcryptjs = require('bcryptjs')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'islam500'

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    validate(val) {
      if (!validator.isEmail(val)) {
        throw new Error('Email is INVALID')
      }
    },
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minlength: 8,
    validate(value) {
      const passwordRegex = new RegExp(
        '^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])'
      )
      if (!passwordRegex.test(value)) {
        throw new Error(
          'Password must include uppercase, lowercase, numbers, special characters'
        )
      }
    },
  },
  age: {
    type: Number,
    default: 18,
    validate(val) {
      if (val <= 0) {
        throw new Error('age must be a positive number')
      }
    },
  },
  monthlyBudget: {
    type: Number,
    default: 0,
    validate(val) {
      if (val < 0) {
        throw new Error('monthlyBudget must be >= 0')
      }
    },
  },
  tokens: [
    {
      type: String,
      required: true,
    },
  ],
})

// تشفير الباسورد قبل الحفظ فقط لو اتغير
userSchema.pre('save', async function () {
  const user = this
  if (user.isModified('password')) {
    user.password = await bcryptjs.hash(user.password, 10)
  }
})

// التحقق من الإيميل والباسورد وقت الدخول
userSchema.statics.findByCredentials = async (email, password) => {
  const user = await User.findOne({ email })
  if (!user) {
    throw new Error('Unable to login')
  }

  const isMatch = await bcryptjs.compare(password, user.password)
  if (!isMatch) {
    throw new Error('Unable to login')
  }

  return user
}

// توليد JWT وحفظه في مصفوفة tokens
userSchema.methods.generateToken = async function () {
  const user = this
  const token = jwt.sign({ _id: user._id.toString() }, JWT_SECRET)
  user.tokens = user.tokens.concat(token)
  await user.save()
  return token
}

// إخفاء password و tokens من أي JSON يرجع
userSchema.methods.toJSON = function () {
  const user = this
  const userObject = user.toObject()

  delete userObject.password
  delete userObject.tokens

  return userObject
}

const User = mongoose.model('User', userSchema)

module.exports = User