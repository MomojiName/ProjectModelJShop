<template>
  <div v-if="qty > 0" class="cart-info-wrap">
    <button class="cart-info-btn" @click="router.push(`/cartshow/${cartId}`)">
      <span class="cart-code">{{ cartId }}</span>
      <span class="cart-qty">[{{ qty }}]</span>
      <span class="cart-money">{{ money.toLocaleString() }} ฿</span>
    </button>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue"
import axios from "axios"
import { useRouter } from "vue-router"
import { useCartStore } from "@/stores/cartStore"

axios.defaults.withCredentials = true

const router = useRouter()
const cartStore = useCartStore()

const memEmail = ref(null)
const cartId = ref(null)
const qty = ref(0)
const money = ref(0)

watch(
  () => cartStore.theQty,
  async () => {
    const id = cartStore.cartId
    if (id) {
      await sumCart(id)
    } else {
      qty.value = 0
      money.value = 0
      cartId.value = null
    }
  }
)

onMounted(async () => {
  await getMember()
  await chkCart()

  if (cartId.value) {
    await sumCart(cartId.value)
  }
})

const chkCart = async () => {
  try {
    const response = await axios.post("http://localhost:3000/carts/chkcart", {
      cusId: memEmail.value
    })

    cartId.value = response.data.cartId

    if (cartId.value) {
      cartStore.setId(cartId.value)
    }
  } catch (err) {
    console.log(err)
  }
}

const getMember = async () => {
  try {
    const res = await axios.get("http://localhost:3000/members/detail")
    memEmail.value = res.data.memEmail
  } catch (err) {
    console.log(err.message)
  }
}

const sumCart = async (cid) => {
  try {
    const res = await axios.get(`http://localhost:3000/carts/sumcart/${cid}`)
    cartId.value = res.data.id
    qty.value = Number(res.data.qty || 0)
    money.value = Number(res.data.money || 0)
  } catch (err) {
    console.error(err)
  }
}
</script>

<style scoped>
.cart-info-wrap {
  display: inline-flex;
}

.cart-info-btn {
  min-height: 46px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(145deg, #1fd38a, #0ca86d);
  color: #fff;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(20, 170, 110, 0.22);
}

.cart-code {
  font-weight: 900;
}

.cart-qty {
  opacity: 0.95;
}

.cart-money {
  color: #fff3d8;
}
</style>