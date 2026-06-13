import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import progressRoutes from './routes/progress.js'
import { getDb } from './db.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

getDb()

app.use('/api/auth', authRoutes)
app.use('/api/progress', progressRoutes)

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
