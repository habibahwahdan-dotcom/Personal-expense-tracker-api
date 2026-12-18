const express = require('express')
const User = require('../models/user')
const Expense = require('../models/expense')
const auth = require('../middleware/auth')

const router = express.Router()

// Sign up
router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body)
    const token = await user.generateToken()
    res.status(201).send({ user, token })
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const user = await User.findByCredentials(req.body.email, req.body.password)
    const token = await user.generateToken()
    res.status(200).send({ user, token })
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

// Get profile
router.get('/profile', auth, async (req, res) => {
  res.status(200).send(req.user)
})

// Update profile (allowed fields only)
router.patch('/profile', auth, async (req, res) => {
  const allowedUpdates = ['username', 'age', 'monthlyBudget', 'password']
  const updates = Object.keys(req.body)
  const isValidOperation = updates.every((field) =>
    allowedUpdates.includes(field)
  )

  if (!isValidOperation) {
    return res.status(400).send({ error: 'Invalid updates!' })
  }

  try {
    updates.forEach((field) => {
      req.user[field] = req.body[field]
    })
    await req.user.save()
    res.status(200).send(req.user)
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

// Delete account + its expenses
router.delete('/profile', auth, async (req, res) => {
  try {
    await Expense.deleteMany({ owner: req.user._id })
    await User.findByIdAndDelete(req.user._id)
    res.status(200).send({ message: 'Account deleted' })
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

// Logout current session
router.delete('/logout', auth, async (req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter((t) => t !== req.token)
    await req.user.save()
    res.status(200).send({ message: 'Logged out' })
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

// Logout all sessions
router.delete('/logoutAll', auth, async (req, res) => {
  try {
    req.user.tokens = []
    await req.user.save()
    res.status(200).send({ message: 'Logged out from all devices' })
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

module.exports = router