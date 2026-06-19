import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/lib/auth'
import Layout from '@/components/layout/Layout'
import Home from '@/pages/Home'
import Races from '@/pages/Races'
import RaceDetail from '@/pages/RaceDetail'
import Results from '@/pages/Results'
import Drivers from '@/pages/Drivers'
import DriverDetail from '@/pages/DriverDetail'
import Teams from '@/pages/Teams'
import TeamDetail from '@/pages/TeamDetail'
import Circuits from '@/pages/Circuits'
import CircuitDetail from '@/pages/CircuitDetail'
import Search from '@/pages/Search'
import Login from '@/pages/Login'
import AdminLayout from '@/pages/admin/AdminLayout'
import AdminDashboard from '@/pages/admin/Dashboard'
import ImportSeasons from '@/pages/admin/ImportSeasons'
import ImportRaces from '@/pages/admin/ImportRaces'
import ImportDrivers from '@/pages/admin/ImportDrivers'
import ImportConstructors from '@/pages/admin/ImportConstructors'
import ImportCircuits from '@/pages/admin/ImportCircuits'
import ImportResults from '@/pages/admin/ImportResults'
import ImportQualifying from '@/pages/admin/ImportQualifying'
import ImportStandings from '@/pages/admin/ImportStandings'
import ImportSprintResults from '@/pages/admin/ImportSprintResults'
import ImportWeekendSchedule from '@/pages/admin/ImportWeekendSchedule'
import ImportDriverTeamHistory from '@/pages/admin/ImportDriverTeamHistory'
import CRUDSeasons from '@/pages/admin/CRUDSeasons'
import CRUDRaces from '@/pages/admin/CRUDRaces'
import CRUDDrivers from '@/pages/admin/CRUDDrivers'
import CRUDConstructors from '@/pages/admin/CRUDConstructors'
import CRUDCircuits from '@/pages/admin/CRUDCircuits'
import CRUDResults from '@/pages/admin/CRUDResults'
import ManageFeatured from '@/pages/admin/ManageFeatured'
import ManageHeroBanners from '@/pages/admin/ManageHeroBanners'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/races" element={<Races />} />
            <Route path="/races/:id" element={<RaceDetail />} />
            <Route path="/results" element={<Results />} />
            <Route path="/drivers" element={<Drivers />} />
            <Route path="/drivers/:id" element={<DriverDetail />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/teams/:id" element={<TeamDetail />} />
            <Route path="/circuits" element={<Circuits />} />
            <Route path="/circuits/:id" element={<CircuitDetail />} />
            <Route path="/search" element={<Search />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="import/seasons" element={<ImportSeasons />} />
            <Route path="import/races" element={<ImportRaces />} />
            <Route path="import/drivers" element={<ImportDrivers />} />
            <Route path="import/constructors" element={<ImportConstructors />} />
            <Route path="import/circuits" element={<ImportCircuits />} />
            <Route path="import/results" element={<ImportResults />} />
            <Route path="import/qualifying" element={<ImportQualifying />} />
            <Route path="import/standings" element={<ImportStandings />} />
            <Route path="import/sprint-results" element={<ImportSprintResults />} />
            <Route path="import/weekend-schedule" element={<ImportWeekendSchedule />} />
            <Route path="import/driver-team-history" element={<ImportDriverTeamHistory />} />
            <Route path="crud/seasons" element={<CRUDSeasons />} />
            <Route path="crud/races" element={<CRUDRaces />} />
            <Route path="crud/drivers" element={<CRUDDrivers />} />
            <Route path="crud/constructors" element={<CRUDConstructors />} />
            <Route path="crud/circuits" element={<CRUDCircuits />} />
            <Route path="crud/results" element={<CRUDResults />} />
            <Route path="featured" element={<ManageFeatured />} />
            <Route path="hero-banners" element={<ManageHeroBanners />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
