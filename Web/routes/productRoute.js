import express from "express"
//import { getAllProduct,postProduct,getProductById,putProduct,deleteProduct } from "../controllers/productController.js"
import * as productC from "../controllers/productController.js"
import multer from "multer"
import database from "../services/database.js"

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploadsproducts/")
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + ".jpg")
  }
})

const upload = multer({ storage })



const router = express.Router()

router.get('/products/search/:id',productC.getSearchProduct)
router.get('/products/three',productC.getThreeProduct)
router.get('/products',productC.getAllProduct)
router.get('/products/brand/:id',productC.getProductByBrandId)
router.get('/products/:id',productC.getProductById)
router.post('/products', upload.single('image'), productC.postProduct)
router.put('/products/:id', upload.single('image'), productC.putProduct)
router.delete('/products/:id',productC.deleteProduct)

router.get('/brands', async (req,res)=>{
  const result = await database.query(`SELECT * FROM brands`)
  res.json(result.rows)
})

router.get('/types', async (req,res)=>{
  const result = await database.query(`SELECT * FROM "pdTypes"`)
  res.json(result.rows)
})


export default router
