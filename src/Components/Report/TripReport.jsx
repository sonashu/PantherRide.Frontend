import { useEffect, useRef, useState } from "react";
import { ApiCall, FindTranslatedKey, handleDateChange } from "../../CommonComponents/CustomHooks";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { AutoCompleteBoxNew, DateBox, FormButton, } from "../../CommonComponents/InputBox";
import { ColorRing } from 'react-loader-spinner';
import Pagination from '@mui/material/Pagination';

import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";

import TripExpense from "../Master/TripExpense";
import { initializeFilterData } from "../../CommonComponents/EnvConfig";

const TripReport = ({ menuText }) => {
    //--inital state--//
    const [filterData, setFilterData] = useState(initializeFilterData);
    const [currentPageNo, setCurrentPageNo] = useState(1);
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState([])
    const [IsFilteredUpdated, setIsFilteredUpdated] = useState(false)
    const [openExpense, setOpenExpense] = useState(false);
    const [selectedTrip, setSelectedTrip] = useState({})
   
    const [formData, setFormData] = useState({
        tripNo: "",
        vehicleNo: "",
        fromDate: "",
        toDate:""
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            tripNo: "",
            vehicleNo: "",
            fromDate: "",
            toDate: ""
        });
     //   setTriptReport({})
        inputrefs.current['txtTripNo']?.focus();
    };


 
    //--handle getTripReport Function--//
    const getTripReport = async () => {
       
        setLoading(true);
        let response = await ApiCall('/api/Report/GetTripDetails', formData)
        if (response.status === "SUCCESS") {
            setResult(response);
        }
        setLoading(false);
        if (response.status !== 'SUCCESS') {
            await NotificationSound(response.Status, response.message, response.focus, inputrefs);
        }

    };



    const formatINR = (amount) => {
        return new Intl.NumberFormat('en-IN').format(amount);
    };

    useEffect(() => {
        document.title = 'Trip Report'
      
      getTripReport()
        inputrefs.current['txtTripNo']?.focus();
    }, [])

    //const countNo = Math.ceil((parseInt(result?.TotalRecord) / parseInt(result?.PageSize))) ? Math.ceil((parseInt(result?.TotalRecord) / parseInt(result?.PageSize))) : 1;
    const PAGE_SIZE = parseInt(filterData?.PageSize) || 10;
    const totalRecords = result?.TotalRecord
        ? parseInt(result.TotalRecord)
        : result?.data?.length || 0;
    const countNo = Math.ceil(totalRecords / PAGE_SIZE) || 1;

    const paginatedData = result?.data?.slice(
        (currentPageNo - 1) * PAGE_SIZE,
        currentPageNo * PAGE_SIZE
    );
   
    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Trip Report')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row col-10'>
                            <AutoCompleteBoxNew
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Trip No'
                                placeholder='Trip No'
                                inputrefs={inputrefs}
                                id='txtTripNo'
                                value={formData.tripNo}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, tripNo: newInputValue })
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtVehicleNo']?.focus();
                                    }
                                }}
                                autocompleteType='GetTripNo'
                            />
                            <AutoCompleteBoxNew
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Vehicle No'
                                placeholder='Vehicle No'
                                required={false}
                                inputrefs={inputrefs}
                                id='txtVehicleNo'
                                value={formData.vehicleNo}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, vehicleNo: newInputValue })
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtFromDate']?.focus();
                                    }
                                }}
                                autocompleteType='GetVehicleNo'
                            />

                            
                            <DateBox
                                divclassname="col-md-2 col-sm-6 mb-3"
                                inputrefs={inputrefs}
                                label="From Date"
                                placeholder="From Date"
                                id='txtFromDate'
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtToDate'].focus()
                                    };
                                }}
                                selected={formData.fromDate}
                                onChange={(e) => handleDateChange(e, setFormData, formData, 'fromDate')}
                            />
                            <DateBox
                                divclassname="col-md-2 col-sm-6 mb-3"
                                inputrefs={inputrefs}
                                label="To Date"
                                placeholder="To Date"
                                id='txtToDate'
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['btnSave'].focus()
                                    };
                                }}
                                selected={formData.toDate}
                                onChange={(e) => handleDateChange(e, setFormData, formData, 'toDate')}
                            />
                        </div>



                        <div className='row pb-1'>
                            <FormButton
                                id='btnSave'
                                inputrefs={inputrefs}
                         handleSearch={getTripReport}
                                savetext='Submit'
                                search={true}
                                save={false }
                                Export={false }
                                handleClear={handleClear} />
                        </div>

                    </div>
                   

                </div>

            </div>
            {loading ?
                <center>
                    <ColorRing
                        visible={true}
                        height="80"
                        width="80"
                        ariaLabel="blocks-loading"
                        wrapperStyle={{}}
                        wrapperClass="blocks-wrapper"
                        colors={['#e15b64', '#f47e60', '#f8b26a', '#abbd81', '#849b87']}
                    />
                </center>
                :
                result?.data?.length > 0 ? (

                    <>
                        <div className="py-2">
                            {result?.data?.length > 0 && (
                                <div className='card-header mb-1'>
                                    <div className='row'>
                                        <div className='col-md-6'>
                                            <h6 className='m-0 d-flex gap-2'>
                                                <span>{`${result?.TotalRecord !== undefined
                                                    ? 'Total Records : ' + result?.TotalRecord
                                                    : (result?.data?.length
                                                        ? 'Total Records : ' + result?.data?.length
                                                        : 'No Record Found')}`}
                                                </span>
                                            </h6>
                                        </div>
                                        <div className="col-md-6 d-flex justify-content-end">
                                            {filterData?.PageSize &&
                                                <select
                                                    className="form-select me-2"
                                                    aria-label="PageSize"
                                                    style={{ width: "110px" }}
                                                    value={filterData?.PageSize ? filterData?.PageSize : "10"}
                                                    onChange={(e) => {
                                                        setFilterData({ ...filterData, PageSize: e.target.value })
                                                        setCurrentPageNo(1) 
                                                        setIsFilteredUpdated(true)
                                                    }}
                                                >
                                                    <option value="10">10</option>
                                                    <option value="50">50</option>
                                                    <option value="100">100</option>
                                                    <option value="200">200</option>
                                                    <option value="500">500</option>
                                                </select>
                                            }
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        {paginatedData?.map((tripReport, idx) => (

                        <div className="card shadow-sm border-0 mb-4" key={idx}>
                            <div className="card-body">
                                <div className="row g-3 mb-2 align-items-stretch">

                                   
                                    <div className="col-lg-8 col-12 d-flex">
                                        <div className="p-3 main-details main-card card border rounded-3 h-100 text-12">

                                                <div className="d-flex justify-content-between align-items-center">
                                                    <h6 className="report-title m-0">
                                                        Trip Details &nbsp;: &nbsp; {tripReport?.tripMaster?.tripNo}
                                                    </h6>
                                                </div>

                                            <hr className="divider" />

                                            
                                            <div className="row g-2 mb-3">
                                                <div className="col-6">
                                                    <div className="info-strip">
                                                        <i className="fa fa-truck"></i>
                                                        <div className="ms-2 fw-semibold">
                                                            <label className="text-secondary">Vehicle Number</label>
                                                            <div className="value text-dark">{tripReport?.tripMaster?.vehicleNo}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="col-6">
                                                    <div className="info-strip">
                                                        <i className="fa fa-user"></i>
                                                        <div className="ms-2 fw-semibold">
                                                            <label className="text-secondary">Driver Name</label>
                                                            <div className="value text-dark">{tripReport?.tripMaster?.driver}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* PARTY INFO */}
                                            <div className="party-box mb-3 fw-semibold">
                                                <div className="row">
                                                    <div className="col-6 border-end">
                                                        <label className="text-secondary">Client Name</label>
                                                        <div className="value text-primary fw-semibold">
                                                            {tripReport?.tripMaster?.client}
                                                        </div>
                                                    </div>
                                                    <div className="col-6">
                                                        <div className="d-flex justify-content-between mb-1">
                                                            <label className="text-secondary">Client Balance</label>
                                                            <span className="text-success">₹ {formatINR(tripReport?.tripMaster?.clientBalance)}</span>
                                                        </div>
                                                        <div className="d-flex justify-content-between mb-1">
                                                            <label className="text-secondary">Other Cost</label>
                                                            <span className="text-dark">₹ {formatINR(tripReport?.tripMaster?.billToClientAmount)}</span>
                                                        </div>
                                                        <div className="d-flex justify-content-between fw-bold">
                                                            <label className="text-secondary">Total Amount</label>
                                                            <span className="text-primary">₹ {formatINR(tripReport?.tripMaster?.totalClientAmount)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* ROUTE */}
                                            <div className="route-container mb-3 fw-semibold">
                                                <div className="route-point">
                                                    <label className="text-secondary">Origin</label>
                                                    <div className="value text-dark">{tripReport?.tripMaster?.origin}</div>
                                                </div>
                                                <div className="route-arrow">
                                                    <div className="line"></div>
                                                    <i className="bi bi-chevron-right"></i>
                                                </div>
                                                <div className="route-point text-end">
                                                    <label className="text-secondary">Destination</label>
                                                    <div className="value text-dark">{tripReport?.tripMaster?.destination}</div>
                                                </div>
                                            </div>

                                            {/* ADVANCE + BILL TO CLIENT TABLE */}
                                            <div className="row">
                                                <div className="col-6">
                                                    <div className="ledger-header fw-bold mb-2">Advance</div>
                                                    {tripReport?.advanceDeatails?.length > 0 ?
                                                        tripReport.advanceDeatails.map((advance, index) => (
                                                            <div className="d-flex justify-content-between align-items-center border-bottom py-2" key={index}>
                                                                <div>
                                                                    <div className="fw-semibold">
                                                                        <span className="text-dark">{advance?.tripAdvanceDate}</span> -{" "}
                                                                        <span className="text-secondary">{advance?.paymentMode}</span>
                                                                        <span className="text-primary fs-10">
                                                                            {advance?.paidToDriver === true ? " (Paid to Driver)" : ""}
                                                                        </span>
                                                                    </div>
                                                                    <div className="text-success">{advance?.remarks}</div>
                                                                </div>
                                                                <div className="fw-bold text-end">₹ {formatINR(advance?.amount)}</div>
                                                            </div>
                                                        ))
                                                        : <span className="text-muted">No Record</span>
                                                    }
                                                </div>

                                                <div className="col-6">
                                                    <div className="ledger-header fw-bold mb-2">Bill To Client Details</div>
                                                    {tripReport?.billToClientDetails?.length > 0 ?
                                                        tripReport.billToClientDetails.map((bill, index) => (
                                                            <div className="d-flex justify-content-between align-items-center border-bottom py-2" key={index}>
                                                                <div>
                                                                    <div className="fw-semibold">
                                                                        <span className="text-dark">{bill?.tripExpenseDate}</span> -{" "}
                                                                        <span className="text-secondary">{bill?.paymentMode}</span>
                                                                        <span className="text-primary fs-10">
                                                                            {bill?.paidByDriver === true ? " (Paid By Driver)" : ""}
                                                                        </span>
                                                                    </div>
                                                                    <div className="text-success">{bill?.remarks}</div>
                                                                </div>
                                                                <div className="fw-bold text-end">₹ {formatINR(bill?.amount)}</div>
                                                            </div>
                                                        ))
                                                        : <span className="text-muted">No Record</span>
                                                    }
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                  
                                    {tripReport?.revenue && tripReport?.expense ? (
                                        <div className="col-lg-4 col-12 d-flex">
                                            <div className="p-3 main-details main-card card border rounded-3 h-100 text-12">

                                                <div className="d-flex justify-content-between align-items-center mb-3">
                                                    <h6 className="report-title m-0">Trip Profit</h6>
                                                    <button
                                                        className="btn btn-sm btn-outline-primary"
                                           onClick={() => { setSelectedTrip(tripReport); setOpenExpense(true); }}
                                                    >
                                                        + Add Expense
                                                    </button>
                                                </div>

                                                {/* REVENUE */}
                                                <div className="profit-row d-flex justify-content-between align-items-center mb-2">
                                                    <span className="fw-semibold text-success">(+) Revenue</span>
                                                    <span className="fw-bold text-dark">₹ {formatINR(tripReport?.revenue?.amount)}</span>
                                                </div>
                                                <div className="d-flex justify-content-between text-muted small ps-3">
                                                    <span>{tripReport?.revenue?.client}</span>
                                                    <span>₹ {formatINR(tripReport?.revenue?.clientAmount)}</span>
                                                </div>
                                                <div className="d-flex justify-content-between text-muted small mb-3 ps-3">
                                                    <span>Other Cost(Bill To Client)</span>
                                                    <span>₹ {formatINR(tripReport?.revenue?.billToClientAmount)}</span>
                                                </div>

                                                {/* EXPENSE */}
                                                <div className="profit-row d-flex justify-content-between align-items-center mb-2">
                                                    <span className="fw-semibold text-danger">
                                                        (-) Expense
                                                        <span className="text-muted ms-2 small">
                                                            <span style={{ color: "red" }}>*</span> Paid By Driver
                                                        </span>
                                                    </span>
                                                    <span className="fw-bold text-dark">₹ {formatINR(tripReport?.expense?.expenses)}</span>
                                                </div>
                                                <div className="ps-3 mb-3">
                                                    {tripReport?.expense?.expense?.map((exp, index) => (
                                                        <div key={index} className="d-flex justify-content-between text-muted small mb-1">
                                                            <span>
                                                                {exp?.expenseType} {`(${exp?.expenseTypeRemarks})`}
                                                                {exp?.paidByDriver ? <span style={{ color: "red" }}> *</span> : null}
                                                            </span>
                                                            <span>₹ {formatINR(exp?.amount)}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                <hr />

                                                {/* PROFIT */}
                                                <div className="d-flex justify-content-between align-items-center">
                                                    <span className="fw-bold">Profit</span>
                                                    <span className={`fw-bold ${parseFloat(tripReport?.profit) >= 0 ? "text-success" : "text-danger"}`}>
                                                        ₹ {formatINR(tripReport?.profit)}
                                                    </span>
                                                </div>

                                                <hr />

                                                {/* ADVANCE SUMMARY */}
                                                <div className="mt-2 text-muted">
                                                    <div className="fw-bold mb-2 text-dark">Advance Summary</div>
                                                    <div className="d-flex justify-content-between small mb-1">
                                                        <span>Advance With Driver</span>
                                                        <span>₹ {formatINR(tripReport?.advanceWithDriver)}</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between small mb-1">
                                                        <span>Expense With Driver</span>
                                                        <span>₹ {formatINR(tripReport?.expenseWithDriver)}</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between fw-semibold text-dark">
                                                        <span>Driver Balance</span>
                                                        <span className={parseFloat(tripReport?.driverBalance) >= 0 ? "text-success" : "text-danger"}>
                                                            {parseFloat(tripReport?.driverBalance) >= 0 ? "+" : "-"} ₹{" "}
                                                            {formatINR(Math.abs(tripReport?.driverBalance))}
                                                        </span>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>
                                    ) : null}

                                </div>
                              
                            </div>

                        </div>

                   ))}


                        {countNo > 1 ? (
                            <Pagination
                                className='pt-2'
                                count={countNo}
                                variant="outlined"
                                page={currentPageNo}
                                onChange={(e, v) => setCurrentPageNo(v)} 
                                shape="rounded"
                            />
                        ) : ''}

                    </>

                ) : null
            }

            <Dialog
                open={openExpense}
                onClose={() => setOpenExpense(false)}
                maxWidth="lg"
                fullWidth
                sx={{
                    zIndex: 1000 
                }}
              
            >
                <DialogActions>
                    <Button onClick={() => setOpenExpense(false)}>
                        Close
                    </Button>
                </DialogActions>
                <DialogTitle>
                    Add Trip Expense
                </DialogTitle>

                <DialogContent>

                    <TripExpense
                        tripNo={selectedTrip?.tripMaster?.tripNo}
                        vehicleNo={selectedTrip?.tripMaster?.vehicleNo}
                        onSaved={() => {
                            setOpenExpense(false)
                       getTripReport()
                        }}
                        isHide={true }
                    />
                </DialogContent>

               

            </Dialog>
        </>
    )
}
export default TripReport;