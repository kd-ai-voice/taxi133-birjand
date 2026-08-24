import { Routes, Route, Navigate } from 'react-router-dom';
import { Splash } from '@/pages/Splash';
import { RoleSelection } from '@/pages/RoleSelection';
import { RoleLayout } from '@/layouts/RoleLayout';

import { PassengerDashboard } from '@/features/passenger/PassengerDashboard';
import { RequestTaxi } from '@/features/passenger/RequestTaxi';
import { ActiveTrip } from '@/features/passenger/ActiveTrip';
import { PhoneRequest } from '@/features/passenger/PhoneRequest';
import { MyTrips } from '@/features/passenger/MyTrips';
import { PassengerNotifications } from '@/features/passenger/PassengerNotifications';
import { PassengerProfile } from '@/features/passenger/PassengerProfile';

import { DriverDashboard } from '@/features/driver/DriverDashboard';
import { DriverQueue } from '@/features/driver/DriverQueue';
import { DriverTrip } from '@/features/driver/DriverTrip';
import { DriverHistory } from '@/features/driver/DriverHistory';
import { DriverProfile } from '@/features/driver/DriverProfile';

import { OperatorDashboard } from '@/features/operator/OperatorDashboard';
import { OperatorRequests } from '@/features/operator/OperatorRequests';
import { OperatorMap } from '@/features/operator/OperatorMap';
import { OperatorDrivers } from '@/features/operator/OperatorDrivers';
import { OperatorTrips } from '@/features/operator/OperatorTrips';

import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { AdminDrivers } from '@/features/admin/AdminDrivers';
import { AdminVehicles } from '@/features/admin/AdminVehicles';
import { AdminStations } from '@/features/admin/AdminStations';
import { AdminTrips } from '@/features/admin/AdminTrips';
import { AdminReports } from '@/features/admin/AdminReports';
import { AdminSettings } from '@/features/admin/AdminSettings';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/select-role" element={<RoleSelection />} />

      <Route path="/passenger" element={<RoleLayout role="PASSENGER" title="پنل مسافر" notificationsPath="/passenger/notifications" />}>
        <Route index element={<PassengerDashboard />} />
        <Route path="request" element={<RequestTaxi />} />
        <Route path="active-trip" element={<ActiveTrip />} />
        <Route path="phone-request" element={<PhoneRequest />} />
        <Route path="trips" element={<MyTrips />} />
        <Route path="notifications" element={<PassengerNotifications />} />
        <Route path="profile" element={<PassengerProfile />} />
      </Route>

      <Route path="/driver" element={<RoleLayout role="DRIVER" title="پنل راننده" />}>
        <Route index element={<DriverDashboard />} />
        <Route path="queue" element={<DriverQueue />} />
        <Route path="trip" element={<DriverTrip />} />
        <Route path="history" element={<DriverHistory />} />
        <Route path="profile" element={<DriverProfile />} />
      </Route>

      <Route path="/operator" element={<RoleLayout role="OPERATOR" title="پنل اپراتور" />}>
        <Route index element={<OperatorDashboard />} />
        <Route path="requests" element={<OperatorRequests />} />
        <Route path="map" element={<OperatorMap />} />
        <Route path="drivers" element={<OperatorDrivers />} />
        <Route path="trips" element={<OperatorTrips />} />
      </Route>

      <Route path="/admin" element={<RoleLayout role="ADMIN" title="پنل مدیریت" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="drivers" element={<AdminDrivers />} />
        <Route path="vehicles" element={<AdminVehicles />} />
        <Route path="stations" element={<AdminStations />} />
        <Route path="trips" element={<AdminTrips />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
