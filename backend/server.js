import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import equipmentRoutes from './routes/equipmentRoutes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'Equipment Tracker API is running' })
})

app.use('/api/equipment', equipmentRoutes)

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ message: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})





