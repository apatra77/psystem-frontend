import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import OwnerPortalPage from '../pages/OwnerPortalPage'
import { useAdminSession } from '../hooks/useAdminSession'
import { ADMIN_LOGIN_PATH, pageToPath } from '../routes'
import DashboardView from '../views/DashboardView'
import OrdersView from '../views/OrdersView'
import CategoriesView from '../views/CategoriesView'
import GenericNamesView from '../views/GenericNamesView'
import ProductsLayout from '../views/products/ProductsLayout'
import ProductFormModal from '../views/products/ProductFormModal'
import MyProfileView from '../views/MyProfileView'
import InventoryView from '../views/InventoryView'
import GeneralSettingView from '../views/GeneralSettingView'
import CallbackRequestsView from '../views/CallbackRequestsView'
import {
  DiscountsView,
  LogisticsView,
  StaffView,
  StoreView,
} from '../views/PortalViews'
import DoctorsLayout from '../views/doctors/DoctorsLayout'
import DoctorFormModal from '../views/doctors/DoctorFormModal'
import DoctorProfileModal from '../views/doctors/DoctorProfileModal'

/**
 * Admin portal routes mounted under `/admin/*` (except `/admin` itself, which is
 * the public landing page, and `/admin/login`). Signed-out visitors are sent to
 * the admin login and returned here afterwards.
 */
export default function OwnerRouter() {
  const signedIn = useAdminSession()
  const location = useLocation()

  if (!signedIn) {
    return (
      <Navigate
        to={ADMIN_LOGIN_PATH}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  return (
    <Routes>
      <Route element={<OwnerPortalPage />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardView />} />
        <Route path="orders" element={<OrdersView />} />
        <Route path="logistics" element={<LogisticsView />} />
        <Route path="products" element={<ProductsLayout />}>
          <Route path="add" element={<ProductFormModal />} />
          <Route path=":id" element={<ProductFormModal />} />
        </Route>
        <Route path="categories" element={<CategoriesView />} />
        <Route path="generic-names" element={<GenericNamesView />} />
        <Route path="inventory" element={<InventoryView />} />
        <Route path="discounts" element={<DiscountsView />} />
        <Route path="staff" element={<StaffView />} />
        <Route path="doctors" element={<DoctorsLayout />}>
          <Route path="add" element={<DoctorFormModal />} />
          <Route path=":id/edit" element={<DoctorFormModal />} />
          <Route path=":id" element={<DoctorProfileModal />} />
        </Route>
        <Route path="store" element={<StoreView />} />
        <Route path="general-setting" element={<GeneralSettingView />} />
        <Route path="callback-requests" element={<CallbackRequestsView />} />
        <Route path="profile" element={<MyProfileView />} />
        <Route path="*" element={<Navigate to={pageToPath('dashboard')} replace />} />
      </Route>
    </Routes>
  )
}
