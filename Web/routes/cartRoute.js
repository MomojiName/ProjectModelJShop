import express from "express"
import * as cartC from "../controllers/cartController.js"

const router = express.Router()

router.post("/chkcart", cartC.chkCart)
router.post("/addcart", cartC.postCart)
router.post("/addcartdtl", cartC.postCartDtl)

router.get("/sumcart/:id", cartC.sumCart)
router.get("/getcart/:id", cartC.getCart)
router.get("/getcartdtl/:id", cartC.getCartDtl)
router.post("/getcartbycus", cartC.getCartByCus)

router.post("/updateqty", cartC.updateCartQty)
router.post("/confirm", cartC.confirmCart)

router.delete("/:cartId", cartC.deleteCart)
router.delete("/:cartId/:pdId", cartC.deleteCartDtl)
router.get("/all-history", cartC.getAllOrderHistory)
export default router