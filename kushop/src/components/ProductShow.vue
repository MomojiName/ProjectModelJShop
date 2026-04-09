<template>
    <div class="container pt-4">
        <div v-for="(pd, pdId) in products" :key="pdId" class="mt-5">
            <div class="row ">
                <div class="col-md-6 col-sm-12 ">
                    <div class="card mx-auto mb-3" style="width: 18rem">
                        <img 
                        :src="pd.image 
                        ? `http://localhost:3000${pd.image}` 
                        : `http://localhost:3000/img_pd/${pd.pdId}.jpg`"
                        class="rounded shadow-sm"
                        />
                    </div>
                </div>

                <div class="col-md-6 col-sm-12 ">
                    <table class="table">
                        <tbody>
                            <tr class="table-secondary">
                                <td><h4>{{ pd.pdId }}</h4></td>
                                <td><h4>{{ pd.pdName }}</h4></td>
                            </tr>
                            <tr>
                                <td><h5>ราคา</h5></td>
                                <td><h5>{{ pd.pdPrice }}</h5></td>
                            </tr>
                            <tr>
                                <td><h5>ยี่ห้อ</h5></td>
                                <td><h5>{{ pd.brand?.brandName || "ไม่ระบุยี่ห้อ" }}</h5></td>
                            </tr>
                            <tr>
                                <td><h5>รายละเอียด</h5></td>
                                <td><h5>{{ pd.pdRemark }}</h5></td>
                            </tr>
                        </tbody>
                    </table>

                    <!-- ใส่ตะกร้า -->
                    <button class="btn btn-primary" @click="chkLogin()">
                        🛒 ใส่ตะกร้า
                    </button>

                    <!-- ไปตะกร้า -->
                    <button 
                        v-if="cartId"
                        class="btn btn-warning ms-2"
                        @click="router.push(`/cartshow/${cartId}`)">
                        ไปที่ตะกร้า
                    </button>

                    <button class="btn btn-warning float-end">
                        <i class="bi bi-pencil-fill lead"></i> แก้ไข
                    </button>

                    <button v-if="isAdmin" class="btn btn-warning float-end">
                        ✏️ แก้ไข
                    </button>

                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { useCartStore } from '@/stores/cartStore'
import { useAuthStore } from "@/stores/authStore"

axios.defaults.withCredentials = true

const route = useRoute()
const router = useRouter()

const cartStore = useCartStore()
const authStore = useAuthStore()

const isAdmin = computed(() => authStore.member?.role === "admin")

const products = ref([])
const id = ref(null)

const login = ref(false)
const memEmail = ref(null)
const cartId = ref(null)
const backendMessage = ref(null)


// 🔥 FIX ตัวหลัก
const ensureCart = async () => {
  await chkCart()

  if (!cartId.value) {
    await addCart()
  }

  console.log("FINAL CART ID:", cartId.value)
}


// LOGIN + ADD
const chkLogin = async () => {
    await axios.get(`http://localhost:3000/members/detail`)
    .then((res)=>{
        login.value = res.data.login
        memEmail.value = res.data.memEmail
    })
    .catch(err=>console.log(err.message))

    if(login.value){
        await ensureCart()
        await addCartDtl()
        alert("เพิ่มสินค้าแล้ว")
    }
    else{
        alert("ยังไม่ได้ Login")
    }
}


// CHECK CART
const chkCart = async ()=>{
    try {
        const response = await axios.post(
            `http://localhost:3000/carts/chkcart`,
            { memEmail: memEmail.value }
        )

        cartId.value = response.data.cartId
    }
    catch(err){
        console.log(err)
    }
}


// CREATE CART
const addCart = async ()=>{
    try{
        const response = await axios.post(
            `http://localhost:3000/carts/addcart`,
            { cusId: memEmail.value }
        )

        cartId.value = response.data.messageAddCart
    }
    catch(err){
        console.log(err)
    }
}


// ADD PRODUCT
const addCartDtl = async ()=>{
    try{
        const response = await axios.post(
            `http://localhost:3000/carts/addcartdtl`,
            {
                cartId: cartId.value,
                pdId: id.value,
                pdPrice: products.value[0].pdPrice
            }
        )

        console.log("ADD CART DTL:", cartId.value)

        // 🔥 FIX store
        cartStore.setId(response.data.messageAddCartDtl)
        cartStore.updateQty()

        backendMessage.value = response.data.messageAddCartDtl
    }
    catch(err){
        console.log(err)
    }
}


// LOAD PRODUCT
onMounted(async ()=>{
    id.value = route.params.pdId

    axios.get(`http://localhost:3000/products/${id.value}`)
    .then(res => {
        products.value = res.data
    })
    .catch(err=>console.log(err.message))
})
</script>

<style scoped>
</style>