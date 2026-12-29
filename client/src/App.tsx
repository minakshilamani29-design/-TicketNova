import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/layout/AdminLayout';
import { Layout } from './components/layout/Layout';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute } from './components/ui/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { CatalogProvider } from './context/CatalogContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { Home } from './pages/Home';

// Route-level code splitting: admin charts, checkout and detail pages load on demand.
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings').then((m) => ({ default: m.AdminBookings })));
const AdminCatalog = lazy(() => import('./pages/admin/AdminCatalog').then((m) => ({ default: m.AdminCatalog })));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview').then((m) => ({ default: m.AdminOverview })));
const AdminPayments = lazy(() => import('./pages/admin/AdminPayments').then((m) => ({ default: m.AdminPayments })));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers').then((m) => ({ default: m.AdminUsers })));
const Assistant = lazy(() => import('./pages/Assistant').then((m) => ({ default: m.Assistant })));
const Buses = lazy(() => import('./pages/Buses').then((m) => ({ default: m.Buses })));
const Checkout = lazy(() => import('./pages/Checkout').then((m) => ({ default: m.Checkout })));
const Confirmation = lazy(() => import('./pages/Confirmation').then((m) => ({ default: m.Confirmation })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const EventDetail = lazy(() => import('./pages/EventDetail').then((m) => ({ default: m.EventDetail })));
const Events = lazy(() => import('./pages/Events').then((m) => ({ default: m.Events })));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword').then((m) => ({ default: m.ForgotPassword })));
const Flights = lazy(() => import('./pages/Flights').then((m) => ({ default: m.Flights })));
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const MovieDetail = lazy(() => import('./pages/MovieDetail').then((m) => ({ default: m.MovieDetail })));
const Movies = lazy(() => import('./pages/Movies').then((m) => ({ default: m.Movies })));
const MyBookings = lazy(() => import('./pages/MyBookings').then((m) => ({ default: m.MyBookings })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));
const About = lazy(() => import('./pages/info/About').then((m) => ({ default: m.About })));
const CancellationRefund = lazy(() => import('./pages/info/CancellationRefund').then((m) => ({ default: m.CancellationRefund })));
const Contact = lazy(() => import('./pages/info/Contact').then((m) => ({ default: m.Contact })));
const FAQ = lazy(() => import('./pages/info/FAQ').then((m) => ({ default: m.FAQ })));
const HelpCenter = lazy(() => import('./pages/info/HelpCenter').then((m) => ({ default: m.HelpCenter })));
const Privacy = lazy(() => import('./pages/info/Privacy').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/info/Terms').then((m) => ({ default: m.Terms })));
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const ResetPassword = lazy(() => import('./pages/ResetPassword').then((m) => ({ default: m.ResetPassword })));
const Trains = lazy(() => import('./pages/Trains').then((m) => ({ default: m.Trains })));

const PageFallback = () => (
  <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm font-semibold text-slate-500 dark:text-slate-400" role="status" aria-label="Loading page">
    <Loader2 className="h-5 w-5 animate-spin text-violet-500" /> Loading…
  </div>
);

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CatalogProvider>
            <BookingProvider>
              <WorkspaceProvider>
                <BrowserRouter>
                  <Suspense fallback={<PageFallback />}>
                    <Routes>
                      <Route element={<Layout />}>
                        <Route index element={<Home />} />
                        <Route path="movies" element={<Movies />} />
                        <Route path="movies/:id" element={<MovieDetail />} />
                        <Route path="flights" element={<Flights />} />
                        <Route path="trains" element={<Trains />} />
                        <Route path="buses" element={<Buses />} />
                        <Route path="events" element={<Events />} />
                        <Route path="events/:id" element={<EventDetail />} />
                        <Route path="assistant" element={<Assistant />} />
                        <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                        <Route path="about" element={<About />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="help" element={<HelpCenter />} />
                        <Route path="faq" element={<FAQ />} />
                        <Route path="privacy" element={<Privacy />} />
                        <Route path="terms" element={<Terms />} />
                        <Route path="cancellation-refund" element={<CancellationRefund />} />
                        <Route path="login" element={<Login />} />
                        <Route path="register" element={<Register />} />
                        <Route path="forgot-password" element={<ForgotPassword />} />
                        <Route path="reset-password" element={<ResetPassword />} />
                        <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                        <Route path="confirmation/:reference" element={<ProtectedRoute><Confirmation /></ProtectedRoute>} />
                        <Route path="my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
                        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                        <Route path="*" element={<NotFound />} />
                      </Route>

                      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
                        <Route index element={<AdminOverview />} />
                        <Route path="bookings" element={<AdminBookings />} />
                        <Route path="catalog/:category" element={<AdminCatalog />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="payments" element={<AdminPayments />} />
                        <Route path="*" element={<Navigate to="/admin" replace />} />
                      </Route>
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </WorkspaceProvider>
            </BookingProvider>
          </CatalogProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
