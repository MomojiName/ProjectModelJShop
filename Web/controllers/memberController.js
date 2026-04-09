import database from "../services/database.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import multer from "multer"
import path from "path"
import fs from "fs"
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/") // โฟลเดอร์เก็บไฟล์
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, Date.now() + ext)
  }
})


export async function uploadAvatar(req, res) {
  try {
    const token = req.cookies.token
    const member = jwt.verify(token, process.env.SECRET_KEY)

    if (!req.file) {
      return res.json({ message: "No file uploaded" })
    }

    // 🔥 1. หา avatar เก่า
    const old = await database.query({
      text: `SELECT avatar FROM members WHERE "memEmail"=$1`,
      values: [member.memEmail]
    })

    const oldAvatar = old.rows[0]?.avatar

    // 🔥 2. ลบไฟล์เก่า
    if (oldAvatar) {
      const oldPath = "uploads/" + oldAvatar.split("/").pop()

      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath)
        console.log("ลบรูปเก่า:", oldPath)
      }
    }

    // 🔥 3. เซฟใหม่
    const filePath = `/uploads/${req.file.filename}`

    await database.query({
      text: `UPDATE members SET "avatar"=$1 WHERE "memEmail"=$2`,
      values: [filePath, member.memEmail]
    })

    res.json({ avatar: filePath })

  } catch (err) {
    console.log(err.message)
    res.json({ message: err.message })
  }
}

export const upload = multer({ storage })
export async function logoutMember(req,res) {
    console.log(`GET /logoutMembers is Request`)
    try {
        res.clearCookie('token')
        res.json({message: `Logout Success`,login:false})
    }
    catch (err) {
        return res.json({
            message: err.message
        })
    }
}

export async function postMember(req,res) {
    console.log(`POST /members is Request`)
    const bodyData=req.body
    console.log(bodyData)
    
    try{
        if(!bodyData.memEmail || !bodyData.memName)
        {
                return res.json({message:`ERROR memEmail and memName is req `,regist:false})
        }

        const chkRow = await database.query({
            text:`SELECT * FROM members WHERE "memEmail"=$1`,
            values:[req.body.memEmail]
        })

        if (chkRow.rowCount!=0){
            return res.json({message:`ERROR memEmail ${bodyData.memEmail} is exists`,regist:false})

        }
        const pwd = req.body.password
        const saltround = 11
        const pwdHash = await bcrypt.hash(pwd,saltround )

        const result = await database.query({
            text:`
            INSERT INTO "members" (
                "memEmail",
                "memName",
                "memHash"
                )
                VALUES ($1,$2,$3)
                `,
                values:[
                    req.body.memEmail,
                    req.body.memName,
                    //req.body.memHash,
                    pwdHash
                ]
            })
            bodyData.datetime = new Date()
            bodyData.message = "Register Success"
            bodyData.regist = true
            res.json(bodyData)

    }
    catch(err){
        return res.json({
            message:err.message,regist:false
        })
    }   
}

export async function loginMember(req,res) {
    console.log(`POST /loginMembers is Request`)
    const bodyData=req.body
    console.log(bodyData)
    
    try{
        if(!bodyData.loginName || !bodyData.password)
        {
                return res.status(422).json({message:`ERROR login and password is req `})
        }

        const result = await database.query({
            text:`SELECT * FROM members WHERE "memEmail"=$1`,
            values:[req.body.loginName]
        })

        if (result.rowCount==0){
            return res.json({meesage:`login fail`,login:false })

        }
        const loginOK=await bcrypt.compare(req.body.password,result.rows[0].memHash)
        if(loginOK){
            const theuser={
                memEmail:result.rows[0].memEmail,
                memName:result.rows[0].memName,
                dutyId:result.rows[0].dutyId,
                role: result.rows[0].role   // ✅ เพิ่มตรงนี้
}
            const secret_key=process.env.SECRET_KEY //อ่านค่าจาก ENV
            const token = jwt.sign(theuser,secret_key,{expiresIn:'1h'}) //สร้าง Token
            // สร้าง Cookie
            res.cookie('token', token, {
            maxAge: 3600000,
            httpOnly: true,
            secure: false,     // ✅ แก้ตรงนี้
            sameSite: 'lax'    // ✅ แนะนำ
})
            res.json({message: `Login Success`,login:true})
        }
        else{
            res.clearCookie('token')
            res.json({ message: "Logout Success", login: false })
        }
    }
    catch (err) {
        return res.json({
            message: err.meesage
        })
    }
}

export const updateProfile = async (req, res) => {
  try {
    const token = req.cookies.token
    const member = jwt.verify(token, process.env.SECRET_KEY)

    const { name, password } = req.body

    let avatarPath = null
    if (req.file) {
      avatarPath = "/uploads/" + req.file.filename
    }

    let query = `UPDATE members SET `
    let values = []
    let i = 1

    // ✅ name
    if (name) {
      query += `"memName"=$${i++},`
      values.push(name)
    }

    // ✅ password (ต้อง hash ก่อน!)
    if (password) {
      const hash = await bcrypt.hash(password, 11)
      query += `"memHash"=$${i++},`
      values.push(hash)
    }

    // ✅ avatar
    if (avatarPath) {
      query += `"avatar"=$${i++},`
      values.push(avatarPath)
    }

    if (values.length === 0) {
      return res.json({ message: "no data update" })
    }

    query = query.slice(0, -1)

    // ✅ ใช้ memEmail จาก token
    query += ` WHERE "memEmail"=$${i}`
    values.push(member.memEmail)

    await database.query(query, values)

    res.json({ message: "updated" })

  } catch (err) {
    console.log(err)
    res.status(500).json({ error: err.message })
  }
}

export async function getMember(req,res) {
    console.log(`GET /getMember is req`)
    const token = req.cookies.token

    if(!token)
        return res.json({message:`No member`,login: false})

    try{
        const secret_key = process.env.SECRET_KEY
        const member = jwt.verify(token, secret_key)

        const result = await database.query({
            text: `SELECT "dutyId", "avatar", "role" FROM members WHERE "memEmail"=$1`,
            values: [member.memEmail]
        })

        return res.json({
            memEmail: member.memEmail,
            memName: member.memName,
            dutyId: result.rows[0]?.dutyId || 0,
            avatar: result.rows[0]?.avatar,
            role: result.rows[0]?.role,   // ✅ เพิ่มตรงนี้
            login:true
})
    }
    catch(err){
        console.log(err.message)
        return res.json({message: `The information was falsifield`,login:false})
    }
}
export async function getAllMembers(req, res) {
  try {
    const token = req.cookies.token
    if (!token) {
      return res.status(401).json({ message: "No token", login: false })
    }

    const member = jwt.verify(token, process.env.SECRET_KEY)

    if (member.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" })
    }

    const result = await database.query({
      text: `
        SELECT 
          "memEmail",
          "memName",
          "dutyId",
          "avatar",
          "role"
        FROM members
        ORDER BY "memName" ASC
      `
    })

    return res.json(result.rows)
  } catch (err) {
    console.log("getAllMembers error:", err.message)
    return res.status(500).json({ message: err.message })
  }
}

export async function updateMemberRole(req, res) {
  try {
    const token = req.cookies.token
    if (!token) {
      return res.status(401).json({ message: "No token", login: false })
    }

    const admin = jwt.verify(token, process.env.SECRET_KEY)

    if (admin.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" })
    }

    const { memEmail, role } = req.body

    if (!memEmail || !role) {
      return res.status(400).json({ message: "memEmail and role required" })
    }

    if (!["admin", "member"].includes(role)) {
      return res.status(400).json({ message: "role must be admin or member" })
    }

    const result = await database.query({
      text: `
        UPDATE members
        SET "role"=$1
        WHERE "memEmail"=$2
        RETURNING "memEmail", "memName", "role"
      `,
      values: [role, memEmail]
    })

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Member not found" })
    }

    return res.json({
      message: "Update role success",
      data: result.rows[0]
    })
  } catch (err) {
    console.log("updateMemberRole error:", err.message)
    return res.status(500).json({ message: err.message })
  }
}