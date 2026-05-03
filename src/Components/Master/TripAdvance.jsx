import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, DropDownData, FindTranslatedKey, convertToNumber, deleteData, handleDateChange, initializeFilterData, formatINR, getDateAndTime } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel, } from "../../CommonComponents/ExportData";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";

import { AutoCompleteBoxNew, DateBox, FormButton, InputBox, SelectInputBox, Switch, } from "../../CommonComponents/InputBox";

import { Table } from "../../CommonComponents/Table";


const TripAdvance = ({ menuText }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const GetPaymentType = DropDownData("GetPaymentType");

    const [formData, setFormData] = useState({
        tripAdvanceID:"",
        vehicleNo: "",
        tripNo:"",
        tripAdvanceDate: getDateAndTime().date,
        amount: "",
        paymentMode: "",
        paidToDriver: true,
        remarks: "",
        transactionNo: ""
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            tripAdvanceID: "",
            vehicleNo: "",
            tripNo:"",
            expenseType: "",
            tripAdvanceDate: getDateAndTime().date,
            amount: "",
            paymentMode: "",
            paidToDriver: true,
            remarks: "",
            transactionNo:""
        });
        filterData.SearchText = ''

        setSortConfig({ SortColumn: null, SortOrder: null })

        inputrefs.current['txtVehicleNo'].focus();
    };
    const formatINR=(amount) =>{
        return new Intl.NumberFormat('en-IN').format(amount);
    };
    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateTripAdvance', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteTripAdvance', { tripAdvanceID: ID }, getTripAdvanceData, handleClear, '', inputrefs)
        await dispatch(setSubLoading(false))
    };

    //--handle Sorting Function--//
    const handleSorting = (SortColumn) => {
        let SortOrder = 'ASC';

        if (sortConfig && sortConfig.SortColumn === SortColumn && sortConfig.SortOrder === 'ASC') {
            SortOrder = 'DESC';
        }
        setSortConfig({ SortColumn, SortOrder });
    };





    //--handle Edit Function--//
    const handleEdit = async (id) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Master/EditTripAdvance', { tripAdvanceID: id })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
        else {
            let record = editData.data
            setFormData((pre) => ({
                ...pre, ...record
            }))
        }
    };

    //-- Grid data function--//
    const getTripAdvanceData = async (CurrentPage) => {
        let PageIndex = 1
        if (CurrentPage !== undefined && typeof (CurrentPage) !== "object") {
            PageIndex = CurrentPage;
            setCurrentPageNo(CurrentPage);
        }
        else {
            setCurrentPageNo(1);
        }
        let GetData = {
            ...filterData,
            ...sortConfig,
            "PageIndex": PageIndex.toString(),
            "Type": "S",
        }
        setLoading(true)
        let data = await ApiCall('/api/Master/ShowTripAdvance', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
        getTripAdvanceData(value);
    };

    const getTripNoVechileNoViceVersa = async (TripNoVechileNo) => {

        let GetData = {
            TripNoVechileNo
        }

        setLoading(true)

        let data = await ApiCall('/api/Master/GetTripNoVechileNoViceVersa', GetData);

        setLoading(false)


            if (data) {

                setFormData((pre) => {
                    if (data.name === "TripNo") {
                        return {
                            ...pre,
                            tripNo: data.tripNoVechileNo
                        }
                    }
                    if (data.name === "VehicleNo") {
                        return {
                            ...pre,
                            vehicleNo: data.tripNoVechileNo
                        }
                    }
                    return pre
                })

            }

        
    };

    useEffect(() => {
        getTripAdvanceData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Trip Advance'
        inputrefs.current['txtVehicleNo'].focus();
    }, [])




    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Trip Advance')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>
                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6'
                                label='Vehicle No'
                                placeholder='Vehicle No'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtVehicleNo'
                                value={formData.vehicleNo}
                                maxLength='50'
                                onChange={(event, newInputValue) => {
                                    newInputValue = newInputValue || '';

                                    if (event.type !== 'keydown') {
                                        setFormData({
                                            ...formData,
                                            vehicleNo: newInputValue,
                                            tripNo: ''   // clear trip
                                        });

                                        if (newInputValue) {
                                            getTripNoVechileNoViceVersa(newInputValue);
                                        }
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtTripNo']?.focus();
                                    }
                                }}
                                autocompleteType='GetVehicleNoByTrip'
                            />



                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Trip No'
                                placeholder='Trip No'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtTripNo'
                                value={formData.tripNo}
                                maxLength='50'
                                onChange={(event, newInputValue) => {
                                    newInputValue = newInputValue || '';

                                    if (event.type !== 'keydown') {
                                        setFormData({
                                            ...formData,
                                            tripNo: newInputValue,
                                            vehicleNo: ''   // clear vehicle
                                        });

                                        if (newInputValue) {
                                            getTripNoVechileNoViceVersa(newInputValue);
                                        }
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtTripAdvanceDate']?.focus();
                                    }
                                }}
                                contextKey={formData.vehicleNo}
                                autocompleteType='GetTripNo'
                            />

                            

                            <DateBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Trip Advance Date'
                                placeholder='Trip Advance Date'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtTripAdvanceDate'
                                maxLength='50'
                                selected={formData.tripAdvanceDate}
                                onChange={(e) => handleDateChange(e, setFormData, formData, 'tripAdvanceDate')}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtAmount']?.focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6'
                                label='Amount'
                                placeholder='Amount'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtAmount'
                                value={formatINR(formData.amount)}
                                maxLength='15'
                                onFocus={e => e.target.select()}
                                onChange={(e) => {
                                    setFormData({ ...formData, amount: convertToNumber(e.target.value) })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtPaymentMode']?.focus();
                                    }
                                }}
                            />

                            <SelectInputBox
                                divclassname='col-md-3 col-sm-6 '
                                label='Payment Mode'
                                inputrefs={inputrefs}
                                id='txtPaymentMode'
                                required
                                value={formData.paymentMode}
                                onChange={(e) => setFormData({
                                    ...formData, paymentMode: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['chkPaidToDriver']?.focus() };
                                }}

                            >
                                <option value=''>{` - ${FindTranslatedKey('Select')} -`}</option>
                                {GetPaymentType?.data?.dataList?.filter(item=>item?.name!=="CREDIT").map((item, index) => (

                                    <option key={item?.name + index} value={item?.name}>
                                      { FindTranslatedKey(item?.name)}
                                    </option>))}

                            </SelectInputBox>
                            {formData.paymentMode === "ONLINE" && <InputBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Transaction No'
                                placeholder='Transaction No'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtTransactionNo'
                                value={formData.transactionNo}
                                maxLength='30'
                                onChange={(e) => {
                                    setFormData({ ...formData, transactionNo: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {


                                        inputrefs.current['chkPaidByDriver']?.focus();

                                    }
                                }}
                            />}
                            <Switch
                                divclassname='col-md-3 col-sm-6 '
                                label='Paid To Driver'
                                inputrefs={inputrefs}
                                id='chkPaidToDriver'
                                checked={formData.paidToDriver}
                                onChange={(e) => setFormData({ ...formData, paidToDriver:true })}
                                onKeyDown={(e) => {

                                    if (e.key === 'Enter') { inputrefs.current['txtRemarks']?.focus() };
                                }}
                            />




                            <div className='col-md-3 col-sm-6 mb-3 mt-1'>
                                <label className="form-label mb-1">Remarks/Notes</label> <span style={{ color: "red" }}> *</span>
                                <textarea
                                    className="form-control"
                                    placeholder="Remarks/Notes"
                                    rows="1"
                                    ref={ref => (inputrefs.current['txtRemarks'] = ref)}
                                    id='txtRemarks'
                                    maxLength='500'
                                    value={formData.remarks ? formData.remarks : ''}
                                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            inputrefs.current['btnSave'].focus()
                                        }
                                    }}
                                />
                            </div>



                        </div>


                        <div className='row pb-1'>
                            <FormButton
                                id='btnSave'
                                inputrefs={inputrefs}
                                handleSubmit={handleSubmit}
                                handleExport={async () => {
                                    await dispatch(setSubLoading(true))
                                    await handleDownloadExcel('/api/Master/ShowTripAdvance', filterData, 'TripAdvance')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>


                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'TripAdvance'}
                loading={loading}
                handleFilter={() => {
                    getTripAdvanceData()
                    setFilterData({
                        ...filterData,
                    })
                }}
                filterData={filterData}
                tableData={result}
                setFilterData={setFilterData}
                currentPageNo={currentPageNo}
                handleChange1={handleChange1}
                handleSorting={handleSorting}
                sortConfig={sortConfig}
            />
        </>
    )
}
export default TripAdvance;