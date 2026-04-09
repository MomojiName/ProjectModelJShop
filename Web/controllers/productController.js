import database from "../services/database.js";

export async function getProductById(req,res) {
    try{
        const result = await database.query({
            text:`SELECT p.*,
                (
                    SELECT row_to_json(brand_obj)
                    FROM (SELECT * FROM brands
                        WHERE "brandId" = p."brandId"
                    )brand_obj
                ) AS brand,
                (
                    SELECT row_to_json(pdt_obj)
                    FROM (SELECT * FROM "pdTypes"
                        WHERE "pdTypeId" = p."pdTypeId"
                    )pdt_obj
                ) AS pdt
                FROM products p
                WHERE p."pdId" = $1`,
            values:[req.params.id]
        })

        if(result.rows.length === 0){
            return res.status(404).json({ message: "Product not found" })
        }

        return res.status(200).json(result.rows[0]) // 🔥 ตัวนี้แหละ

    }catch(err){
        return res.status(500).json({
            message:err.message
        })
    }
}
export async function getSearchProduct(req,res) {
    console.log(`GET /getSearchProduct id=${req.params.id} is Requested`)
    try{
        const result = await database.query({
            text:`SELECT p.*,
                        (
                            SELECT row_to_json(brand_obj)
                            FROM (SELECT * FROM brands
                                WHERE "brandId" = p."brandId"
                                )brand_obj
                        ) AS brand,

                        (
                            SELECT row_to_json(pdt_obj)
                            FROM (SELECT * FROM "pdTypes"
                                WHERE "pdTypeId" = p."pdTypeId"
                                )pdt_obj
                        ) AS pdt

                        FROM products p
                        WHERE
                            p."pdId" = $1
                            OR p."pdName" ILIKE $1
                            OR p."pdRemark" ILIKE $1`,
            values:[`%${req.params.id}%`]
        })


        return res.status(200).json(result.rows)
    }
    catch(err){
        return res.status(500).json({
            message:err.message
        })
    }
}

export async function getAllProduct(req,res) {
    console.log(`GET /products req`)
    try{
        const strQry = `SELECT p.*,
                        (
                            SELECT row_to_json(brand_obj)
                            FROM (SELECT * FROM brands
                                WHERE "brandId" = p."brandId"
                                )brand_obj
                        ) AS brand,

                        (
                            SELECT row_to_json(pdt_obj)
                            FROM (SELECT * FROM "pdTypes"
                                WHERE "pdTypeId" = p."pdTypeId"
                                )pdt_obj
                        ) AS pdt

                        FROM products p`;
        const result= await database.query(strQry)
        return res.status(200).json(result.rows)
    }
    catch(err){
        return res.status(500).json({
            message:err.message
        })
    }
}


export async function postProduct(req,res) {
  try {
    const { pdName, pdPrice, pdRemark, pdTypeId, brandId } = req.body

    const image = req.file ? `/uploadsproducts/${req.file.filename}` : null

    const result = await database.query({
      text: `
        INSERT INTO products (
          "pdName",
          "pdPrice",
          "pdRemark",
          "pdTypeId",
          "brandId",
          "image"
        )
        VALUES ($1,$2,$3,$4,$5,$6)
        RETURNING *
      `,
      values: [pdName, pdPrice, pdRemark, pdTypeId, brandId, image]
    })

    res.json(result.rows[0])

  } catch (err) {
    console.log(err)
    res.status(500).json({ message: err.message })
  }
}

export async function putProduct(req,res) { 
    console.log(`PUT /Products is req`)
    try{
        const bodyData = req.body
        const image = req.file ? `/uploadsproducts/${req.file.filename}` : null

        let result

        if (image) {
            result = await database.query({
                text:`UPDATE "products"
                      SET "pdName" = $1,
                          "pdPrice" = $2,
                          "pdRemark" = $3,
                          "pdTypeId" = $4,
                          "brandId" = $5,
                          "image" = $6
                      WHERE "pdId" = $7`,
                values:[
                    bodyData.pdName,
                    bodyData.pdPrice,
                    bodyData.pdRemark,
                    bodyData.pdTypeId,
                    bodyData.brandId,
                    image,
                    req.params.id
                ]
            })
        } else {
            result = await database.query({
                text:`UPDATE "products"
                      SET "pdName" = $1,
                          "pdPrice" = $2,
                          "pdRemark" = $3,
                          "pdTypeId" = $4,
                          "brandId" = $5
                      WHERE "pdId" = $6`,
                values:[
                    bodyData.pdName,
                    bodyData.pdPrice,
                    bodyData.pdRemark,
                    bodyData.pdTypeId,
                    bodyData.brandId,
                    req.params.id
                ]
            })
        }

        if(result.rowCount == 0){
            return res.status(404).json({ message:`ERROR id ${req.params.id} not found` })
        }

        bodyData.message = "update success"
        return res.status(200).json(bodyData)
    }
    catch(err){
        console.log(err)
        return res.status(500).json({ message: err.message })
    }
}

export async function deleteProduct(req,res) {
    console.log (`delete /Products ${req.params.id}is req`);
    try{
        const bodyData=req.body
        const result = await database.query({
            text:`DELETE FROM "products"
                  WHERE "pdId" = $1
                `,
            values:[
                req.params.id
            ]
        })
        if(result.rowCount==0)
            return res.status(404).json({message:`ERROR id ${req.params.id} not found`})
        return res.status(204).end()
    }
    catch(err){
        return res.status(500).json({meesage:err.meesage})
    }
}

export async function getProductByBrandId(req,res) {
    console.log(`GET /getProductByBrandId ${req.params.id} req`);
    try{
        const result = await database.query({
            text:`SELECT p.*,
                        (
                            SELECT row_to_json(brand_obj)
                            FROM (SELECT * FROM brands
                                WHERE "brandId" = p."brandId"
                                )brand_obj
                        ) AS brand,

                        (
                            SELECT row_to_json(pdt_obj)
                            FROM (SELECT * FROM "pdTypes"
                                WHERE "pdTypeId" = p."pdTypeId"
                                )pdt_obj
                        ) AS pdt

                        FROM products p
                        WHERE p."brandId" ILIKE $1`,
            values:[req.params.id]
        })


        return res.status(200).json(result.rows)
    }
    catch(err){
        return res.status(500).json({
            message:err.message
        })
    }
}

export async function getThreeProduct(req,res) {
    console.log(`GET /Three products req`)
    try{
        const strQry = `SELECT p.*,
                        (
                            SELECT row_to_json(brand_obj)
                            FROM (SELECT * FROM brands
                                WHERE "brandId" = p."brandId"
                                )brand_obj
                        ) AS brand,

                        (
                            SELECT row_to_json(pdt_obj)
                            FROM (SELECT * FROM "pdTypes"
                                WHERE "pdTypeId" = p."pdTypeId"
                                )pdt_obj
                        ) AS pdt
                        FROM products p ORDER BY "pdId"
                        OFFSET 0 LIMIT 3`;
        const result= await database.query(strQry)
        return res.status(200).json(result.rows)
    }
    catch(err){
        return res.status(500).json({
            message:err.message
        })
    }
}