import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, DropDownData, FindTranslatedKey, convertToNumber, deleteData, getDateAndTime, handleDateChange, initializeFilterData, setFocus } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel, } from "../../CommonComponents/ExportData";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";

import { AutoCompleteBox, AutoCompleteBoxNew, DateBox, FormButton, InputBox, SelectInputBox, Switch, } from "../../CommonComponents/InputBox";
import { useLocation } from "react-router-dom";
import { Table } from "../../CommonComponents/Table";


const TripExpense = ({ menuText, tripNo, vehicleNo, isHide, onSaved }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const location = useLocation();
    const GetExpenseType = DropDownData('GetExpenseType');
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const GetPaymentType = DropDownData("GetPaymentType");
    const [isShow, setIsShow] = useState(false)


    useEffect(() => {

        if (tripNo || vehicleNo) {
            setFormData(prev => ({
                ...prev,
                tripNo: tripNo || "",
                vehicleNo: vehicleNo || ""
            }));

            setTimeout(() => {
                inputrefs.current['txtExpenseType']?.focus();
            }, 100);
        }

    }, [tripNo, vehicleNo]);

    const [formData, setFormData] = useState({
        tripExpenseID: "",
        tripNo: "",
        vehicleNo: "",
        expenseType: "",
        tripExpenseDate: getDateAndTime().date,
        amount: "",
        paymentMode: "",
        paidByDriver: false,
        billToClient: false,
        remarks: "",
        partyName: "",
        billtoClientAmount:"",
        transactionNo: ""
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            tripExpenseID: "",
            vehicleNo: isHide ? formData.vehicleNo:"",
            tripNo: isHide ? formData.tripNo : "", 
            expenseType: "",
            tripExpenseDate: getDateAndTime().date,
            amount: "",
            paymentMode: false,
            paidByDriver: false,
            billToClient: false,
            billtoClientAmount:"",
            remarks: "",
            partyName: "",
            transactionNo: ""
        });
        filterData.SearchText = ''

        setSortConfig({ SortColumn: null, SortOrder: null })

        setTimeout(() => {
            if (vehicleNo) {
                // Modal case
                inputrefs.current['txtExpenseType']?.focus();
            } else {
                // Normal page
                inputrefs.current['txtVehicleNo']?.focus();
            }
        }, 100);
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        const payload = {
            ...formData,
          
        }
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateTripExpense', payload)

        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
        if (data.status === "SUCCESS") {
            if (onSaved) {
                onSaved();
            }

        }
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteTripExpense', { tripExpenseID: ID }, getTripExpenseData, handleClear, '', inputrefs)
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
        let editData = await ApiCall('/api/Master/EditTripExpense', { tripExpenseID: id })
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
    const getTripExpenseData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowTripExpense', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const formatINR = (amount) => {
        return new Intl.NumberFormat('en-IN').format(amount);
    };
    const handleChange1 = (event, value) => {
        getTripExpenseData(value);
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
        getTripExpenseData();
        setIsShow(!isHide);
    }, [sortConfig])

    useEffect(() => {
        document.title = isHide ? 'Trip Report' : 'Trip Expense'
        inputrefs.current['txtVehicleNo'].focus();
    }, [])


    useEffect(() => {
        setFormData((prev) => ({
            ...prev,
            BilltoClientAmount: prev.amount
        }))
    }, [formData.amount])
    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Trip Expense')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>
                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Vehicle No'
                                placeholder='Vehicle No'
                                required={true}
                                inputrefs={inputrefs}
                                disabled={vehicleNo ? true : false}
                                id='txtVehicleNo'
                                value={formData.vehicleNo}
                                maxLength='50'
                                onChange={(event, newInputValue) => {
                                    newInputValue = newInputValue || '';

                                    if (event.type !== 'keydown') {
                                        setFormData({
                                            ...formData,
                                            vehicleNo: newInputValue,
                                            tripNo: ''  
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
                                disabled={tripNo ? true : false}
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
                                        inputrefs.current['txtExpenseType']?.focus();
                                    }
                                }}

                                autocompleteType='GetTripNo'
                            />

                            <SelectInputBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='ExpenseType'
                                inputrefs={inputrefs}

                                id='txtExpenseType'
                                required
                                value={formData.expenseType}
                                onChange={(e) => setFormData({
                                    ...formData, expenseType: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtTripExpenseDate']?.focus() };
                                }}

                            >
                                <option value=''> - Select - </option>
                                {GetExpenseType?.data?.dataList?.map((item, index) => (
                                    <option key={item.name + index} value={item.name}>
                                        {FindTranslatedKey(item.name)}
                                    </option>
                                ))}

                            </SelectInputBox>

                            <DateBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Trip Expense Date'
                                placeholder='Trip Expense Date'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtTripExpenseDate'
                                maxLength='50'
                                selected={formData.tripExpenseDate}
                                onChange={(e) => handleDateChange(e, setFormData, formData, 'tripExpenseDate')}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtAmount']?.focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Amount'
                                placeholder='Amount'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtAmount'
                                value={formatINR(formData.amount)}
                                maxLength='10'
                                onFocus={e => e.target.select()}
                                onChange={(e) => {
                                    setFormData({ ...formData, billtoClientAmount: convertToNumber(e.target.value), amount: convertToNumber(e.target.value) })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtPaymentMode']?.focus();
                                    }
                                }}
                            />

                            <SelectInputBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='PaymentMode'
                                inputrefs={inputrefs}
                                id='txtPaymentMode'
                                required
                                value={formData.paymentMode}
                                onChange={(e) => setFormData({
                                    ...formData, paymentMode: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        if (formData.paymentMode === "CREDIT") {
                                            inputrefs.current['txtPartyName']?.focus();
                                        }
                                        else if (formData.paymentMode === "ONLINE") {
                                            inputrefs.current['txtTransactionNo']?.focus();
                                        }
                                        else {
                                            inputrefs.current['chkPaidByDriver']?.focus();
                                        }
                                    }
                                }}
                            >
                                <option value=''>{` - ${FindTranslatedKey('Select')} -`}</option>
                                {GetPaymentType?.data?.dataList?.map((item, index) => (
                                    <option key={item?.name + index} value={item?.name}>
                                        {FindTranslatedKey(item?.name)}
                                    </option>))}

                            </SelectInputBox>

                            {formData.paymentMode === "CREDIT" && <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Party Name'
                                placeholder='Party Name'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtPartyName'
                                value={formData.partyName}

                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, partyName: newInputValue })
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {


                                        inputrefs.current['chkPaidByDriver']?.focus();

                                    }
                                }}

                                autocompleteType='GetPartyName'
                            />}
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
                                divclassname='col-md-3 col-sm-6 mb-3 '
                                label='Paid By Driver'
                                inputrefs={inputrefs}
                                id='chkPaidByDriver'
                                checked={formData.paidByDriver}
                                onChange={(e) => setFormData({ ...formData, paidByDriver: e.target.checked })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['chkBillToClient']?.focus() };
                                }}
                            />



                            <Switch
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Bill To Client'
                                required={true}
                                inputrefs={inputrefs}
                                id='chkBillToClient'
                                checked={formData.billToClient}

                                onChange={(e) =>
                                    setFormData({ ...formData, billToClient: e.target.checked })
                                }
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtRemarks']?.focus();
                                    }
                                }}

                            />
                            {formData.billToClient === true &&
                                <InputBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Bill To Client Amount'
                                placeholder='BilltoClientAmount'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtClientAmount'
                                disabled
                                value={formatINR(formData.billtoClientAmount)}
                                maxLength='10'
                                onFocus={e => e.target.select()}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                     inputrefs.current['txtRemarks']?.focus();
                                    }
                                }}
                            />

                            }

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
                                Export={isShow?true:false }
                                inputrefs={inputrefs}
                                handleSubmit={handleSubmit}
                                handleExport={async () => {
                                    await dispatch(setSubLoading(true))
                                    await handleDownloadExcel('/api/Master/ShowTripExpense', filterData, 'TripExpense')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>


                </div>

            </div>
            {isShow && <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'TripExpense'}
                loading={loading}
                handleFilter={() => {
                    getTripExpenseData()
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
            />}

        </>
    )
}
export default TripExpense;