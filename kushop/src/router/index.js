import { createRouter, createWebHistory } from "vue-router"
import TheProduct from "@/components/TheProduct.vue"
import TheLogin from "@/components/TheLogin.vue"
import TheHome from "@/components/TheHome.vue"
import TheRegister from "@/components/TheRegister.vue"
import PageMember from "@/components/PageMember.vue"
import ProductShow from "../components/ProductShow.vue"
import CartShow from "../components/CartShow.vue"
import CartList from "../components/CartList.vue"
import Profile from "@/components/Profile.vue"
import AddProduct from "@/components/AddProduct.vue"
import ProductDetail from "@/components/ProductDetail.vue"
import ProfileEdit from "@/components/ProfileEdit.vue"
import ManageProducts from "@/components/ManageProducts.vue"
import EditProduct from "@/components/EditProduct.vue"
import AdminTools from "@/components/AdminTools.vue"
const routes = [
  {
    path: "/",
    redirect: "/home",
  },
  {
    path: "/home",
    name: "home",
    component: TheHome,
  },
  {
    path: "/product",
    name: "product",
    component: TheProduct,
  },
  {
    path: "/login",
    name: "Login",
    component: TheLogin,
  },
  {
    path: "/register",
    name: "Register",
    component: TheRegister,
  },
  {
    path: "/pagemember",
    name: "PageMember",
    component: PageMember,
  },
  {
    path: "/ProductShow/:pdId",
    name: "ProductShow",
    component: ProductShow,
  },
  {
    path: "/cartShow/:cartId",
    name: "CartShow",
    component: CartShow,
  },
  {
    path: "/cartList",
    name: "CartList",
    component: CartList,
  },
  {
    path: "/profile",
    name: "Profile",
    component: Profile,
  },
  {
    path: "/add-product",
    name: "AddProduct",
    component: AddProduct,
    meta: { requiresAdmin: true },
  },
  {
    path: "/manage-products",
    name: "ManageProducts",
    component: ManageProducts,
    meta: { requiresAdmin: true },
  },
  {
    path: "/edit-product/:id",
    name: "EditProduct",
    component: EditProduct,
    meta: { requiresAdmin: true },
  },
  {
    path: "/product/:id",
    name: "ProductDetail",
    component: ProductDetail,
  },
  {
    path: "/profile-edit",
    name: "ProfileEdit",
    component: ProfileEdit,
  },
  {
    path: "/admintools",
    name: "admintools",
    component: AdminTools
  },

]


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router