import { useEffect, useRef, useState } from "react";
import { FileUploader } from "react-drag-drop-files";
import { ColorRing } from 'react-loader-spinner';
import { useDispatch } from "react-redux";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { ApiCall, FileUploadChild, FindTranslatedKey, convertToNumber, convertTwoDecimalsOnValue, deleteData, handleDateChange } from "../../CommonComponents/CustomHooks";
import { CommonApiData, getFileNameAndExtension, initializeFilterData } from "../../CommonComponents/EnvConfig";
import { AutoCompleteBoxNew, DateBox, InputBox, SelectInputBox, TextAreaBox } from "../../CommonComponents/InputBox";
import { Table } from "../../CommonComponents/Table";
import { setSubLoading } from "../../Redux/Services/AuthSlice";

import Pagination from '@mui/material/Pagination';

const VendorVehicleContract = ({ menuText }) => {
    const dispatch = useDispatch();
    const inputrefs = useRef([]);

    // INITIAL STATES
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    let [VehicleDataArr, setVehicleDataArr] = useState([]);
    const [GridLoading, setGridLoading] = useState(false);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [subDatafilterData, setSubDataFilterData] = useState(initializeFilterData);
    const [currentPageNoVehicleDetails, setCurrentPageNoVehicleDetails] = useState(1);
    const [serchingData, setSerchingData] = useState([]);

    const [formData, setFormData] = useState({
        vContractID: "",
        vRateDetailID:"",
        vendor: "",
        billingCycle: "",
        creditDays: "",
        contractDate: "",
        effectiveDate: "",
        validUpto: "",
        contractAttachment: "",
        contractAttachmentExt: "",
        contractAttachmentFileName: "",
        remarks: "",
    })
    const [vehicleFormData, setVehicleFormData] = useState({
        vehicleNo: "",
        vehicleType: "",
        bodyType: "",
        loadCapacity: "",
        fuelType: "",
        vehicleCategory: "",
        basisOn: "",
        stateEntryTax: "",
        monthlyAmt: "",
        monthlyKM: "",
        availabilityDays: "",
        rateKM: "",
        thereAfterPerKMRate: "",
        perDayRunKM: "",
        perDayCost: "",
        route: "",
        routeKM: "",
        isTollCharge: false,
        isParkingCharge: false,
        isFuelCharge: false,
        isDriverCostCharge: false,
        isOtherCharge: false,
        isDetentionCharge: false,
    })
    const [showGridSection, setShowGridSection] = useState(true)

    const countNo = Math.ceil((parseInt(VehicleDataArr?.TotalRecord) / parseInt(VehicleDataArr?.PageSize))) ? Math.ceil((parseInt(VehicleDataArr?.TotalRecord) / parseInt(VehicleDataArr?.PageSize))) : 1;
    //const DeleteConfirmation = (item) => {
    //    Swal.fire({
    //        title: 'Are you sure?',
    //        text: "Do you want to delete this Vehicle?",
    //        icon: 'warning',
    //        showCancelButton: true,
    //        confirmButtonColor: '#d33',
    //        cancelButtonColor: '#6c757d',
    //        confirmButtonText: 'Yes, delete it!',
    //        cancelButtonText: 'No'
    //    }).then((result) => {
    //        if (result.isConfirmed) {
    //            DeleteVehicle(item);
    //        }
    //    });
    //};

    // HANDLE CLEAR
    const handleClear = () => {
        //setFormData({
        //    VRateDetailID: "",
        //    VContractID:"",
        //    vendor: "",
        //    billingCycle: "",
        //    creditDays: "",
        //    contractDate: "",
        //    effectiveDate: "",
        //    validUpto: "",
        //    contactAttachment: "",
        //    contactAttachmentExt: "",
        //    contactAttachmentFileName: "",
        //    remarks: "",
        //});
        setVehicleFormData({
            vehicleNo: "",
            vehicleType: "",
            bodyType: "",
            loadCapacity: "",
            fuelType: "",
            vehicleCategory: "",
            basisOn: "",
            stateEntryTax: "",
            monthlyAmt: "",
            monthlyKM: "",
            availabilityDays: "",
            rateKM: "",
            thereAfterPerKMRate: "",
            perDayRunKM: "",
            perDayCost: "",
            route: "",
            routeKM: "",
            isTollCharge: false,
            isParkingCharge: false,
            isFuelCharge: false,
            isDriverCostCharge: false,
            isOtherCharge: false,
            isDetentionCharge: false,
        })
        filterData.SearchText = '';
    };

    // HANDLE SUBMIT
    const handleSubmit = async () => {
        const payload = {
            ...formData,
            ...vehicleFormData
        }
        await dispatch(setSubLoading(true));

        let data = await ApiCall('/api/Vehicle/InsertUpdateVendorAttachedFixed', payload);
        await dispatch(setSubLoading(false));
       
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
        ShowVendorContractAttachedFixedDetails(formData.vContractID, 1)
    };

    // GET MAIN GRID DATA
    const getMainGridData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Vehicle/ShowVendorContract', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
    };
    const EditVehicleDetails = async (item) => {
        await dispatch(setSubLoading(true))
        setShowGridSection(false)
        let editData = await ApiCall('/api/Vehicle/EditVendorAttachedFixed', { VRateDetailID: item.VRateDetailID, VContractID: item.VContractID })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        } else {
            let record = editData.data
            console.log("the record is", record);
           
            setVehicleFormData(
                (pre) => ({
                    ...pre,
                    vehicleNo: record.vehicleNo,
                    vehicleType: record.vehicleType,
                    bodyType: record.bodyType,
                    loadCapacity: record.loadCapacity,
                    fuelType: record.fuelType,
                    vehicleCategory: record.vehicleCategory,
                    basisOn: record.basisOn,
                    stateEntryTax: record.stateEntryTax,
                    monthlyAmt: record.monthlyAmt,
                    monthlyKM: record.monthlyKM,
                    availabilityDays: record.availabilityDays,
                    rateKM: record.rateKM,
                    thereAfterPerKMRate: record.thereAfterPerKMRate,
                    perDayRunKM: record.perDayRunKM,
                    perDayCost: record.perDayCost,
                    route: record.route,
                    routeKM: record.routeKM,
                    isTollCharge: record.isTollCharge,
                    isParkingCharge: record.isParkingCharge,
                    isFuelCharge: record.isFuelCharge,
                    isDriverCostCharge: record.isDriverCostCharge,
                    isOtherCharge: record.isOtherCharge,
                    isDetentionCharge: record.isDetentionCharge,
                }))
            setFormData((prev) => ({
                ...prev,
                vContractID: record.vContractID,
                vRateDetailID: record.vRateDetailID
            }))
            ShowVendorContractAttachedFixedDetails(record.vContractID, 1)
        }
    }
   
    const DeleteVehicle = async (item) => {
        await dispatch(setSubLoading(true))
       await deleteData('/api/Vehicle/DeleteVendorAttachedFixed', { VRateDetailID: item.VRateDetailID, VContractID: item.VContractID }, getMainGridData, handleClear, '', inputrefs)
        getMainGridData()
        ShowVendorContractAttachedFixedDetails(formData.vContractID, 1)
        await dispatch(setSubLoading(false))
    };
 

    // GET VEHICLE NO DETAILS
    const getDetailsByVehicleNo = async (vehicleNo) => {
        let payload = {
            VehicleNo: vehicleNo ? vehicleNo : formData.vehicleNo
        }
        setLoading(true)
        let data = await ApiCall('/api/Vehicle/GetVehicleDetailsMaster', payload)
        setVehicleFormData((prev) => ({
            ...prev,
            bodyType: data.bodyType,
            fuelType: data.fuelType,
            vehicleType: data.vehicleType,
            vehicleCategory: data.vehicleCategory,
            loadCapacity: data.loadCapacity
        }));
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
    };

    // GET ROUTE DETAILS
    const getDetailsByRoute = async (route) => {

        let payload = {
            RouteCode: route ? route : vehicleFormData.route
        }
        setLoading(true)
        let data = await ApiCall('/api/Vehicle/GetRouteKM', payload)
        setVehicleFormData((prev) => ({
            ...prev,
            routeKM: data.totalKM,
        }));
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
    };

    // GET Attatched  MAIN GRID DATA
    const ShowVendorContractAttachedFixedDetails = async (vContractID, CurrentPage) => {
        let PageIndex = 1
        if (CurrentPage !== undefined && typeof (CurrentPage) !== "object") {
            PageIndex = CurrentPage;
            setCurrentPageNoVehicleDetails(CurrentPage);
        }
        else {
            setCurrentPageNoVehicleDetails(1);
        }
        let GetData = {

            "PageIndex": PageIndex.toString(),
            "Type": "S",
            VContractID: vContractID ? vContractID : formData.vContractID,
            ...subDatafilterData
        }
        setGridLoading(true)
        
        let data = await ApiCall('/api/Vehicle/ShowVendorContractAttachedFixed ', GetData)
        if (data.Status === "SUCCESS") {
            setVehicleDataArr(data)
            setGridLoading(false)
        } else {
            setVehicleDataArr([])
            setGridLoading(false)
        }
       
    }

    const commonData = CommonApiData();
    let RequestData = {
        "authToken": commonData.AuthToken,
        "loginToken": commonData.LoginToken,
        "userCode": commonData.UserCode,
        "PageName": "ContractAttachedFixed"
    };
    // HANDLE EDIT
    const handleEdit = async (Vendor) => {
        await dispatch(setSubLoading(true))
        setShowGridSection(false)
        let editData = await ApiCall('/api/Vehicle/FillVendorContract', { vendor: Vendor })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        } else {
            let record = editData.data
            setFormData((pre) => ({
                ...pre,
                vContractID: record.vContractID,
                vendor: record.vendor,
                billingCycle: record.billingCycle,
                creditDays: record.creditDays,
                contractDate: record.contractDate,
                effectiveDate: record.contractWEFDate,
                validUpto: record.contractValidUpTo,
               
                contractAttachment: record.attachCopy,
                contractAttachmentExt: record.attachCopyExt,
                contractAttachmentFileName: record.attachCopyName,
            }))
            ShowVendorContractAttachedFixedDetails(record.vContractID, 1)
        }
    }

   

    // HANDLE DELETE
    const handleDelete = async (Vendor) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Vehicle/DeleteVendorContract', { VendorCode: Vendor }, getMainGridData, handleClear, '', inputrefs)
        await dispatch(setSubLoading(false))
    };

    //useEffect(() => {

    //    serching();
    //}, []);

    // HANDLE PAGINATION CHANGE
    const handleChange1 = (event, value) => {
        getMainGridData(value);
    }

    const handleFilterData = (event, value) => {
        ShowVendorContractAttachedFixedDetails(formData.vContractID, value);
    };

    const handleChange = (event, value) => {
        ShowVendorContractAttachedFixedDetails(formData.vContractID, value);
    };

    useEffect(() => {
        getMainGridData();
    }, [sortConfig])


    useEffect(() => {
        inputrefs.current['txtVendor'].focus();
        document.title = 'Vendor Vehicle Contract'
    }, [])

    return (
        <>
            {showGridSection ?
                <>
                    <div className='main-card card' >
                        <div className='card-header mb-1'>
                            <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Vendor Vehicle Contract')}</h6>
                        </div>
                        <div className='card-body'>
                            <div className='row' >
                                <AutoCompleteBoxNew
                                    divclassname='col-md-2 col-sm-6 mb-2'
                                    label='Vendor'
                                    placeholder='Vendor'
                                    inputrefs={inputrefs}
                                    id='txtVendor'
                                    value={formData.vendor}
                                    maxLength='50'
                                    onChange={
                                        (event, newInputValue) => {
                                            newInputValue = newInputValue || '';
                                            if (event.type !== 'keydown') {
                                                setFormData({ ...formData, vendor: newInputValue })
                                            }
                                        }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['btnNext'].focus();
                                        }
                                    }}
                                    autocompleteType='GetVendor'
                                    required
                                />

                                <div className="col-md-2 col-sm-6">
                                    <button
                                        type="button"
                                        id='btnNext'
                                        ref={ref => (inputrefs.current['btnNext'] = ref)}
                                        onClick={() => {
                                            if (formData.vendor) {
                                                setShowGridSection(false);
                                            }
                                           

                                            if (formData.vContractID) {
                                                ShowVendorContractAttachedFixedDetails(formData.vContractID, 1);
                                            }
                                        }}
                                        className="btn btn-rounded btn-success mt-3">
                                        Next
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Table
                        PageName={'Vendor Vehicle Contract'}
                        loading={loading}

                        filterData={filterData}
                        tableData={result}
                        setFilterData={setFilterData}
                        currentPageNo={currentPageNo}
                        handleFilter={() => {
                            getMainGridData()
                            setFilterData({
                                ...filterData,
                            })
                        }}
                        handleEdit={handleEdit}
                        handleDelete={handleDelete}
                        sortConfig={sortConfig}
                        handleChange1={handleChange1}
                    />
                </>
                :
                <>

                    <div className='main-card card' >
                        <div className='card-header mb-1'>
                            <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Vendor Vehicle Contract')}</h6>
                        </div>
                        <div className='card-body'>
                            <div className='row' >
                                <AutoCompleteBoxNew
                                    divclassname='col-md-2 col-sm-6 mb-2'
                                    label='Vendor'
                                    placeholder='Vendor'
                                    inputrefs={inputrefs}
                                    id='txtVendor'
                                    value={formData.vendor}
                                    maxLength='50'
                                    onChange={
                                        (event, newInputValue) => {
                                            newInputValue = newInputValue || '';
                                            if (event.type !== 'keydown') {
                                                setFormData({ ...formData, vendor: newInputValue })
                                            }
                                        }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txttripType'].focus();
                                        }
                                    }}
                                    autocompleteType='GetVendor'
                                    required
                                    disabled
                                />
                            </div>

                            <div className='px-2'>
                                <div className='row card-box-shadow light-blue-top-border rounded pb-1 mt-2' >

                                    <SelectInputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='BillingCycle'
                                        inputrefs={inputrefs}
                                        id='txtBillingCycle'
                                        required
                                        value={formData.billingCycle}
                                        onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtCreditDays'].focus();
                                            }
                                        }}
                                    >
                                        <option value=''>- Select -</option>
                                        <option value="Weekly">Weekly</option>
                                        <option value="Fortnightly">Fortnightly</option>
                                        <option value="Monthly">Monthly</option>
                                    </SelectInputBox>

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Credit Days'
                                        inputrefs={inputrefs}
                                        id='txtCreditDays'
                                        value={formData.creditDays}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                creditDays: convertToNumber(e.target.value)
                                            })
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtContractDate'].focus();
                                            }
                                        }}
                                        required
                                    />

                                    <DateBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Contract Date'
                                        inputrefs={inputrefs}
                                        id='txtContractDate'
                                        selected={formData.contractDate}
                                        onChange={(e) =>
                                            handleDateChange(e, setFormData, formData, 'contractDate')
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtEffectiveDate'].focus();
                                            }
                                        }}
                                        required
                                    />

                                    <DateBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Effective Date'
                                        inputrefs={inputrefs}
                                        id='txtEffectiveDate'
                                        selected={formData.effectiveDate}
                                        onChange={(e) =>
                                            handleDateChange(e, setFormData, formData, 'effectiveDate')
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtValidUpto'].focus();
                                            }
                                        }}
                                        required
                                    />

                                    <DateBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Valid Upto'
                                        inputrefs={inputrefs}
                                        id='txtValidUpto'
                                        selected={formData.validUpto}
                                        onChange={(e) =>
                                            handleDateChange(e, setFormData, formData, 'validUpto')
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtRemarks'].focus();
                                            }
                                        }}
                                        required
                                    />

                                    <div
                                        className={`col-md-3 mb-1`}
                                        ref={ref => (inputrefs.current['txtContractCopy'] = ref)}  >
                                        <label className="form-label">Contract Copy</label>
                                        <FileUploader
                                            classes='file-uploader'
                                            label='Contract Copy'
                                            handleChange={(file) => {
                                                if (Number(file.size) > Number(6144 * 1024)) {
                                                    NotificationSound('ERROR', 'File should be less than or equal to 6 MB!')
                                                } else {
                                                    let fileData = getFileNameAndExtension(file.name);
                                                    if (file) {
                                                        const reader = new FileReader();
                                                        reader.readAsDataURL(file);
                                                        reader.onload = () => {
                                                            let logo = (reader.result).split(',')[1]
                                                            setFormData({
                                                                ...formData,
                                                                contractAttachment: logo,
                                                                contractAttachmentExt: fileData.extension,
                                                                contractAttachmentFileName: fileData.name
                                                            });
                                                        };
                                                    }
                                                }
                                            }}
                                            name="file" types={["JPG", "PNG", "PDF", "JPEG"]}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    inputrefs.current['txtRemarks'].focus()
                                                };
                                            }}
                                            children={<FileUploadChild label='' message={formData.contractAttachmentFileName + '.' + formData.contractAttachmentExt} types={["JPG", "PNG", "PDF", "JPEG"]} />}
                                        />
                                    </div>

                                    <TextAreaBox
                                        label='Remarks'
                                        rows='1'
                                        inputrefs={inputrefs}
                                        divclassname='col-md-3'
                                        id={`txtRemarks`}
                                        value={formData.remarks}
                                        onChange={(e) => { setFormData({ ...formData, remarks: e.target.value }) }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current[`txtVehicleNo`].focus()
                                            }
                                        }}
                                        maxLength="500"
                                    />
                                </div>

                                <div className='row card-box-shadow light-green-top-border rounded mt-2' >

                                    <AutoCompleteBoxNew
                                        divclassname='col-md-2 col-sm-6 mb-3'
                                        label='Vehicle Number'
                                        placeholder='Vehicle Number'
                                        inputrefs={inputrefs}
                                        id='txtVehicleNo'
                                        value={vehicleFormData.vehicleNo}
                                        maxLength='50'
                                        onChange={
                                            (event, newInputValue) => {
                                                newInputValue = newInputValue || '';
                                                if (event.type !== 'keydown') {
                                                    setVehicleFormData({
                                                        ...vehicleFormData,
                                                        vehicleNo: newInputValue,
                                                        vehicleType: "",
                                                        bodyType: "",
                                                        loadCapacity: "",
                                                        fuelType: "",
                                                        vehicleCategory: "",
                                                        basisOn: "",
                                                        stateEntryTax: "",
                                                        monthlyAmt: "",
                                                        monthlyKM: "",
                                                        availabilityDays: "",
                                                        rateKM: "",
                                                        thereAfterPerKMRate: "",
                                                        perDayRunKM: "",
                                                        perDayCost: "",
                                                        route: "",
                                                        routeKM: "",
                                                        isTollCharge: false,
                                                        isParkingCharge: false,
                                                        isFuelCharge: false,
                                                        isDriverCostCharge: false,
                                                        isOtherCharge: false,
                                                        isDetentionCharge: false,
                                                    })
                                                }
                                            }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtBasisOn'].focus();
                                            }
                                        }}
                                        contextKey={formData.vendor}
                                        autocompleteType='GetVehicleNo'
                                        onBlur={() => getDetailsByVehicleNo(vehicleFormData.vehicleNo)}
                                        required
                                    />

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Vehicle Type'
                                        inputrefs={inputrefs}
                                        id='txtVehicleType'
                                        value={vehicleFormData.vehicleType}
                                        disabled
                                        readOnly
                                    />

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Body Type'
                                        inputrefs={inputrefs}
                                        id='txtBodyType'
                                        value={vehicleFormData.bodyType}
                                        disabled
                                        readOnly
                                    />

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Load Capacity'
                                        inputrefs={inputrefs}
                                        id='txtLoadCapacity'
                                        value={vehicleFormData.loadCapacity}
                                        disabled
                                        readOnly
                                    />

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Vehicle Category'
                                        inputrefs={inputrefs}
                                        id='txtVehicleCategory'
                                        value={vehicleFormData.vehicleCategory}
                                        disabled
                                        readOnly
                                    />

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Fuel Type'
                                        inputrefs={inputrefs}
                                        id='txtFuelType'
                                        value={vehicleFormData.fuelType}
                                        disabled
                                        readOnly
                                    />

                                    <SelectInputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Basis On'
                                        inputrefs={inputrefs}
                                        id='txtBasisOn'
                                        required
                                        value={vehicleFormData.basisOn}
                                        onChange={(e) =>
                                            setVehicleFormData({
                                                ...vehicleFormData,
                                                basisOn: e.target.value,
                                                stateEntryTax: "",
                                                monthlyAmt: "",
                                                perDayCost: "",
                                                rateKM: "",
                                                monthlyKM: "",
                                                perDayRunKM: "",
                                                availabilityDays: "",
                                                thereAfterPerKMRate: "",
                                                route: "",
                                                routeKM: ""
                                            })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                vehicleFormData.basisOn === 'Route' ?
                                                    inputrefs.current['txtRoute'].focus() :
                                                    vehicleFormData.basisOn === 'Per Km' ?
                                                        inputrefs.current['txtAvailabilityDays'].focus() :
                                                        inputrefs.current['txtStateEntryTax'].focus()

                                            }
                                        }}
                                    >
                                        <option value=''> -- Select -- </option>
                                        <option value='Monthly' >Monthly</option>
                                        <option value='Per Km'>Per Km</option>
                                        <option value='Route'>Route</option>
                                    </SelectInputBox>

                                    {vehicleFormData.basisOn !== 'Route' && <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='State Entry Tax (+)'
                                        inputrefs={inputrefs}
                                        id='txtStateEntryTax'
                                        value={vehicleFormData.stateEntryTax}
                                        onChange={(e) => {
                                            let totalMonthlyAmt = vehicleFormData.monthlyAmt ? Number(vehicleFormData.monthlyAmt) : 0;
                                            setVehicleFormData(prev => ({
                                                ...prev,
                                                stateEntryTax: convertTwoDecimalsOnValue(e.target.value),
                                                perDayCost: (Number(totalMonthlyAmt) / 30)?.toFixed(2)?.toString() || '',
                                                rateKM: vehicleFormData.monthlyKM && Number(vehicleFormData.monthlyKM > 0) ? (Number(totalMonthlyAmt) / Number(vehicleFormData.monthlyKM))?.toFixed(2)?.toString() : ''
                                            }))
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtMonthlyAmt'].focus();
                                            }
                                        }}
                                        required={vehicleFormData.basisOn !== 'Per Km'}
                                        disabled={vehicleFormData.basisOn === 'Per Km'}
                                    />}

                                    {vehicleFormData.basisOn === 'Route' &&
                                        <>
                                            <AutoCompleteBoxNew
                                                divclassname='col'
                                                label='Route'
                                                value={vehicleFormData.route ? vehicleFormData.route : ''}
                                                onChange={
                                                    (event, newInputValue) => {
                                                        newInputValue = newInputValue || ''
                                                        if (event.type !== 'keydown') {
                                                            setVehicleFormData({ ...vehicleFormData, route: newInputValue })
                                                        }
                                                    }}
                                                autocompleteType='GetRoute'
                                                contextKey={formData.vendor}
                                                maxLength='100'
                                                inputrefs={inputrefs}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        inputrefs.current[`txtMonthlyAmt`].focus()
                                                    }
                                                }}
                                                id={`txtRoute`}
                                                onBlur={() => getDetailsByRoute(vehicleFormData.route)}
                                                required
                                            />

                                            <InputBox
                                                divclassname={'col mb-1'}
                                                type='text'
                                                label='Route KM'
                                                inputrefs={inputrefs}
                                                id={`txtRouteKM`}
                                                maxLength='10'
                                                value={vehicleFormData.routeKM}

                                                disabled
                                                readOnly

                                            />
                                        </>
                                    }

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label={vehicleFormData.basisOn === 'Route' ? 'Fixed Amt.' : 'Monthly Amt.'}
                                        inputrefs={inputrefs}
                                        id='txtMonthlyAmt'
                                        value={vehicleFormData.monthlyAmt}
                                        onChange={(e) =>
                                            setVehicleFormData({
                                                ...vehicleFormData,
                                                monthlyAmt: convertTwoDecimalsOnValue(e.target.value)
                                            })
                                        }
                                        onBlur={() => {
                                            let totalMonthlyAmt = vehicleFormData.monthlyAmt ? Number(vehicleFormData.monthlyAmt) : 0;
                                            let totalAvailabilityDays = vehicleFormData.availabilityDays ? Number(vehicleFormData.availabilityDays) : 0;
                                            let routeKM = vehicleFormData.routeKM ? Number(vehicleFormData.routeKM) : 0;
                                            setVehicleFormData(prev => ({
                                                ...prev,
                                                perDayCost: vehicleFormData?.basisOn?.toUpperCase() === 'ROUTE' ? '0' : Number(totalMonthlyAmt) > 0 && Number(totalAvailabilityDays) > 0 ? (Number(totalMonthlyAmt) / Number(totalAvailabilityDays || 0))?.toFixed(2)?.toString() : '',
                                                rateKM: vehicleFormData?.basisOn?.toUpperCase() === 'ROUTE' ? routeKM && Number(routeKM) > 0 ? Number(Number(totalMonthlyAmt) / Number(routeKM))?.toFixed(3)?.toString(2) : '' : vehicleFormData.monthlyKM && Number(vehicleFormData.monthlyKM > 0) ? (Number(totalMonthlyAmt) / Number(vehicleFormData.monthlyKM))?.toFixed(3)?.toString() : ''
                                            }))
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                vehicleFormData.basisOn !== 'Route' ?
                                                    inputrefs.current['txtMonthlyKM'].focus() :
                                                    inputrefs.current['txtIsTollCharge'].focus()
                                            }
                                        }}
                                        required={vehicleFormData.basisOn !== 'Per Km'}
                                        disabled={vehicleFormData.basisOn === 'Per Km'}
                                    />

                                    {vehicleFormData.basisOn !== 'Route' &&
                                        <>
                                            <InputBox
                                                divclassname='col-md-2 col-sm-4 mb-3'
                                                label='Monthly KM'
                                                inputrefs={inputrefs}
                                                id='txtMonthlyKM'
                                                value={vehicleFormData.monthlyKM}
                                                onChange={(e) =>
                                                    setVehicleFormData({
                                                        ...vehicleFormData,
                                                        monthlyKM: convertTwoDecimalsOnValue(e.target.value)
                                                    })
                                                }
                                                onBlur={() => {
                                                    let totalMonthlyAmt = vehicleFormData.monthlyAmt ? Number(vehicleFormData.monthlyAmt) : 0;
                                                    let totalAvailabilityDays = vehicleFormData.availabilityDays ? Number(vehicleFormData.availabilityDays) : 0;
                                                    setVehicleFormData(prev => ({
                                                        ...prev,
                                                        perDayRunKM: vehicleFormData.monthlyKM && Number(vehicleFormData.monthlyKM > 0) && Number(totalAvailabilityDays) > 0 ? (Number(vehicleFormData.monthlyKM) / Number(totalAvailabilityDays || 0))?.toFixed(2)?.toString() : '',
                                                        perDayCost: Number(totalAvailabilityDays) > 0 ? (Number(totalMonthlyAmt) / Number(totalAvailabilityDays || 0))?.toFixed(2)?.toString() : '',
                                                        rateKM: vehicleFormData.monthlyKM && Number(vehicleFormData.monthlyKM > 0) ? (Number(totalMonthlyAmt) / Number(vehicleFormData.monthlyKM))?.toFixed(3)?.toString() : ''
                                                    }))
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        inputrefs.current['txtAvailabilityDays'].focus();
                                                    }
                                                }}
                                                required={vehicleFormData.basisOn !== 'Per Km'}
                                                disabled={vehicleFormData.basisOn === 'Per Km'}
                                            />

                                            <InputBox
                                                divclassname='col-md-2 col-sm-4 mb-3'
                                                label='Availability Days'
                                                inputrefs={inputrefs}
                                                id='txtAvailabilityDays'
                                                value={vehicleFormData.availabilityDays}
                                                onChange={(e) =>
                                                    setVehicleFormData({
                                                        ...vehicleFormData,
                                                        availabilityDays: convertTwoDecimalsOnValue(e.target.value)
                                                    })
                                                }
                                                onBlur={() => {
                                                    let totalMonthlyAmt = vehicleFormData.monthlyAmt ? Number(vehicleFormData.monthlyAmt) : 0;
                                                    let totalAvailabilityDays = vehicleFormData.availabilityDays ? Number(vehicleFormData.availabilityDays) : 0;

                                                    setVehicleFormData(prev => ({
                                                        ...prev,
                                                        perDayRunKM: vehicleFormData.monthlyKM && Number(vehicleFormData.monthlyKM) > 0 && Number(totalAvailabilityDays) > 0 ? (Number(vehicleFormData.monthlyKM) / Number(totalAvailabilityDays || 0))?.toFixed(2)?.toString() : '',
                                                        perDayCost: Number(totalAvailabilityDays) > 0 && Number(totalMonthlyAmt) > 0 ? (Number(totalMonthlyAmt) / Number(totalAvailabilityDays || 0))?.toFixed(2)?.toString() : '',
                                                        rateKM: vehicleFormData.monthlyKM && Number(vehicleFormData.monthlyKM > 0) ? (Number(totalMonthlyAmt) / Number(vehicleFormData.monthlyKM))?.toFixed(2)?.toString() : ''
                                                    }))
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        vehicleFormData.basisOn === 'Per Km' ?
                                                            inputrefs.current['txtRateKM'].focus() :
                                                            inputrefs.current['txtThereAfterPerKMRate'].focus()
                                                    }
                                                }}
                                                required
                                            />
                                        </>
                                    }

                                    <InputBox
                                        divclassname='col-md-2 col-sm-4 mb-3'
                                        label='Rate/KM'
                                        inputrefs={inputrefs}
                                        id='txtRateKM'
                                        value={vehicleFormData.rateKM}
                                        onChange={(e) =>
                                            setVehicleFormData({
                                                ...vehicleFormData,
                                                rateKM: convertTwoDecimalsOnValue(e.target.value)
                                            })
                                        }
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtIsTollCharge'].focus();
                                            }
                                        }}
                                        required={vehicleFormData.basisOn === 'Per Km'}
                                        disabled={vehicleFormData.basisOn !== 'Per Km'}
                                    />

                                    {vehicleFormData.basisOn !== 'Route' &&
                                        <>
                                            <InputBox
                                                divclassname='col-md-2 col-sm-4 mb-3'
                                                label='There After Rate/Km'
                                                inputrefs={inputrefs}
                                                id='txtThereAfterPerKMRate'
                                                value={vehicleFormData.thereAfterPerKMRate}
                                                onChange={(e) =>
                                                    setVehicleFormData({
                                                        ...vehicleFormData,
                                                        thereAfterPerKMRate: convertTwoDecimalsOnValue(e.target.value)
                                                    })
                                                }
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        inputrefs.current['txtIsTollCharge'].focus();
                                                    }
                                                }}
                                                required={vehicleFormData.basisOn !== 'Per Km'}
                                                disabled={vehicleFormData.basisOn === 'Per Km'}
                                            />

                                            <InputBox
                                                divclassname='col-md-2 col-sm-4 mb-3'
                                                label='Per Day Run Km'
                                                inputrefs={inputrefs}
                                                id='txtPerDayRunKM'
                                                value={vehicleFormData.perDayRunKM}
                                                readOnly
                                                disabled
                                            />

                                            <InputBox
                                                divclassname='col-md-2 col-sm-4 mb-3'
                                                label='Per Day Cost'
                                                inputrefs={inputrefs}
                                                id='txtPerDayCost'
                                                value={vehicleFormData.perDayCost}
                                                readOnly
                                                disabled
                                            />

                                        </>}

                                    <div className='card-body mx-1'>
                                        <div className='row card-box-shadow light-blue-top-border rounded' >

                                            <label className="form-label">Applicable Additional Charge</label>
                                            <div className='d-flex flex-wrap gap-4 additional-charge-container '>
                                                <div className='d-flex gap-2 additional-charge-item'>
                                                    <input
                                                        id={`txtIsTollCharge`}
                                                        className='form-check'
                                                        ref={ref => (inputrefs.current[`txtIsTollCharge`] = ref)}
                                                        type="checkbox"
                                                        checked={vehicleFormData.isTollCharge}
                                                        onChange={(e) => {
                                                            setVehicleFormData({ ...vehicleFormData, isTollCharge: e.target.checked })
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') { inputrefs.current[`txtIsParkingCharge`].focus() };
                                                        }}
                                                    />
                                                    <label className="form-check-label" htmlFor={`txtIsTollCharge`}>
                                                        Toll
                                                    </label>
                                                </div>

                                                <div className='d-flex gap-2 additional-charge-item'>
                                                    <input
                                                        id={`txtIsParkingCharge`}
                                                        className='form-check'
                                                        ref={ref => (inputrefs.current[`txtIsParkingCharge`] = ref)}
                                                        type="checkbox"
                                                        checked={vehicleFormData.isParkingCharge}
                                                        onChange={(e) => {
                                                            setVehicleFormData({ ...vehicleFormData, isParkingCharge: e.target.checked })
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') { inputrefs.current[`txtIsFuelCharge`].focus() };
                                                        }}
                                                    />
                                                    <label className="form-check-label" htmlFor={`txtIsParkingCharge`}>
                                                        Parking
                                                    </label>
                                                </div>

                                                <div className='d-flex gap-2 additional-charge-item'>
                                                    <input
                                                        id={`txtIsFuelCharge`}
                                                        className='form-check'
                                                        ref={ref => (inputrefs.current[`txtIsFuelCharge`] = ref)}
                                                        type="checkbox"
                                                        checked={vehicleFormData.isFuelCharge}
                                                        onChange={(e) => {
                                                            setVehicleFormData({ ...vehicleFormData, isFuelCharge: e.target.checked })
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') { inputrefs.current[`txtIsDriverCostCharge`].focus() };
                                                        }}
                                                    />
                                                    <label className="form-check-label" htmlFor={`txtIsFuelCharge`}>
                                                        Fuel
                                                    </label>
                                                </div>

                                                <div className='d-flex gap-2 additional-charge-item'>
                                                    <input
                                                        id={`txtIsDriverCostCharge`}
                                                        className='form-check'
                                                        ref={ref => (inputrefs.current[`txtIsDriverCostCharge`] = ref)}
                                                        type="checkbox"
                                                        checked={vehicleFormData.isDriverCostCharge}
                                                        onChange={(e) => {
                                                            setVehicleFormData({ ...vehicleFormData, isDriverCostCharge: e.target.checked })
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') { inputrefs.current[`txtIsOtherCharge`].focus() };
                                                        }}
                                                    />
                                                    <label className="form-check-label" htmlFor={`txtIsDriverCostCharge`}>
                                                        Driver Cost
                                                    </label>
                                                </div>

                                                <div className='d-flex gap-2 additional-charge-item'>
                                                    <input
                                                        id={`txtIsOtherCharge`}
                                                        className='form-check'
                                                        ref={ref => (inputrefs.current[`txtIsOtherCharge`] = ref)}
                                                        type="checkbox"
                                                        checked={vehicleFormData.isOtherCharge}
                                                        onChange={(e) => {
                                                            setVehicleFormData({ ...vehicleFormData, isOtherCharge: e.target.checked })
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                inputrefs.current[`txtIsDetentionCharge`].focus()
                                                            };
                                                        }}
                                                    />
                                                    <label className="form-check-label" htmlFor={`txtIsOtherCharge`}>
                                                        Other
                                                    </label>

                                                </div>


                                                <div className='d-flex gap-2 additional-charge-item'>
                                                    <input
                                                        id={`txtIsDetentionCharge`}
                                                        className='form-check'
                                                        ref={ref => (inputrefs.current[`txtIsDetentionCharge`] = ref)}
                                                        type="checkbox"
                                                        checked={vehicleFormData.isDetentionCharge}
                                                        onChange={(e) => {
                                                            setVehicleFormData({ ...vehicleFormData, isDetentionCharge: e.target.checked })
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                inputrefs.current[`btnSubmit`].focus()
                                                            };
                                                        }}
                                                    />
                                                    <label className="form-check-label" htmlFor={`txtIsDetentionCharge`}>
                                                        Detention
                                                    </label>
                                                </div>


                                            </div>

                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className='d-block mt-2 d-md-flex justify-content-between'>
                                <div>
                                    <button type="button"
                                        onClick={() => {
                                            handleClear()
                                            setShowGridSection(true)
                                        }}
                                        className="btn btn-rounded btn-danger"
                                    >
                                        <span className="text-white me-2"><i className="fa-solid fa-arrow-left"></i>
                                        </span>Back
                                    </button>
                                </div>

                                <div className='d-flex gap-2'>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setVehicleFormData({
                                                vehicleNo: "",
                                                vehicleType: "",
                                                bodyType: "",
                                                loadCapacity: "",
                                                fuelType: "",
                                                vehicleCategory: "",
                                                basisOn: "",
                                                stateEntryTax: "",
                                                monthlyAmt: "",
                                                monthlyKM: "",
                                                availabilityDays: "",
                                                rateKM: "",
                                                thereAfterPerKMRate: "",
                                                perDayRunKM: "",
                                                perDayCost: "",
                                                route: "",
                                                routeKM: "",
                                                isTollCharge: false,
                                                isParkingCharge: false,
                                                isFuelCharge: false,
                                                isDriverCostCharge: false,
                                                isOtherCharge: false,
                                                isDetentionCharge: false,
                                            })
                                        }}
                                        className="btn btn-rounded btn-danger"
                                    >
                                        <span className="text-white me-2"><i className="fa-solid fa-arrow-rotate-left"></i>
                                        </span>Reset
                                    </button>

                                    <button
                                        id='btnSubmit'
                                        ref={ref => (inputrefs.current['btnSubmit'] = ref)}
                                        type="button"
                                        onClick={handleSubmit}
                                        className="btn btn-rounded ms-1 text-light btn-primary"
                                    >
                                        <span className=" text-white me-2">
                                            <i className="fa">&#xf0c7;</i>
                                        </span>Save
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                    <div className='mx-1'>
                        <div className='main-card px-2'>
                            <div className='card-header mb-1 border-bottom py-1' style={{ padding: '0px 0px' }}>
                                <div className='row justify-content-between align-items-center'>

                                    <div className='col-md-12'>
                                        {countNo > 1 ?
                                            <Pagination className='pt-2' count={countNo} variant="outlined" page={currentPageNoVehicleDetails} onChange={handleChange} shape="rounded" />
                                            : ''}
                                    </div>
                                    <div className='d-flex justify-content-between mt-1 align-items-center '>
                                        <div className='col-md-4 col-lg-6'>
                                            <h6 className="m-0 p-0">
                                                <span>{`${VehicleDataArr?.TotalRecord !== undefined ? 'Total Records : ' + VehicleDataArr?.TotalRecord :  'No Record Found'}`}</span>
                                            </h6>

                                        </div>
                                        <div className='col-md-8 col-lg-6 d-flex flex-row filters'>
                                            <select
                                                value={subDatafilterData?.SearchFieldValue}
                                                onChange={(e) => setSubDataFilterData({ ...subDatafilterData, SearchFieldValue: e.target.value })}
                                                className="form-select me-2"
                                                aria-label="Default select example">
                                                {Array.isArray(serchingData) ? (
                                                    serchingData?.map((list, i) => (
                                                        <option key={`filterList${i}`} value={list?.valuePart}> {list?.textPart}</option>
                                                    ))
                                                ) : (<></>)}
                                            </select>

                                            <select className="form-select me-2" aria-label="Condition"
                                                value={subDatafilterData?.StartValue}
                                                onChange={(e) => setSubDataFilterData({ ...subDatafilterData, StartValue: e.target.value })}
                                            >
                                                <option value="1">Exactly</option>
                                                <option value="2">Contains</option>
                                                <option value="3">Start With</option>
                                            </select>

                                            <input type="text"
                                                className="form-control search"
                                                placeholder="Search"
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        handleFilterData()
                                                    };
                                                }}
                                                value={subDatafilterData.SearchText}
                                                onChange={(e) => setSubDataFilterData({ ...subDatafilterData, SearchText: e.target.value })}
                                            />

                                            <button
                                                onClick={handleFilterData}
                                                className="btn search-btn me-2"
                                            >
                                                <i className="fa-solid fa-magnifying-glass" />
                                            </button>

                                            {
                                                subDatafilterData?.PageSize ?
                                                    <select className="form-select me-2" aria-label="PageSize" style={{ width: "110px" }}
                                                        value={subDatafilterData?.PageSize ? subDatafilterData?.PageSize : "10"}
                                                        onChange={(e) => setSubDataFilterData({ ...subDatafilterData, PageSize: e.target.value })}
                                                    >
                                                        <option value="10">10</option>
                                                        <option value="50">50</option>
                                                        <option value="100">100</option>
                                                        <option value="200">200</option>
                                                        <option value="500">500</option>
                                                    </select> : <></>
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                {GridLoading ?
                                    <><center>
                                        <ColorRing
                                            visible={true}
                                            height="80"
                                            width="80"
                                            ariaLabel="blocks-loading"
                                            wrapperStyle={{}}
                                            wrapperClass="blocks-wrapper"
                                            colors={['#e15b64', '#f47e60', '#f8b26a', '#abbd81', '#849b87']}
                                        />
                                    </center></> : VehicleDataArr?.Data?.length > 0 && VehicleDataArr.Data.map((item, index) => {
                                        return <div key={index} className='mb-2py-1 mt-2' style={{ "boxShadow": "rgba(101, 155, 242, 0.5) 0px 0px 5px", borderTop: '2px solid brown' }}>
                                            <div className='px-2 py-1 d-flex justify-content-between'>
                                                <h6 style={{ marginBottom: '5px' }}>Vehicle No.: {item.VehicleNo}</h6>
                                                <div className='d-flex gap-2'>
                                                    <span>
                                                        <i
                                                            className="fa-regular fa-pen-to-square text-success me-1"
                                                            style={{ cursor: 'pointer' }}
                                                            onClick={() => EditVehicleDetails( item)}
                                                        ></i>
                                                    </span>

                                                    <span>
                                                        <i
                                                            className="fa-regular fa-trash-can text-danger me-1"
                                                            style={{ cursor: 'pointer' }}
                                                            onClick={() => DeleteVehicle(item)}
                                                        ></i>
                                                    </span>
                                                </div>
                                            </div>
                                            <div className='row mx-1' style={{ "boxShadow": "rgba(101, 155, 242, 0.5) 0px 0px 5px" }} >
                                                <div className='px-1'>
                                                    <div className='row' >

                                                        <AutoCompleteBoxNew
                                                            divclassname='col-md-2 col-sm-6 mb-3'
                                                            label='Vehicle Number'
                                                            placeholder='Vehicle Number'
                                                            inputrefs={inputrefs}
                                                            id='txtVehicleNo'
                                                            value={item.VehicleNo}
                                                            maxLength='50'
                                                            readOnly
                                                            disabled

                                                        />

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='Vehicle Type'
                                                            inputrefs={inputrefs}
                                                            id='txtVehicleType'
                                                            value={item.VehicleType}
                                                            disabled
                                                            readOnly
                                                        />

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='Body Type'
                                                            inputrefs={inputrefs}
                                                            id='txtBodyType'
                                                            value={item.BodyType}
                                                            disabled
                                                            readOnly
                                                        />

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='Load Capacity'
                                                            inputrefs={inputrefs}
                                                            id='txtLoadCapacity'
                                                            value={item.LoadCapacity}
                                                            disabled
                                                            readOnly
                                                        />

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='Vehicle Category'
                                                            inputrefs={inputrefs}
                                                            id='txtVehicleCategory'
                                                            value={item.VehicleCategory}
                                                            disabled
                                                            readOnly
                                                        />

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='Fuel Type'
                                                            inputrefs={inputrefs}
                                                            id='txtFuelType'
                                                            value={item.FuelType}
                                                            disabled
                                                            readOnly
                                                        />

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='Basis On'
                                                            inputrefs={inputrefs}
                                                            id='txtBasisOn'

                                                            value={item.VehicleBasisOn}
                                                            readOnly
                                                            disabled
                                                        />



                                                        {item.VehicleBasisOn !== 'Route' && <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='State Entry Tax (+)'
                                                            inputrefs={inputrefs}
                                                            id='txtStateEntryTax'
                                                            disabled
                                                            value={item.StateEntryTax}
                                                            readOnly


                                                        />}

                                                        {item.VehicleBasisOn === 'Route' &&
                                                            <>
                                                                <AutoCompleteBoxNew
                                                                    divclassname='col'
                                                                    label='Route'
                                                                    value={item.Route ? item.Route : ''}
                                                                    readOnly
                                                                    maxLength='100'
                                                                inputrefs={inputrefs}
                                                                disabled
                                                                    id={`txtRoute`}

                                                                />

                                                                <InputBox
                                                                    divclassname={'col mb-1'}
                                                                    type='text'
                                                                    label='Route KM'
                                                                    inputrefs={inputrefs}
                                                                    id={`txtRouteKM`}
                                                                    maxLength='10'
                                                                    value={item.RouteKM}
                                                                    disabled
                                                                    readOnly
                                                                    placeholder=""
                                                                />
                                                            </>
                                                        }

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label={item.VehicleBasisOn === 'Route' ? 'Fixed Amt.' : 'Monthly Amt.'}
                                                            inputrefs={inputrefs}
                                                            id='txtMonthlyAmt'
                                                            value={item.MonthlyAmt }
                                                            readOnly
                                                            disabled
                                                        />

                                                        {item.VehicleBasisOn !== 'Route' &&
                                                            <>
                                                                <InputBox
                                                                    divclassname='col-md-2 col-sm-4 mb-3'
                                                                    label='Monthly KM'
                                                                    inputrefs={inputrefs}
                                                                    id='txtMonthlyKM'
                                                                value={item.MonthlyKM}
                                                                    readOnly
                                                                    disabled
                                                                />

                                                                <InputBox
                                                                    divclassname='col-md-2 col-sm-4 mb-3'
                                                                    label='Availability Days'
                                                                    inputrefs={inputrefs}
                                                                    id='txtAvailabilityDays'
                                                                value={item.AvailabilityDays}
                                                                    readOnly
                                                                    disabled

                                                                />
                                                            </>
                                                        }

                                                        <InputBox
                                                            divclassname='col-md-2 col-sm-4 mb-3'
                                                            label='Rate/KM'
                                                            inputrefs={inputrefs}
                                                            id='txtRateKM'
                                                            value={item.RateKM}
                                                            readOnly
                                                            disabled
                                                        />

                                                        {item.VehicleBasisOn !== 'Route' &&
                                                            <>
                                                                <InputBox
                                                                    divclassname='col-md-2 col-sm-4 mb-3'
                                                                    label='There After Rate/Km'
                                                                    inputrefs={inputrefs}
                                                                    id='txtThereAfterPerKMRate'
                                                                value={item.ThereAfterPerKMRate}
                                                                    readOnly
                                                                    disabled
                                                                />

                                                                <InputBox
                                                                    divclassname='col-md-2 col-sm-4 mb-3'
                                                                    label='Per Day Run Km'
                                                                    inputrefs={inputrefs}
                                                                    id='txtPerDayRunKM'
                                                                value={item.PerDayRunKM}
                                                                    readOnly
                                                                    disabled
                                                                />

                                                                <InputBox
                                                                    divclassname='col-md-2 col-sm-4 mb-3'
                                                                    label='Per Day Cost'
                                                                    inputrefs={inputrefs}
                                                                    id='txtPerDayCost'
                                                                value={item.PerDayCost}
                                                                    readOnly
                                                                    disabled
                                                                />

                                                            </>}

                                                        <div className='card-body px-2 py-1'>
                                                            <div className='row px-2 ' style={{ "boxShadow": "rgba(101, 155, 242, 0.5) 0px 0px 5px", borderTop: '2px solid lightblue' }} >


                                                                <label className="form-label">Applicable Additional Charge</label>
                                                                <div className='d-flex flex-wrap gap-4 additional-charge-container '>
                                                                    <div className='d-flex gap-2 additional-charge-item'>
                                                                        <input
                                                                            id={`txtIsTollCharge`}
                                                                            className='form-check'
                                                                            ref={ref => (inputrefs.current[`txtIsTollCharge`] = ref)}
                                                                            type="checkbox"
                                                                            checked={item.IsTollCharge === "True"}
                                                                            disabled
                                                                        />
                                                                        <label className="form-check-label" htmlFor={`txtIsTollCharge`}>
                                                                            Toll
                                                                        </label>
                                                                    </div>

                                                                    <div className='d-flex gap-2 additional-charge-item'>
                                                                        <input
                                                                            id={`txtIsParkingCharge`}
                                                                            className='form-check'
                                                                            ref={ref => (inputrefs.current[`txtIsParkingCharge`] = ref)}
                                                                            type="checkbox"
                                                                            checked={item.IsParkingCharge === "True"}
                                                                            disabled
                                                                        />
                                                                        <label className="form-check-label" htmlFor={`txtIsParkingCharge`}>
                                                                            Parking
                                                                        </label>
                                                                    </div>

                                                                    <div className='d-flex gap-2 additional-charge-item'>
                                                                        <input
                                                                            id={`txtIsFuelCharge`}
                                                                            className='form-check'
                                                                            ref={ref => (inputrefs.current[`txtIsFuelCharge`] = ref)}
                                                                            type="checkbox"
                                                                            checked={item.IsFuelCharge === "True"}
                                                                            disabled
                                                                        />
                                                                        <label className="form-check-label" htmlFor={`txtIsFuelCharge`}>
                                                                            Fuel
                                                                        </label>
                                                                    </div>

                                                                    <div className='d-flex gap-2 additional-charge-item'>
                                                                        <input
                                                                            id={`txtIsDriverCostCharge`}
                                                                            className='form-check'
                                                                            ref={ref => (inputrefs.current[`txtIsDriverCostCharge`] = ref)}
                                                                            type="checkbox"
                                                                            checked={item.IsDriverCostCharge === "True"}
                                                                            disabled
                                                                        />
                                                                        <label className="form-check-label" htmlFor={`txtIsDriverCostCharge`}>
                                                                            Driver Cost
                                                                        </label>
                                                                    </div>

                                                                    <div className='d-flex gap-2 additional-charge-item'>
                                                                        <input
                                                                            id={`txtIsOtherCharge`}
                                                                            className='form-check'
                                                                            ref={ref => (inputrefs.current[`txtIsOtherCharge`] = ref)}
                                                                            type="checkbox"
                                                                            checked={item.IsOtherCharge === "True"}
                                                                            disabled
                                                                        />
                                                                        <label className="form-check-label" htmlFor={`txtIsOtherCharge`}>
                                                                            Other
                                                                        </label>

                                                                    </div>


                                                                    <div className='d-flex gap-2 additional-charge-item'>
                                                                        <input
                                                                            id={`txtIsDetentionCharge`}
                                                                            className='form-check'
                                                                            ref={ref => (inputrefs.current[`txtIsDetentionCharge`] = ref)}
                                                                            type="checkbox"
                                                                            checked={item.IsDetention === "True"}
                                                                            disabled
                                                                        />
                                                                        <label className="form-check-label" htmlFor={`txtIsDetentionCharge`}>
                                                                            Detention
                                                                        </label>
                                                                    </div>


                                                                </div>

                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>
                                    })}
                            </div>
                        </div>
                    </div>

                </>

            }
        </>
    )
}

export default VendorVehicleContract;