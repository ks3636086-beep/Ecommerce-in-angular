import { Routes } from '@angular/router';
import { Home } from './home/home';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { Admin } from './admin/admin';
import { Dashboard } from './admin/dashboard/dashboard';
import { Orders } from './admin/orders/orders';
import { Categories } from './admin/categories/categories';
import { Products } from './admin/products/products';
import { AddProduct } from './admin/add-product/add-product';
import { AdminLogin } from './admin/Adminlogin/Login';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
  { path: 'contact', component: Contact },
  { path: 'admin/login', component: AdminLogin },
  {
    path: 'admin',
    component: Admin,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'orders', component: Orders },
      { path: 'categories', component: Categories },
      { path: 'products', component: Products },
      { path: 'add-product', component: AddProduct },
      { path: 'edit-product/:id', component: AddProduct },
    ],
  },
  { path: '**', redirectTo: '' }
];
