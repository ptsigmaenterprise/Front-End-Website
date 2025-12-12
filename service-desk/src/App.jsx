import { Routes, Route, Outlet } from "react-router-dom";
import { useEffect } from "react";
import { checkSessionExpiration } from "./utils/session.js";

// Auth
import Login from "./pages/auth/Login";
import SSOHandler from "./pages/auth/SSOHandler.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";

// Dashboard - Public
import DashboardMasyarakat from "./pages/dashboard/Masyarakat";

// Dashboard - OPD
import DashboardOPD from "./pages/dashboard/OPD";

// Dashboard - Admin OPD
import AdminOPDDashboard from "./pages/dashboard/AdminOPD.jsx";
import AdminOpdHome from "./pages/dashboard/AdminOpdHome.jsx";

// Dashboard - Admin Kota
import AdminKotaDashboard from "./pages/dashboard/AdminKota.jsx";
import AdminKotaHome from "./pages/dashboard/AdminKotaHome.jsx";
import AdminKotaKelolaHakAkses from "./pages/admin-kota/AdminKotaKelolaHakAkses.jsx";

// Dashboard - Seksi
import SeksiDashboard from "./pages/dashboard/Seksi.jsx";
import SeksiHome from "./pages/dashboard/SeksiHome.jsx";

// Dashboard - Bidang
import BidangDashboard from "./pages/dashboard/Bidang.jsx";
import BidangHome from "./pages/dashboard/BidangHome.jsx";

// Dashboard - Teknisi
import TeknisiDashboard from "./pages/dashboard/Teknisi.jsx";
import TeknisiHome from "./pages/dashboard/TeknisiHome.jsx";

// Dashboard - Analytics
import SLADashboard from "./pages/dashboard/SLADashboard.jsx";
import ApprovalEscalationDashboard from "./pages/dashboard/ApprovalEscalation.jsx";
import KualitasLayanan from "./pages/dashboard/KualitasLayanan.jsx";

// Service Desk
import CariTiketMasyarakat from "./pages/service-desk/CariTiketMasyarakat";
import TiketSayaOPD from "./pages/service-desk/TiketSayaOPD.jsx";
import ListTiketAdminOPD from "./pages/service-desk/ListTiketAdminOPD.jsx";
import AdminKotaServiceDesk from "./pages/service-desk/AdminKotaServiceDesk.jsx";
import ManajemenTiketSeksi from "./pages/service-desk/ManajemenTiketSeksi.jsx";
import TiketSayaSeksi from "./pages/service-desk/TiketSayaSeksi.jsx";
import ListTiketBidang from "./pages/service-desk/ListTiketBidang.jsx";
import TiketSaya from "./pages/service-desk/TiketSaya.jsx";
import TeknisiTickets from "./pages/service-desk/TeknisiTickets.jsx";
import TiketSayaTeknisi from "./pages/service-desk/TiketSayaTeknisi.jsx";
import TiketSayaAdminOPD from "./pages/service-desk/TiketSayaAdminOPD.jsx";
import TiketSayaAdminKota from "./pages/service-desk/TiketSayaAdminKota.jsx";

// Knowledge Base
import Artikel from "./pages/knowledge-base/Artikel.jsx";
import ArticleDetail from "./pages/knowledge-base/ArticleDetail.jsx";
import KelolaArtikel from "./pages/knowledge-base/KelolaArtikel.jsx";
import FAQ from "./pages/knowledge-base/FAQ.jsx";

// War Room
import ListWarRoom from "./pages/war-room/ListWarRoom.jsx";
import WarRoom from "./pages/war-room/WarRoom.jsx";

// Problem Management
import ListProblemManagement from "./pages/problem-management/ListProblemManagement.jsx";
import ProblemManagement from "./pages/problem-management/ProblemManagement.jsx";

// Profile & Feedback
import UserProfile from "./pages/profile/UserProfile.jsx";
import FeedbackPage from "./pages/feedback/FeedbackPage.jsx";
import RoleManagement from "./pages/profile/RoleManagement.jsx";
import RoleEmployeeList from "./pages/profile/RoleEmployeeList.jsx";

// Other Features
import Kalender from "./pages/calendar/Kalender.jsx";
import Gamifikasi from "./pages/gamifikasi/Gamifikasi.jsx";
import Maintenance from "./pages/maintenance/Maintenance.jsx";
import ProfilPerusahaan from "./pages/ProfilPerusahaan.jsx";
import AllNotifications from "./pages/notifications/AllNotifications.jsx";

// Layouts
import WithMiniFooter from "./components/layout/WithMiniFooter.jsx";
import SmartBotWidget from "./components/ui/SmartBotWidget.jsx";

function App() {
  useEffect(() => {
    checkSessionExpiration();
  }, []);

  return (
    <>
      <Routes>
        {/* ================= PUBLIC ROUTES ================= */}
        <Route path="/" element={<DashboardMasyarakat />} />
        <Route path="/profil-perusahaan" element={<ProfilPerusahaan />} />

        <Route element={<WithMiniFooter />}>
          <Route path="/sso" element={<SSOHandler />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cari-tiket" element={<CariTiketMasyarakat />} />

          {/* Knowledge Base - Public Access */}
          <Route path="/artikel" element={<Artikel />} />
          <Route path="/artikel/:id" element={<ArticleDetail />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/feedback/:ticketId" element={<FeedbackPage />} />
        </Route>

        {/* ================= PROTECTED ROUTES ================= */}

        {/* 1. OPD Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["opd", "pegawai_opd", "user_opd"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="/opd" element={<DashboardOPD />} />
          <Route element={<WithMiniFooter />}>
            <Route path="/opd/tiket-saya" element={<TiketSayaOPD />} />
          </Route>
        </Route>

        {/* 2. Admin OPD Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["admin_opd"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="/admin-opd/home" element={<AdminOpdHome />} />
          <Route element={<WithMiniFooter />}>
            <Route path="/admin-opd" element={<AdminOPDDashboard />} />
            <Route path="/admin-opd/tiket" element={<ListTiketAdminOPD />} />
            <Route
              path="/admin-opd/tiket-saya"
              element={<TiketSayaAdminOPD />}
            />
          </Route>
        </Route>

        {/* 3. Admin Kota Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["admin_kota", "admin_diskominfo"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="/admin-kota/home" element={<AdminKotaHome />} />
          <Route element={<WithMiniFooter />}>
            <Route path="/admin-kota" element={<AdminKotaDashboard />} />
            <Route
              path="/admin-kota/service-desk"
              element={<AdminKotaServiceDesk />}
            />
            <Route
              path="/admin-kota/tiket-saya"
              element={<TiketSayaAdminKota />}
            />
            <Route
              path="/admin-kota/kelola-hak-akses"
              element={<AdminKotaKelolaHakAkses />}
            />
          </Route>
        </Route>

        {/* 4. Seksi Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["seksi", "kasi"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="/seksi/home" element={<SeksiHome />} />
          <Route element={<WithMiniFooter />}>
            <Route path="/seksi" element={<SeksiDashboard />} />
            <Route path="/seksi/tiket" element={<ManajemenTiketSeksi />} />
            <Route path="/seksi/tiket-saya" element={<TiketSayaSeksi />} />
          </Route>
        </Route>

        {/* 5. Bidang Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["bidang", "kabid"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="/bidang/home" element={<BidangHome />} />
          <Route element={<WithMiniFooter />}>
            <Route path="/bidang" element={<BidangDashboard />} />
            <Route path="/bidang/service-desk" element={<ListTiketBidang />} />
            <Route path="/bidang/tiket-saya" element={<TiketSaya />} />
          </Route>
        </Route>

        {/* 6. Teknisi Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["teknisi", "teknisi_pusat"]}>
              <Outlet />
            </ProtectedRoute>
          }
        >
          <Route path="/teknisi/home" element={<TeknisiHome />} />
          <Route element={<WithMiniFooter />}>
            <Route path="/teknisi" element={<TeknisiDashboard />} />
            <Route path="/teknisi/tiket" element={<TeknisiTickets />} />
            <Route path="/teknisi/tiket-saya" element={<TiketSayaTeknisi />} />
          </Route>
        </Route>

        {/* 7. Shared/General Protected Routes (Any authenticated user) */}
        <Route
          element={
            <ProtectedRoute>
              <WithMiniFooter />
            </ProtectedRoute>
          }
        >
          {/* Analytics */}
          <Route path="/dashboard/sla" element={<SLADashboard />} />
          <Route
            path="/dashboard/approval-escalation"
            element={<ApprovalEscalationDashboard />}
          />
          <Route
            path="/dashboard/kualitas-layanan"
            element={<KualitasLayanan />}
          />

          {/* Knowledge Base */}
          <Route path="/kelola-artikel" element={<KelolaArtikel />} />

          {/* War Room */}
          <Route path="/war-room" element={<ListWarRoom />} />
          <Route path="/war-room/create" element={<WarRoom />} />
          <Route path="/war-room/:id" element={<WarRoom />} />

          {/* Problem Management */}
          <Route
            path="/problem-management"
            element={<ListProblemManagement />}
          />
          <Route
            path="/problem-management/create"
            element={<ProblemManagement />}
          />
          <Route
            path="/problem-management/:id"
            element={<ProblemManagement />}
          />

          {/* Profile & Feedback */}
          <Route path="/profil" element={<UserProfile />} />
          <Route path="/role-management" element={<RoleManagement />} />
          <Route path="/role-management/:role" element={<RoleEmployeeList />} />

          {/* Other Features */}
          <Route path="/notifications" element={<AllNotifications />} />
          <Route path="/kalender" element={<Kalender />} />
          <Route path="/gamifikasi" element={<Gamifikasi />} />
          <Route path="/maintenance" element={<Maintenance />} />
        </Route>
      </Routes>

      {/* Global Smart Chatbot */}
      <SmartBotWidget />
    </>
  );
}

export default App;
