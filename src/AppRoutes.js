import { CommingSoon } from "./CommonComponents/ComingSoon";
import Dashboard from "./Components/Layout/Dashboard";
import CityMaster from "./Components/Master/CityMaster";
import CountryMaster from "./Components/Master/CountryMaster";
import LanguageMaster from "./Components/Master/LanguageMaster";
import PinCodeMaster from "./Components/Master/PinCodeMaster";
import StateMaster from "./Components/Master/StateMaster";
import DriverMaster from "./Components/Partner/DriverMaster";
import VehicleMaster from "./Components/Partner/VehicleMaster";
import ChangePassword from "./Components/UserSection/ChangePassword";
import GroupMasterForm from "./Components/UserSection/GroupMaster";
import GroupMenuAccess from "./Components/UserSection/GroupMenuAccess";
import ResetPassword from "./Components/UserSection/ResetPassword";
import UserLogReport from "./Components/UserSection/UserLogReport";
import UserMaster from "./Components/UserSection/UserMaster";
import VehicleMakerMaster from "./Components/Vehicle/VehicleMakerMaster";
import VehicleModel from "./Components/Vehicle/VehicleModel";
import VehicleType from "./Components/Vehicle/VehicleType";
import VehicleValidity from "./Components/Layout/VehicleValidity";
import UnitOfMeasurementMaster from "./Components/Master/UnitOfMeasurementMaster";
import ItemMaster from "./Components/Master/ItemMaster";
import DocumentTypeMaster from "./Components/Master/DocumentTypeMaster";
import VendorMaster from "./Components/Master/VendorMaster";
import BrandMaster from "./Components/Master/BrandMaster";
import Trips from "./Components/Master/Trips";
import TripExpense from "./Components/Master/TripExpense";
import TripAdvance from "./Components/Master/TripAdvance";
import TripReport from "./Components/Report/TripReport";
import PartyMaster from "./Components/Master/PartyMaster";
import ExpenseTypeMaster from "./Components/Master/ExpenseTypeMaster";
import TripStartEnd from "./Components/Master/TripStartEnd";
import RouteMaster from "./Components/Master/RouteMaster";
import FTLContract from "./Components/Contract/FTLContract";
import VendorVehicleContract from "./Components/Contract/VendorVehicleContract";

import DashboardNew from "./Components/Layout/DashboardNew";
import FuelEntry from "./Components/Vehicle/FuelEntry";

import ForgotPassword from "./Components/Layout/ForgotPasswordSlide2";

const AppRoutes = [
    {
        path: '*',
        element: CommingSoon
    }, {
        path: 'User/UserMaster',
        element: UserMaster
    }, {
        path: 'User/GroupMaster',
        element: GroupMasterForm
    }, {
        path: 'User/ChangePassword',
        element: ChangePassword
    }, {
        path: 'User/GroupMenuAccess',
        element: GroupMenuAccess
    }, {
        path: 'User/ResetPassword',
        element: ResetPassword
    }, {
        path: 'User/UserLogReport',
        element: UserLogReport
    }, {
        path: 'Vehicle/VehicleMakeMaster',
        element: VehicleMakerMaster
    }, {
        path: 'Vehicle/VehicleModelMaster',
        element: VehicleModel
    }, {
        path: 'Vehicle/VehicleType',
        element: VehicleType
    },
    {
        path: 'Vehicle/VehicleMaster',
        element: VehicleMaster
    }, {
        path: 'Vehicle/DriverMaster',
        element: DriverMaster
    },
    {
        path: 'Vehicle/FTLContract',
        element: FTLContract
    },
    {
        path: 'Master/CityMaster',
        element: CityMaster
    }, {
        path: 'Master/StateMaster',
        element: StateMaster
    }, {
        path: 'Master/CountryMaster',
        element: CountryMaster
    }, {
        path: 'Master/PinCodeMaster',
        element: PinCodeMaster
    },
    {
        path: 'Master/UnitOfMeasurementMaster',
        element: UnitOfMeasurementMaster
    },
    {
        path: 'Master/RouteMaster',
        element: RouteMaster
    },
    {
        path: 'Master/ItemMaster',
        element: ItemMaster
    },
    {
        path: 'Master/DocumentTypeMaster',
        element: DocumentTypeMaster
    },
    {
        path: 'Master/LanguageMaster',
        element: LanguageMaster
    },
    {
        path: '/ForgetPassword',
        element: ForgotPassword
    },
    {
        path: 'Master/VendorMaster',
        element: VendorMaster
    },
    {
        path: 'Master/BrandMaster',
        element: BrandMaster

    },
    {
        path: 'Master/PartyMaster',
        element: PartyMaster
    },
    {
        path: 'Master/ExpenseTypeMaster',
        element: ExpenseTypeMaster
    },
    {
        path: 'Master/Trips',
        element: Trips
    },
    {
        path: 'Master/TripStartEnd',
        element: TripStartEnd
    },
    {
        path: 'Master/TripExpense',
        element: TripExpense
    },
    {
        path: 'Master/TripAdvance',
        element: TripAdvance
    },
    {
        path: 'Dashboard/Dashboard',
        element: DashboardNew
    }, {
        path: 'Dashboard/VehicleValidity',
        element: VehicleValidity
    },
    {
        path: 'Report/TripReport',
        element: TripReport
    },
    {
        path: 'Vehicle/VendorVehicleContract',
        element: VendorVehicleContract
    },
    {
    path: 'Vehicle/FuelEntry',
    element: FuelEntry
    },
];

export default AppRoutes;
