import database from "../services/database.js"
import multer from "multer"
import jwt from "jsonwebtoken"

export const upload = multer({ dest: "uploads/" })

export async function chkCart(req, res) {
  console.log("CHK BODY:", req.body)

  try {
    const cusId = req.body.cusId

    if (!cusId) {
      return res.json({
        cartExist: false,
        cartId: null
      })
    }

    const result = await database.query({
      text: `
        SELECT *
        FROM "carts"
        WHERE "cusId" = $1
          AND COALESCE("cartCf", false) = false
        ORDER BY "cartId" DESC
        LIMIT 1
      `,
      values: [cusId],
    })

    return res.json({
      cartExist: result.rows.length > 0,
      cartId: result.rows[0]?.cartId || null
    })
  } catch (err) {
    console.error("CHKCART ERROR:", err)
    return res.status(500).json({ error: err.message })
  }
}

export async function postCart(req, res) {
  console.log("ADDCART BODY:", req.body)

  try {
    if (!req.body.cusId) {
      return res.json({
        cartOK: false,
        messageAddCart: "Customer Id is required"
      })
    }

    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, "0")
    const day = String(now.getDate()).padStart(2, "0")
    const currentDate = `${year}${month}${day}`

    let i = 0
    let theId = ""
    let existsResult = []

    do {
      i++
      theId = `${currentDate}${String(i).padStart(4, "0")}`
      existsResult = await database.query({
        text: `SELECT EXISTS (SELECT * FROM "carts" WHERE "cartId" = $1)`,
        values: [theId],
      })
    } while (existsResult.rows[0].exists)

    await database.query({
      text: `
        INSERT INTO "carts" ("cartId", "cusId", "cartDate", "cartCf")
        VALUES ($1, $2, $3, $4)
      `,
      values: [theId, req.body.cusId, now, false],
    })

    return res.json({
      cartOK: true,
      messageAddCart: theId
    })
  } catch (err) {
    console.error("ADDCART ERROR:", err)
    return res.status(500).json({
      cartOK: false,
      messageAddCart: err.message
    })
  }
}

export async function postCartDtl(req, res) {
  console.log("ADDCARTDTL BODY:", req.body)

  try {
    const { cartId, pdId, pdPrice } = req.body

    if (!cartId || !pdId || pdPrice == null) {
      return res.json({
        cartDtlOK: false,
        messageAddCartDtl: "CartId, ProductID and Price are required",
      })
    }

    const pdResult = await database.query({
      text: `
        SELECT *
        FROM "cartDtl"
        WHERE "cartId" = $1 AND "pdId" = $2
      `,
      values: [cartId, pdId],
    })

    if (pdResult.rowCount === 0) {
      await database.query({
        text: `
          INSERT INTO "cartDtl" ("cartId", "pdId", "qty", "price")
          VALUES ($1, $2, $3, $4)
        `,
        values: [cartId, pdId, 1, pdPrice],
      })
    } else {
      await database.query({
        text: `
          UPDATE "cartDtl"
          SET "qty" = $1
          WHERE "cartId" = $2 AND "pdId" = $3
        `,
        values: [Number(pdResult.rows[0].qty) + 1, cartId, pdId],
      })
    }

    return res.json({
      cartDtlOK: true,
      messageAddCartDtl: cartId
    })
  } catch (err) {
    console.error("ADDCARTDTL ERROR:", err)
    return res.status(500).json({
      cartDtlOK: false,
      messageAddCartDtl: err.message
    })
  }
}

export async function sumCart(req, res) {
  try {
    const result = await database.query({
      text: `
        SELECT SUM("qty") AS qty, SUM("qty" * "price") AS money
        FROM "cartDtl"
        WHERE "cartId" = $1
      `,
      values: [req.params.id]
    })

    return res.json({
      id: req.params.id,
      qty: Number(result.rows[0].qty || 0),
      money: Number(result.rows[0].money || 0)
    })
  } catch (err) {
    console.error("SUMCART ERROR:", err)
    return res.status(500).json({ error: err.message })
  }
}

export async function getCart(req, res) {
  try {
    const result = await database.query({
      text: `
        SELECT
          ct.*,
          COALESCE(SUM(ctd."qty"), 0) AS sqty,
          COALESCE(SUM(ctd."price" * ctd."qty"), 0) AS sprice
        FROM "carts" ct
        LEFT JOIN "cartDtl" ctd ON ct."cartId" = ctd."cartId"
        WHERE ct."cartId" = $1
        GROUP BY ct."cartId"
      `,
      values: [req.params.id]
    })

    return res.json(result.rows)
  } catch (err) {
    console.error("GETCART ERROR:", err)
    return res.status(500).json({ error: err.message })
  }
}

export async function getCartDtl(req, res) {
  try {
    const result = await database.query({
      text: `
  SELECT
    ROW_NUMBER() OVER (ORDER BY ctd."pdId") AS row_number,
    ctd."pdId",
    pd."pdName",
    ctd."qty",
    ctd."price"
  FROM "cartDtl" ctd
  LEFT JOIN "products" pd ON ctd."pdId" = pd."pdId"::text
  WHERE ctd."cartId" = $1
  ORDER BY ctd."pdId"
`,
      values: [req.params.id]
    })

    return res.json(result.rows)
  } catch (err) {
    console.error("GETCARTDTL ERROR:", err)
    return res.status(500).json({ error: err.message })
  }
}

export async function getCartByCus(req, res) {
  console.log("GETCARTBYCUS BODY:", req.body)

  try {
    const result = await database.query({
      text: `
        SELECT
          ROW_NUMBER() OVER (ORDER BY ct."cartId" DESC) AS row_number,
          ct.*,
          COALESCE(SUM(ctd."qty"), 0) AS sqty,
          COALESCE(SUM(ctd."price" * ctd."qty"), 0) AS sprice
        FROM "carts" ct
        LEFT JOIN "cartDtl" ctd ON ct."cartId" = ctd."cartId"
        WHERE ct."cusId" = $1
        GROUP BY ct."cartId"
        ORDER BY ct."cartId" DESC
      `,
      values: [req.body.id]
    })

    return res.json(result.rows)
  } catch (err) {
    console.error("GETCARTBYCUS ERROR:", err)
    return res.status(500).json({ error: err.message })
  }
}

export async function updateCartQty(req, res) {
  try {
    const { cartId, pdId, type } = req.body

    if (!cartId || !pdId) {
      return res.json({ ok: false, message: "cartId and pdId are required" })
    }

    const result = await database.query({
      text: `
        SELECT *
        FROM "cartDtl"
        WHERE "cartId" = $1 AND "pdId" = $2
      `,
      values: [cartId, pdId],
    })

    if (result.rowCount === 0) {
      return res.json({ ok: false, message: "item not found" })
    }

    let qty = Number(result.rows[0].qty)

    if (type === "add") qty++
    if (type === "remove") qty--

    if (qty <= 0) {
      await database.query({
        text: `
          DELETE FROM "cartDtl"
          WHERE "cartId" = $1 AND "pdId" = $2
        `,
        values: [cartId, pdId],
      })
    } else {
      await database.query({
        text: `
          UPDATE "cartDtl"
          SET "qty" = $1
          WHERE "cartId" = $2 AND "pdId" = $3
        `,
        values: [qty, cartId, pdId],
      })
    }

    return res.json({ ok: true })
  } catch (err) {
    console.error("UPDATEQTY ERROR:", err)
    return res.status(500).json({ ok: false, message: err.message })
  }
}

export async function deleteCart(req, res) {
  try {
    const { cartId } = req.params

    await database.query({
      text: `DELETE FROM "cartDtl" WHERE "cartId" = $1`,
      values: [cartId]
    })

    await database.query({
      text: `DELETE FROM "carts" WHERE "cartId" = $1`,
      values: [cartId]
    })

    return res.json({ ok: true, message: "deleted" })
  } catch (err) {
    console.error("DELETECART ERROR:", err)
    return res.status(500).json({ ok: false, message: err.message })
  }
}

export async function deleteCartDtl(req, res) {
  try {
    const { cartId, pdId } = req.params

    await database.query({
      text: `DELETE FROM "cartDtl" WHERE "cartId" = $1 AND "pdId" = $2`,
      values: [cartId, pdId]
    })

    return res.json({ ok: true })
  } catch (err) {
    console.error("DELETECARTDTL ERROR:", err)
    return res.status(500).json({ ok: false, message: err.message })
  }
}

export async function confirmCart(req, res) {
  try {
    const { cartId } = req.body

    if (!cartId) {
      return res.json({ ok: false, message: "cartId is required" })
    }

    await database.query({
      text: `UPDATE "carts" SET "cartCf" = true WHERE "cartId" = $1`,
      values: [cartId]
    })

    return res.json({ ok: true, message: "confirmed" })
  } catch (err) {
    console.error("CONFIRMCART ERROR:", err)
    return res.status(500).json({ ok: false, message: err.message })
  }
}
export async function getAllOrderHistory(req, res) {
  try {
    const token = req.cookies.token

    if (!token) {
      return res.status(401).json({ message: "No token", login: false })
    }

    const user = jwt.verify(token, process.env.SECRET_KEY)

    if (user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" })
    }

    const result = await database.query({
      text: `
        SELECT
          ROW_NUMBER() OVER (ORDER BY ct."cartId" DESC) AS row_number,
          ct."cartId",
          ct."cartDate",
          ct."cartCf",
          ct."cusId",
          m."memName",
          m."role",
          COALESCE(SUM(ctd."qty"), 0) AS sqty,
          COALESCE(SUM(ctd."price" * ctd."qty"), 0) AS sprice
        FROM "carts" ct
        LEFT JOIN "cartDtl" ctd ON ct."cartId" = ctd."cartId"
        LEFT JOIN "members" m ON ct."cusId" = m."memEmail"
        GROUP BY
          ct."cartId",
          ct."cartDate",
          ct."cartCf",
          ct."cusId",
          m."memName",
          m."role"
        ORDER BY ct."cartId" DESC
      `
    })

    return res.json(result.rows)
  } catch (err) {
    console.error("GET ALL ORDER HISTORY ERROR:", err)
    return res.status(500).json({ error: err.message })
  }
}
