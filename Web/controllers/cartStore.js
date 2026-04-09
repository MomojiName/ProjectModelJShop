import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
  state: () => ({
    theQty: 0,     // จำนวนสินค้า (ใช้ trigger UI)
    cartId: null   // id ของ cart ปัจจุบัน
  }),

  actions: {
    // 🔥 เพิ่ม qty (เวลา add สินค้า)
    updateQty() {
      this.theQty++
      console.log("STORE QTY:", this.theQty)
    },

    // 🔥 set cartId
    setId(id) {
      this.cartId = id
      console.log("STORE CART ID:", this.cartId)
    },

    // 🔥 reset (เผื่อใช้ตอน checkout)
    resetCart() {
      this.theQty = 0
      this.cartId = null
    }
  }
})