import express from "express"
import * as memberC from "../controllers/memberController.js"
import { upload } from "../controllers/memberController.js"

const router = express.Router()

router.get('/members/detail', memberC.getMember)
router.get('/members/logout', memberC.logoutMember)
router.post('/members', memberC.postMember)
router.post('/members/login', memberC.loginMember)

router.post("/members/upload-avatar", upload.single("avatar"), memberC.uploadAvatar)
router.post('/members/update-profile', upload.single("avatar"), memberC.updateProfile)

/* เพิ่ม */
router.get('/members/all', memberC.getAllMembers)
router.post('/members/update-role', memberC.updateMemberRole)

export default router