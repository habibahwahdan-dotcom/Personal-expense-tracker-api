const express = require('express')
const Expense = require('../models/expense')
const auth = require('../middleware/auth')

const router = express.Router()

// Create expense
router.post('/expenses', auth, async (req, res) => {
  try {
    const expense = new Expense({
      ...req.body,
      owner: req.user._id,
    })
    await expense.save()
    res.status(201).send(expense)
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

// Get all expenses for current user
router.get('/expenses', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ owner: req.user._id })
    res.status(200).send(expenses)
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

// Get single expense (owner only)
router.get('/expenses/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      owner: req.user._id,
    })
    if (!expense) {
      return res.status(404).send({ error: 'Expense not found' })
    }
    res.status(200).send(expense)
  } catch (e) {
    res.status(400).send({ error: 'Invalid ID or request' })
  }
})

// Update expense (owner only)
router.patch('/expenses/:id', auth, async (req, res) => {
  const allowedUpdates = ['title', 'amount', 'category', 'notes', 'isPaid']
  const updates = Object.keys(req.body)
  const isValidOperation = updates.every((field) =>
    allowedUpdates.includes(field)
  )

  if (!isValidOperation) {
    return res.status(400).send({ error: 'Invalid updates!' })
  }

  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
    if (!expense) {
      return res.status(404).send({ error: 'Expense not found' })
    }
    res.status(200).send(expense)
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

// Delete expense (owner only)
router.delete('/expenses/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    })
    if (!expense) {
      return res.status(404).send({ error: 'Expense not found' })
    }
    res.status(200).send(expense)
  } catch (e) {
    res.status(400).send({ error: 'Invalid ID or request' })
  }
})

module.exports = router