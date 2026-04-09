<template>
  <div class="container mt-5" v-if="product">
    <div class="col-md-6 text-center mb-4"></div>

    <div class="product-card">
      <div class="row align-items-center">
        <div class="col-md-6 text-center">
          <div class="img-box">
            <img
              :src="`http://localhost:3000${product.image}`"
              class="product-img"
            />
          </div>
        </div>

        <div class="col-md-6">
          <h2 class="title">
            {{ product.pdName }}
          </h2>

          <div class="meta mt-2">
            <span class="my-badge brand">
              🏷️ {{ product.brand?.brandName }}
            </span>

            <span class="my-badge type">
              📦 {{ product.pdt?.pdTypeName }}
            </span>
          </div>

          <div class="price-box">
            ฿ {{ formatPrice(product.pdPrice) }}
          </div>

          <p class="desc">
            {{ product.pdRemark }}
          </p>

          <div class="btn-group mt-4">
            <button class="btn btn-cart" @click="addToCart(product)">
              🛒 เพิ่มลงตะกร้า
            </button>

            <button class="btn btn-buy" @click="buyNow(product)">
              ⚡ ซื้อเลย
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="text-center mt-5 loading">
    <h3>⏳ กำลังโหลดสินค้า...</h3>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"
import axios from "axios"
import { useCartStore } from "@/stores/cartStore"

axios.defaults.withCredentials = true

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()

const product = ref(null)
const memEmail = ref(null)
const login = ref(false)

const loadProduct = async () => {
  try {
    const res = await axios.get(`http://localhost:3000/products/${route.params.id}`)
    product.value = res.data
  } catch (err) {
    console.log(err)
  }
}

const getMember = async () => {
  try {
    const res = await axios.get(`http://localhost:3000/members/detail`)
    login.value = res.data.login
    memEmail.value = res.data.memEmail
  } catch (err) {
    console.log(err.message)
  }
}

const formatPrice = (price) => {
  return new Intl.NumberFormat().format(price)
}

const chkCart = async () => {
  try {
    const response = await axios.post(`http://localhost:3000/carts/chkcart`, {
        cusId: memEmail.value 
    })

    return response.data.cartId
  } catch (err) {
    console.log(err)
    return null
  }
}

const addCart = async () => {
  try {
    const response = await axios.post(`http://localhost:3000/carts/addcart`, {
      cusId: memEmail.value
    })

    if (response.data.cartOK) {
      return response.data.messageAddCart
    }

    alert(response.data.messageAddCart)
    return null
  } catch (err) {
    console.log(err)
    return null
  }
}

const addCartDtl = async (pd) => {
  try {
    let cartId = await chkCart()

    if (!cartId) {
      cartId = await addCart()
    }

    if (!cartId) {
      alert("ไม่สามารถสร้างตะกร้าได้")
      return
    }

    const response = await axios.post(`http://localhost:3000/carts/addcartdtl`, {
      cartId: cartId,
      pdId: pd.pdId,
      pdPrice: pd.pdPrice
    })

    if (response.data.cartDtlOK) {
      cartStore.setId(cartId)
      cartStore.updateQty()
      alert("เพิ่มสินค้าลงตะกร้าแล้ว")
    } else {
      alert(response.data.messageAddCartDtl)
    }
  } catch (err) {
    console.log(err)
    alert("เพิ่มสินค้าไม่สำเร็จ")
  }
}

const addToCart = async (pd) => {
  await getMember()

  if (!login.value) {
    alert("ยังไม่ได้ Login")
    return
  }

  await addCartDtl(pd)
}

const buyNow = async (pd) => {
  await addToCart(pd)

  if (cartStore.cartId) {
    router.push(`/cartshow/${cartStore.cartId}`)
  }
}

onMounted(async () => {
  await loadProduct()
  await getMember()
})
</script>

<style scoped>
.product-card{
    background: rgba(255,255,255,0.95);
    border-radius: 25px;
    padding: 40px;
    box-shadow: 0 15px 40px rgba(0,0,0,0.3);
    backdrop-filter: blur(10px);
    max-width: 1100px;
    margin: auto;
}
.img-box{
    background: #f7f7f7;
    padding: 20px;
    border-radius: 20px;
}
.product-img{
    width: 100%;
    max-height: 400px;
    object-fit: contain;
    border-radius: 15px;
}
.title{
    font-size: 32px;
    font-weight: bold;
    margin-bottom: 15px;
}
.price-box{
    font-size: 28px;
    color: #ff2e2e;
    font-weight: bold;
    margin-bottom: 20px;
}
.desc{
    color: #555;
    line-height: 1.7;
}
.btn-group{
    display: flex;
    gap: 15px;
}
.btn-cart{
    background: #000;
    color: #fff;
    border-radius: 12px;
    padding: 12px 20px;
    transition: 0.3s;
}
.btn-cart:hover{
    background: #333;
    transform: scale(1.05);
}
.btn-buy{
    background: linear-gradient(45deg, #ff4d4d, #ff0000);
    color: #fff;
    border-radius: 12px;
    padding: 12px 20px;
    transition: 0.3s;
}
.btn-buy:hover{
    transform: scale(1.05);
}
.loading{
    color: white;
}
.product-card{
    background: rgba(255,255,255,0.95);
    border-radius: 25px;
    padding: 30px;
    box-shadow: 0 15px 40px rgba(0,0,0,0.3);
    max-width: 1000px;
    margin: auto;
}
.img-box{
    background: #f7f7f7;
    padding: 20px;
    border-radius: 20px;
    height: 350px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.product-img{
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 15px;
    transition: 0.3s;
}
.product-img:hover{
    transform: scale(1.05);
}
.title{
    font-size: 28px;
    font-weight: bold;
}
.meta{
    display: flex;
    gap: 10px;
    margin: 10px 0;
}
.my-badge{
    padding: 6px 12px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 500;
}
.brand{
    background: #1976d2;
    color: #0f1cd1;
}
.type{
    background: #ef6c00;
    color: #d31010;
}
.price-box{
    font-size: 26px;
    color: #ff2e2e;
    font-weight: bold;
}
.desc{
    color: #555;
}
.btn-group{
    display: flex;
    gap: 10px;
}
.btn-cart{
    background: #000;
    color: #fff;
    border-radius: 10px;
    padding: 10px 18px;
}
.btn-buy{
    background: red;
    color: #fff;
    border-radius: 10px;
    padding: 10px 18px;
}
</style>