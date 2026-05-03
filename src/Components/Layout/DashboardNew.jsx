import React, { useEffect, useState } from 'react';


import * as Icons from "@mui/icons-material";

import Chart from "react-apexcharts";

import { useRef } from 'react';
import { CiSearch } from "react-icons/ci";
import { NotificationSound } from '../../CommonComponents/CommonNotification';
import { ApiCall, DropDownData, FindTranslatedKey, getDateAndTime, handleDateChange } from '../../CommonComponents/CustomHooks';
import { DateBox } from '../../CommonComponents/InputBox';
import { setSubLoading } from '../../Redux/Services/AuthSlice';

const DashboardNew = () => {

    const inputrefs = useRef([]);
    const [result, setResult] = useState({
        
        weeklyData: [],
        fleetStats: [],
        vehicleData: {},
        vehicleStats: []

    })
    const getLast7DaysDate = () => {
        let date = new Date();
        date.setDate(date.getDate() - 6); 

        let dateArr = date.toString().split(' ');
        return `${dateArr[2]}-${dateArr[1]}-${dateArr[3]}`;
    };
    const [formData, setFormData] = useState({
        fromDate: getLast7DaysDate(),
        toDate: getDateAndTime().date,
        

    })

    const [selectedVehicle, setSelectedVehicle] = useState('all');
    const GetVehicleType = DropDownData('GetVehicleType')
    const getDashboardData = async (value) => {
     
        try {
            setSubLoading(true);

            let GetData = {
                "Type": "S",
                ...formData,
                selectedVehicle: value ? value: selectedVehicle,
            };
           
            let data = await ApiCall('/api/Dashboard/GetDashboard', GetData);
    

            if (data?.Status === 'EXPIRED') {
                await NotificationSound(data.status, data.message, data.focus);
                return;
            }

         
            setResult(data);

        } catch (error) {
            console.error("Dashboard Error:", error);
        } finally {
            setSubLoading(false);
        }
    };

    
    const updatedTripsSeries = [
        {
            name: 'Trips',

            data: result?.vehicleData?.trips || []
        }
    ];
    const days = result?.vehicleData?.days || [];
    // Distance Chart

    // Trips Chart
    const tripsOptions = {
        chart: {
            type: "area",
            toolbar: { show: false }
        },
        xaxis: {
            categories: days
        },
        dataLabels: { enabled: false },
        stroke: {
            curve: "smooth",
            width: 3
        },
        colors: ["#BEDCFE"],


        fill: {
            type: "solid",
            opacity: 1
        }
    };
    useEffect(() => {
        getDashboardData();
    }, []);
    useEffect(() => {
        document.title = "Dashboard";
    }, []);
    return (
        <div className="fmd-wrapper">
            {/* Header */}
            {/*<div className="fmd-header">*/}
            {/*    <div className="d-flex justify-content-between align-items-center">*/}
            {/*        <h4 className="fmd-title"><LocalShippingIcon /> Fleet Control Center</h4>*/}
            {/*        <div className="d-flex gap-2 align-items-center">*/}
            {/*            <span className="fmd-badge-orange">*/}
            {/*                {vehicles.filter(v => v.status === 'Active').length} Active*/}
            {/*            </span>*/}
            {/*            <span className="fmd-time">24 Dec 2025, 14:30</span>*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*</div>*/}

            {/* Stats Cards */}

         <div className="fmd-panel mb-2">
            <div className="row align-items-center ">
            <DateBox
                divclassname='col-md-3 col-sm-6 mb-3'
                label='From Date'
                placeholder='DD-MM-YYY'
               
                inputrefs={inputrefs}
                id='txtfromDate'
                maxLength='50'
               selected={formData.fromDate}
                        onChange={(e) => handleDateChange(e, setFormData, formData, 'fromDate')}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        inputrefs.current['txtToDate']?.focus();
                    }
                }}
            />
            <DateBox
                divclassname='col-md-3 col-sm-6 mb-3'
                label='To Date'
                placeholder='DD-MM-YYY'
             
                inputrefs={inputrefs}
                id='txtToDate'
                maxLength='50'
                selected={formData.toDate}
               onChange={(e) => handleDateChange(e, setFormData, formData, 'toDate')}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        inputrefs.current['txtAmount']?.focus();
                    }
                }}
            />
              

                <div className="col-auto mb-2 d-flex align-items-end">
                    <button
                            className="d-flex align-items-center justify-content-center border-0"
                            style={{
                                marginTop: "14px",
                                height: "29px",
                                width: "36px",
                                borderRadius: "8px",
                                background: "rgba(142, 68, 173, 0.15)",
                                color: "#8e44ad"
                            }}
                            onClick={() => getDashboardData()} >
                        <CiSearch size={18} />
                    </button>
                </div>
                </div>
            </div>

            <div className="row g-2 mb-2">
                {result?.fleetStats?.map(stat => {
                    const IconName = stat.icon?.replace("Icon", "");
                    const Icon = Icons[IconName]; 

                    return (
                        <div key={stat.id} className="col-md-3 col-6">
                            <div className={`fleet-stat-card ${stat.colorClass}`}>
                                <div className="fleet-stat-label">{stat.label}</div>
                                <div className="fleet-stat-value">{stat.value}</div>

                                <div className="fleet-stat-icon">
                                    {Icon ? <Icon /> : <Icons.HelpOutline />}
                                    
                                </div>

                            </div>
                        </div>
                    );
                })}
            </div>


            {/* Main Content */}
            <div className="row g-3 ">
                {/* Vehicle List */}
                <div className="col-lg-12">
                    <div className="fmd-panel mb-2">
                        <h6 className="fmd-panel-title">Vehicle Financial Overview</h6>

                        <div className="table-responsive financial-overview">
                            <table className="table table-sm table-hover fmd-table">
                                <thead style={{ position: "sticky", top: 0, background: "#fff", zIndex: 1 }}>
                                    <tr>
                                        <th>ID</th>
                                        <th>Vehicle Type</th>
                                        <th>Average (₹)</th>
                                        <th>Income (₹)</th>
                                        <th>Expenses (₹)</th>
                                        <th>Profit (₹)</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {result?.vehicleStats?.map(v => {
                                        const profit = v.income - v.expenses;

                                        return (
                                            <tr key={v.id}>
                                                <td className="fw-bold">{v.id}</td>
                                                <td>{v.type}</td>
                                                <td className="text-success fw-semibold">
                                                    ₹{v.average.toLocaleString()}
                                                </td>
                                                <td className="text-success fw-semibold">
                                                    ₹{v.income.toLocaleString()}
                                                </td>
                                                <td className="text-danger fw-semibold">
                                                    ₹{v.expenses.toLocaleString()}
                                                </td>
                                                <td className={`fw-bold ${profit > 0 ? 'text-success' : 'text-danger'}`}>
                                                    ₹{profit.toLocaleString()}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Active Drivers */}
                {/*<div className="col-lg-5">*/}
                {/*    <div className="fmd-panel mt-1">*/}
                {/*        <h6 className="fmd-panel-title"><PersonIcon /> Active Drivers</h6>*/}
                {/*        {vehicles.filter(v => v.status === 'Active').map(v => (*/}
                {/*            <div key={v.id} className="fmd-driver-item">*/}
                {/*                <div>*/}
                {/*                    <div className="fmd-driver-name">{v.driver}</div>*/}
                {/*                    <div className="fmd-driver-info">{v.id} • {v.location}</div>*/}
                {/*                </div>*/}
                {/*                <span className="badge fmd-badge-online">Online</span>*/}
                {/*            </div>*/}
                {/*        ))}*/}
                {/*    </div>*/}
                {/*</div>*/}
            </div>
            {/* Charts Row */}

            <div className="row g-3">
                <div className="col-md-6">
                    <div className="main-card chart-container">

                        {/* Header with dropdown */}
                        <div className="d-flex justify-content-between align-items-center p-2">
                            <h6 className="fmd-panel-title mb-0">Weekly Trips</h6>

                            <select
                                className="form-select form-select-sm w-auto "
                                value={selectedVehicle}
                                onChange={(e) => {
                                    const val = e.target.value
                                    setSelectedVehicle(val)
                                    getDashboardData(val)
                                }}
                            >

                                <option value="all">All</option>
                                {GetVehicleType?.data?.dataList?.map((item, index) => (
                                    <option key={item.name + index} value={item.code}> {FindTranslatedKey(item.name)} </option>
                                ))}
                            </select>
                        </div>

                        {/* Chart */}
                        <div className="chart-wrapper">
                            <Chart
                                options={tripsOptions}
                                series={updatedTripsSeries}
                                type="area"
                                height={250}
                                width="100%"
                            />
                        </div>

                    </div>
                </div>

                <div className="col-md-6">
                    <div className="main-card chart-container ">
                        <div className="d-flex justify-content-between align-items-center p-2">
                            <h6 className="fmd-panel-title mb-0">Fleet Overview</h6></div>
                        <div className="chart-wrapper">
                            <Chart
                                options={{
                                    chart: {
                                        toolbar: {
                                            show: false
                                        }
                                    },
                                    plotOptions: {
                                        bar: {
                                            horizontal: false,
                                            columnWidth: '30%',
                                            borderRadius: 2,
                                            distributed: true,
                                        }
                                    },
                                    dataLabels: { enabled: true },
                                    xaxis: { categories: result?.fleetStats?.map(s => s.label) },
                                    colors: result?.fleetStats?.map(s => {
                                        switch (s.id) {
                                            case 'totalVehicles': return '#6a1b9a';
                                            case 'Incomes': return '#28C76F';   
                                            case 'Expense': return '#FFB800';   
                                            case 'Profit': return '#EA5455';   
                                            default: return '#6a1b9a';
                                        }
                                    }),
                                    legend: { show: false }
                                }}
                                series={[{ name: 'Value', data: result?.fleetStats?.map(s => s.value) }]}
                                type="bar"
                                height={250}
                                width="100%"
                            />
                        </div>
                    </div>
                </div>
            </div>

        </div>

    );
};

export default DashboardNew;