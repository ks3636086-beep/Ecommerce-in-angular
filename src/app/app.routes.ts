import { Routes } from '@angular/router';
import { Home } from './home/home';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { SiteProducts } from './products/products';
import { OrderNow } from './order-now/order-now';
import { SpecialityCakes } from './speciality-cakes/speciality-cakes';
import { Blogs } from './blogs/blogs';
import { Login } from './login/login';
import { Admin } from './admin/admin';
import { Dashboard } from './admin/dashboard/dashboard';
import { Categories } from './admin/categories/categories';
import { Products } from './admin/products/products';
import { AdminLogin } from './admin/Adminlogin/Login';


export const routes: Routes = [
  { path: '', component: Home, title: 'Bake Break • Bakery & Desserts' },
  { path: 'about', component: About, title: 'Our Story • Bake Break' },
  { path: 'contact', component: Contact, title: 'Contact • Bake Break' },
  { path: 'products', component: SiteProducts, title: 'Products • Bake Break' },
  { path: 'order-now', component: OrderNow, title: 'Order Now • Bake Break' },
  { path: 'speciality-cakes', component: SpecialityCakes, title: 'Speciality Cakes • Bake Break' },
  { path: 'blogs', component: Blogs, title: 'Blogs • Bake Break' },
  { path: 'login', component: Login, title: 'My Account • Bake Break' },
  { path: 'admin/login', component: AdminLogin, title: 'Admin Login • Bake Break' },
  {
    path: 'admin',
    component: Admin,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard, title: 'Admin Dashboard • Bake Break' },
      { path: 'categories', component: Categories, title: 'Admin Categories • Bake Break' },
      { path: 'products', component: Products, title: 'Admin Products • Bake Break' },
    ],
  },
  { path: '**', redirectTo: '' }
];
