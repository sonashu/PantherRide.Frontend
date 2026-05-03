import React, { useState } from 'react';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import ConstructionIcon from '@mui/icons-material/Construction';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AirportShuttleIcon from '@mui/icons-material/AirportShuttle';
import RouteIcon from '@mui/icons-material/Route';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import BoltIcon from '@mui/icons-material/Bolt';
import PersonIcon from '@mui/icons-material/Person';
import AnalyticsIcon from '@mui/icons-material/Analytics';

import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import ShowChartIcon from '@mui/icons-material/ShowChart';
const Dashboard = () => {
    const [vehicles] = useState([
        { id: 'V001', status: 'Active', driver: 'Rajesh Kumar', location: 'Delhi NCR', fuel: 75, speed: 65 },
        { id: 'V002', status: 'Maintenance', driver: 'Amit Singh', location: 'Noida', fuel: 45, speed: 0 },
        { id: 'V003', status: 'Active', driver: 'Priya Sharma', location: 'Gurugram', fuel: 90, speed: 72 },
        { id: 'V004', status: 'Inactive', driver: 'Vikas Verma', location: 'Faridabad', fuel: 20, speed: 0 },
        { id: 'V005', status: 'Active', driver: 'Suresh Yadav', location: 'Delhi', fuel: 85, speed: 58 }
    ]);

    const [alerts] = useState([
        { type: 'warning', msg: 'V002 scheduled maintenance today' },
        { type: 'danger', msg: 'V004 low fuel alert' },
        { type: 'info', msg: 'V001 route optimization available' }
    ]);

    const weeklyData = [
        { day: 'Mon', distance: 450, trips: 12 },
        { day: 'Tue', distance: 520, trips: 15 },
        { day: 'Wed', distance: 480, trips: 13 },
        { day: 'Thu', distance: 610, trips: 18 },
        { day: 'Fri', distance: 550, trips: 16 },
        { day: 'Sat', distance: 390, trips: 10 },
        { day: 'Sun', distance: 420, trips: 11 }
    ];

    const maxDistance = Math.max(...weeklyData.map(d => d.distance));

   
    return (
        <div className="fmd-wrapper">
            {/* Header */}
            <div className="fmd-header">
                <div className="d-flex justify-content-between align-items-center">
                    <h4 className="fmd-title"><LocalShippingIcon/> Fleet Control Center</h4>
                    <div className="d-flex gap-2 align-items-center">
                        <span className="fmd-badge-orange">
                            {vehicles.filter(v => v.status === 'Active').length} Active
                        </span>
                        <span className="fmd-time">24 Dec 2025, 14:30</span>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="row g-2 mb-2">
                <div className="col-md-3 col-6">
                    <div className="fmd-stat-card fmd-border-orange">
                        <div className="fmd-stat-label">Total Vehicles</div>
                        <div className="fmd-stat-value fmd-text-purple">24</div>
                        <div className="fmd-stat-icon"><AirportShuttleIcon/></div>
                    </div>
                </div>
              

                <div className="col-md-3 col-6">
                    <div className="fmd-stat-card fmd-border-green">
                        <div className="fmd-stat-label">Income</div>
                        <div className="fmd-stat-value fmd-text-green">18</div>
                        <div className="fmd-stat-icon">
                            <AttachMoneyIcon />
                        </div>
                    </div>
                </div>

                <div className="col-md-3 col-6">
                    <div className="fmd-stat-card fmd-border-yellow">
                        <div className="fmd-stat-label">Expense</div>
                        <div className="fmd-stat-value fmd-text-yellow">4</div>
                        <div className="fmd-stat-icon">
                            <MoneyOffIcon />
                        </div>
                    </div>
                </div>

                <div className="col-md-3 col-6">
                    <div className="fmd-stat-card fmd-border-red">
                        <div className="fmd-stat-label">Profit</div>
                        <div className="fmd-stat-value fmd-text-red">3</div>
                        <div className="fmd-stat-icon">
                            <ShowChartIcon />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="row g-2">
                {/* Left Column */}
                <div className="col-lg-8">
                    {/* Vehicle List */}
                    <div className="fmd-panel mb-2">
                        <h6 className="fmd-panel-title">Live Vehicle Status</h6>
                        <div className="table-responsive">
                            <table className="table table-sm table-hover fmd-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Driver</th>
                                        <th>Location</th>
                                        <th>Speed</th>
                                        <th>Fuel</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vehicles.map(v => (
                                        <tr key={v.id}>
                                            <td className="fw-bold">{v.id}</td>
                                            <td>{v.driver}</td>
                                            <td>{v.location}</td>
                                            <td>{v.speed} km/h</td>
                                            <td>
                                                <div className="d-flex align-items-center gap-1">
                                                    <div className="fmd-fuel-bar">
                                                        <div
                                                            className={`fmd-fuel-fill ${v.fuel > 50 ? 'fmd-fuel-high' : v.fuel > 30 ? 'fmd-fuel-medium' : 'fmd-fuel-low'}`}
                                                            style={{ width: `${v.fuel}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="fmd-fuel-text">{v.fuel}%</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`badge fmd-badge-${v.status.toLowerCase()}`}>
                                                    {v.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Charts Row */}
                    <div className="row g-2">
                        <div className="col-md-6">
                            <div className="fmd-panel">
                                <h6 className="fmd-panel-title">Weekly Distance (km)</h6>
                                <div className="fmd-chart">
                                    {weeklyData.map((data, i) => (
                                        <div key={i} className="fmd-chart-bar-container">
                                            <div className="fmd-chart-value">{data.distance}</div>
                                            <div
                                                className={`fmd-chart-bar ${i === 3 ? 'fmd-chart-bar-highlight' : ''}`}
                                                style={{ height: `${(data.distance / maxDistance) * 100}%` }}
                                            ></div>
                                            <div className="fmd-chart-label">{data.day}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div className="fmd-panel">
                                <h6 className="fmd-panel-title">Weekly Trips</h6>
                                <div className="fmd-chart">
                                    {weeklyData.map((data, i) => (
                                        <div key={i} className="fmd-chart-bar-container">
                                            <div className="fmd-chart-value">{data.trips}</div>
                                            <div
                                                className={`fmd-chart-bar fmd-chart-bar-secondary ${i === 4 ? 'fmd-chart-bar-highlight-secondary' : ''}`}
                                                style={{ height: `${(data.trips / 18) * 100}%` }}
                                            ></div>
                                            <div className="fmd-chart-label">{data.day}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Expense Card */}
                    <div className="fmd-panel mt-2">
                        <h6 className="fmd-panel-title">Monthly Expenses</h6>
                        <div className="row g-2">
                            <div className="col-4">
                                <div className="fmd-expense-card">
                                    <div className="fmd-expense-icon"><LocalGasStationIcon/></div>
                                    <div className="fmd-expense-label">Fuel</div>
                                    <div className="fmd-expense-value">₹1,24,500</div>
                                </div>
                            </div>
                            <div className="col-4">
                                <div className="fmd-expense-card">
                                    <div className="fmd-expense-icon">< ConstructionIcon/></div>
                                    <div className="fmd-expense-label">Maintenance</div>
                                    <div className="fmd-expense-value">₹45,200</div>
                                </div>
                            </div>
                            <div className="col-4">
                                <div className="fmd-expense-card">
                                    <div className="fmd-expense-icon"><AttachMoneyIcon/></div>
                                    <div className="fmd-expense-label">Total</div>
                                    <div className="fmd-expense-value">₹1,69,700</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="col-lg-4">
                    {/* Alerts */}
                    <div className="fmd-panel mb-2">
                        <h6 className="fmd-panel-title"><ReportProblemIcon/> Alerts</h6>
                        {alerts.map((a, i) => (
                            <div key={i} className={`fmd-alert fmd-alert-${a.type}`}>
                                {a.msg}
                            </div>
                        ))}
                    </div>

                    {/* Quick Actions */}
                    <div className="fmd-panel mb-2">
                        <h6 className="fmd-panel-title"><BoltIcon/> Actions</h6>
                        <button className="btn fmd-btn-orange w-100 mb-2">
                            Add New Vehicle
                        </button>
                        <button className="btn fmd-btn-purple w-100 mb-2">
                            Schedule Maintenance
                        </button>
                        <button className="btn fmd-btn-gray w-100">
                            Generate Report
                        </button>
                    </div>

                    {/* Driver Status */}
                    <div className="fmd-panel">
                        <h6 className="fmd-panel-title"><PersonIcon/> Active Drivers</h6>
                        {vehicles.filter(v => v.status === 'Active').map(v => (
                            <div key={v.id} className="fmd-driver-item">
                                <div>
                                    <div className="fmd-driver-name">{v.driver}</div>
                                    <div className="fmd-driver-info">{v.id} • {v.location}</div>
                                </div>
                                <span className="badge fmd-badge-online">Online</span>
                            </div>
                        ))}
                    </div>

                    {/* Performance Card */}
                    <div className="fmd-panel mt-2">
                        <h6 className="fmd-panel-title"><AnalyticsIcon/> Performance Score</h6>
                        <div className="fmd-performance-card">
                            <div className="fmd-performance-score">87</div>
                            <div className="fmd-performance-label">Overall Rating</div>
                            <div className="fmd-performance-bars">
                                <div className="fmd-performance-item">
                                    <span>On-time Delivery</span>
                                    <div className="fmd-performance-bar">
                                        <div className="fmd-performance-fill" style={{ width: '92%' }}></div>
                                    </div>
                                </div>
                                <div className="fmd-performance-item">
                                    <span>Fuel Efficiency</span>
                                    <div className="fmd-performance-bar">
                                        <div className="fmd-performance-fill" style={{ width: '78%' }}></div>
                                    </div>
                                </div>
                                <div className="fmd-performance-item">
                                    <span>Safety Score</span>
                                    <div className="fmd-performance-bar">
                                        <div className="fmd-performance-fill" style={{ width: '91%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;