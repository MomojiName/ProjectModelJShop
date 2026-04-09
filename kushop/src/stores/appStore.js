import { defineStore } from 'pinia'
import axios from 'axios'

export const useAppStore = defineStore('app', {
  state: () => ({
    member: null,
    products: [],
    threeProducts: [],
    loaded: false   // ⭐ ตัวคุมไม่ให้ยิงซ้ำ
  }),

  actions: {
    async loadInitialData() {
      if (this.loaded) return   // ❌ กันยิงซ้ำ

      console.log('🔥 Load API ครั้งเดียว')

      const [member, products, three] = await Promise.all([
        axios.get('http://localhost:3000/getMember'),
        axios.get('http://localhost:3000/products'),
        axios.get('http://localhost:3000/Three products')
      ])

      this.member = member.data
      this.products = products.data
      this.threeProducts = three.data

      this.loaded = true
    }
  }
})