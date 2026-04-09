import express from "express"
import database from "./services/database.js"
import dotenv from "dotenv"
import bodyParser from "body-parser"
import productRoute from "./routes/productRoute.js"
import cors from "cors"
import memberRoute from "./routes/memberRoute.js"
import cartRoute from "./routes/cartRoute.js"
import cookieParser from "cookie-parser"
// import ส่วนที่ติดตั้งเข้ามา
import swaggerUI from "swagger-ui-express"
import yaml from "yaml"
// ใช้ File
import fs from "fs"


dotenv.config()

const app = express()
const port = process.env.PORT

// swagger กำหนด file config ของตัว swagger
const swaggerfile = fs.readFileSync('services/swagger.yaml','utf-8')
const swaggerDoc = yaml.parse(swaggerfile)
// กำหนด path ที่จะให้เรียกหน้า Document ขึ้นมา
app.use('/api-docs',swaggerUI.serve,swaggerUI.setup(swaggerDoc))

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}))

app.use("/img_pd", express.static("img_pd"))
app.use("/uploadsproducts", express.static("uploadsproducts"))
app.use(bodyParser.json())
app.use(cookieParser())
app.use(express.json())

app.use("/carts", cartRoute)
app.use(productRoute)
app.use(memberRoute)

app.use("/uploads", express.static("uploads"))

app.post("/products", async (req, res) => {
})

app.get("/students", async (req, res) => {
  console.log(`GET /students requested`)
  try {
    const strQry = "SELECT * FROM students"
    const result = await database.query(strQry)
    return res.status(200).json(result.rows)
  } catch (err) {
    return res.status(500).json({
      meesage: err.message
    })
  }
})

app.get("/", (req, res) => {
  console.log(`GET / is Request.`)
  res.status(200).json({
    message: "ok"
  })
})

app.listen(port, () => {
  console.log(`Server is Listen on PORT: ${port}`)
})