import { Tab, Tabs } from '@mui/material';
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { ApiCall, convertToNumber, deleteData, initializeFilterData, formatApiDateToSql, FindTranslatedKey } from "../../CommonComponents/CustomHooks";
import Swal from "sweetalert2";
import VehicleBasicDetails from './VehicleBasicDetails';
import PermitCompliance from './PermitCompliance';
import VehicleValidity from './VehicleValidity';
import HypothicationDetails from './HypothicationDetails';
import LeaseDetails from './LeaseDetails';
import TypeDetails from './TypeDetails';
import BatteryDetails from './BatteryDetails';
import AccessoryList from './AccessoryList';
import AdditionalDocuments from './AdditionalDocuments';
import MaintenanceHistory from './MaintenanceHistory';
import CustomizedDialogs from './CustomizedDialogs'
import { NotificationSound, } from '../../CommonComponents/CommonNotification';
import { FormButton } from '../../CommonComponents/InputBox';
import Pagination from '@mui/material/Pagination';
import { ColorRing } from 'react-loader-spinner';
export default function VehicleMaster({ menuText }) {
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const saveNextRef = useRef(null);
    const [open, setOpen] = useState(false);
    const getLabels = (count) => {
        if (count <= 0 || count % 2 !== 0) return [];

        if (count === 2) {
            return ["Left", "Right"];
        }

        const labels = [];
        const perSide = count / 2;

        ["Left", "Right"].forEach(side => {
            for (let i = 0; i < perSide; i++) {
                labels.push(
                    i % 2 === 0
                        ? `${side} L (In)`
                        : `${side} R R (Out)`
                );
            }
        });

        return labels;
    };
    const [value, setValue] = useState("BasicDetail");
    const [draft, setDraft] = useState(true);
    const [vehicleValidityAPICall, setVehicleValidityAPICall] = useState(true);

    //INITIAL VEHICLE MASTER STATE
    const [formData, setFormData] = useState({
        vehicleID: '',
        vehicleCategory: "",
        vehicleOwnerName: '',
        vehicleNumber: '',
        vehicleType: '',
        make: '',
        vehicleModel: '',
        bodyType: '',
        chassisNumber: '',
        engineNumber: '',
        color: '',
        purchaseDate: '',
        purchaseValue: '',
        currentValue: '',
        fuelType: '',
        seatingCapacity: '',
        fuelEfficiency: '',
        loadCapacityInTons: '',
        fuelTankCapacity: '',
        fastTagNo: '',
        FuelCardNo: '',
        gps: false,
        gpsDeviceID: '',
        gpsProvider: '',
        numberOfBatteries: ''
    });
    const [permitCompliance, setPermitCompliance] = useState({
        nationalPermit: false,
        permitNumber: "",
        permitExpiryDate: "",
        roadTaxPaidTill: ""
    });
    const [vehicleDocuments, setVehicleDocuments] = useState([]);
    const [hypotheticalForm, setHypotheticalForm] = useState({
        loanNo: "",
        issuingBank: "",
        downPayment: "",
        loanAmount: "",
        interestRate: "",
        emiAmount: "",
        noOfEmi: "",
        emiStartDate: "",
        emiEndDate: "",
        balloonPayment: ""
    });
    const [leaseDetailsForm, setLeaseDetailsForm] = useState({
        vendor: "",
        leaseDateStart: "",
        leaseTensure: "",
        leaseEndDate: "",
        monthlyRent: "",
        vat: "",
        monthlyRentVAT: "",
        contractReferenceNumber: ""
    });
    const [tyresDetails, setTyresDetails] = useState({
        noofAxles: '',
        minimumNSD: '',
        tyreSize: '',
        axleWiseTyreDetails: [{
            axleName: '',
            noofTyres: '',
            tyreSize: '',
            tyresDetails: []
        }]
    });
    const [batteryDetailsForm, setBatteryDetailsForm] = useState([{
        batteryLocation: '', serialNo: '', make: ''
    }]);
    const [accessoryList, setAccessoryList] = useState([{ itemCode: '', itemQuantity: '' }]);
    const [additionalDocument, setAdditionalDocument] = useState([{ caption: "", additionalDocumentUploadFile: "", fileName: "", fileExt: "" }]);
    // END OF VEHICLE MASTER STATE


    const [isSave, setSave] = useState(false);

    // INITIAL STATES FOR MAIN GRID
    const [result, setResult] = useState([]);
    const [loading, setLoading] = useState(false);
    const [currentPageNo, setCurrentPageNo] = useState(1);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [filterData, setFilterData] = useState(initializeFilterData);

    // INITIAL STATES FOR DRAFT GRID
    const [draftVehicleData, setDraftVehicleData] = useState([])
    const [loadingDraftData, setLoadingDraftData] = useState(false);
    const [draftfilterData, setDraftFilterData] = useState(initializeFilterData);

    // Filter & ADD NEW
    const [isAddNew, setIsAddNew] = useState(false)
    const [IsFilteredUpdated, setIsFilteredUpdated] = useState(false)

    const tabToInputMap = {
        "Permit Compliance": "txtNationalPermit",
        "Vehicle Validity": "txtDocumentNo0",
        "Hypothication details": "txtLoanNo",
        "Lease Details": "txtVendor",
        "Tyres Details": "txtNoOfAxles",
        "Battery Details": "txtNumberofBatteries",
        "Accessory List": "txtItemCode_0",
        "Additional Documents": "txtCaption_0",
    };


    // CUSTOM RESET ALL 
    const handleClearWithSwal = async () => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "All entered data will be cleared.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: FindTranslatedKey("Yes,Clear it!"),
            cancelButtonText: FindTranslatedKey('Cancel'),
            keydownListenerCapture: true,
            stopKeydownPropagation: false,
        });

        if (result.isConfirmed) {
            await handleClear();
            await NotificationSound("SUCCESS", "Vehicle Master Details has been reset successfully.")
        }

    };

    // GET VEHICLE TYPE DOCUMENT
    const handleGetDocName = async () => {
        
        await dispatch(setSubLoading(true));
        let DataDoc = await ApiCall('/api/Vehicle/GetDocumentTypeFields', { PageName: 'VehicleMaster' });
        await dispatch(setSubLoading(false));

        if (["UNAUTHORIZED", "ERROR", "EXPIRED"].includes(DataDoc.status)) {
            await NotificationSound(DataDoc.status, DataDoc.message, DataDoc.focus, inputrefs);
        } else {
            // Map API data into your documents state
            const mappedDocs = DataDoc.data.documentTypeField.map((doc, index) => ({
                documentTypeID: doc.documentTypeID,
                documentType: doc.documentName,
                documentNumber: "",
                issueDate: null,
                expiryDate: null,
                uploadFile: null,
                fileName: "",
                fileExt: "",
                isRequired: doc.isRequired,
                isDocumentNoRequired: doc.isDocumentNoRequired,
                isExpiryDateRequired: doc.isExpiryDateRequired

            }));

            setVehicleDocuments(mappedDocs);
        }
    };

    //CALLING VEHICLE DOCUMENT
    useEffect(() => {
        if (value === 'VehicleValidity'  && vehicleValidityAPICall) {
            handleGetDocName();
            setVehicleValidityAPICall(false);
        }
    }, [value]);


    // HANDLE SUBMIT DRAFT PER TAB VALUE
    const handleSubmit = async (nextValue, isFinalDraft = false) => {
        console.log(value);
        await dispatch(setSubLoading(true));
        let data = await ApiCall(isFinalDraft ? '/api/Vehicle/InsertUpdateVehicleMaster' : '/api/Vehicle/DraftVehicleMaster', {
            ...formData,
            draft: isFinalDraft ? false : draft,
            type: value,
            permitCompliance: [permitCompliance],
            ...hypotheticalForm,
            ...leaseDetailsForm,
            tyresDetails: [tyresDetails],
            batteryDetailsList: batteryDetailsForm,
            accessoryList,
            additionalDocument,
            vehicleDocuments
        });
        await dispatch(setSubLoading(false));

        if (data.status === "SUCCESS") {
            setFormData({
                ...formData,
                vehicleID: data.vehicleID
            })
            setSave(true);
            if (nextValue) setValue(nextValue)
            if (isFinalDraft) {
                setDraft(isFinalDraft)
                await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
            }
        } else {
            await NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
    };

    // HANDLE BACK
    const handleBack = (tabValue) => {
        setValue(tabValue)
    }

    // Reset Form Fields
    const handleResetForm = () => {
        setFormData({
            vehicleID: "",
            vehicleCategory: '',
            vehicleOwnerName: '',
            vehicleNumber: '',
            vehicleType: '',
            make: '',
            vehicleModel: '',
            bodyType: '',
            chassisNumber: '',
            engineNumber: '',
            color: '',
            purchaseDate: '',
            purchaseValue: '',
            currentValue: '',
            fuelType: '',
            seatingCapacity: '',
            fuelEfficiency: '',
            loadCapacityInTons: '',
            fuelTankCapacity: '',
            fastTagNo: '',
            FuelCardNo: '',
            gps: false,
            gpsDeviceID: '',
            gpsProvider: '',
            numberOfBatteries: ''
        });
        setPermitCompliance({
            nationalPermit: false,
            permitNumber: "",
            permitExpiryDate: "",
            roadTaxPaidTill: ""
        })
        setHypotheticalForm({
            loanNo: "",
            issuingBank: "",
            downPayment: "",
            loanAmount: "",
            interestRate: "",
            emiAmount: "",
            noOfEmi: "",
            emiStartDate: "",
            emiEndDate: "",
            balloonPayment: ""
        })
        setLeaseDetailsForm({
            vendor: "",
            leaseDateStart: "",
            leaseTenure: "",
            leaseEndDate: "",
            monthlyRent: "",
            vat: "",
            monthlyRentVat: "",
            contractReferenceNumber: ""
        })
        setTyresDetails({
            noofAxles: '',
            minimumNSD: '',
            tyreSize: '',
            axleWiseTyreDetails: [{
                axleName: '',
                noofTyres: '',
                tyreSize: '',
                tyresDetails: []
            }]
        })
        setBatteryDetailsForm([{ batteryLocation: '', serialNo: '', make: '' }]);
        setAccessoryList([{ itemCode: '', itemQuantity: '' }])
        setAdditionalDocument([{ caption: "", additionalDocumentUploadFile: "", fileName: "", fileExt: "" }])
        setVehicleValidityAPICall(true);
        setValue("BasicDetail");
        setOpen(false);
        setSave(false);
        setIsAddNew(false)
        filterData.SearchText = '';
    }

    // HANDLE CLEAR
    const handleClear = async (resetType = '') => {
        handleResetForm()
        if (resetType === '') setIsFilteredUpdated(true)
    };

    // GET DRAFT VEHICLE dATA
    const getDraftVehicleData = async (CurrentPage) => {
        let PageIndex = 1
        if (CurrentPage !== undefined && typeof (CurrentPage) !== "object") {
            PageIndex = CurrentPage;
            setCurrentPageNo(CurrentPage);
        }
        else {
            setCurrentPageNo(1);
        }
        let GetData = {
            draft,
            ...draftfilterData,
            ...sortConfig,
            "PageIndex": PageIndex.toString(),
            "Type": "S",
        }
        setLoadingDraftData(true);
        let data = await ApiCall('/api/Vehicle/ShowVehicleMaster', GetData);
        setDraftVehicleData(data);
        setLoadingDraftData(false);
    }

    // GET VEHICLE MASTER DATA FOR TABLE
    const getVehicleMainGrid = async (CurrentPage) => {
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
        setLoading(true);
        let data = await ApiCall('/api/Vehicle/ShowVehicleMaster', GetData);
        setResult(data);
        setLoading(false);
    };

    useEffect(() => {
        if (IsFilteredUpdated) {
            getVehicleMainGrid()
            setIsFilteredUpdated(false)
        }
    }, [IsFilteredUpdated]) // Call Vehicle Main GRID Data

    const handleSorting = (SortColumn) => {
        let SortOrder = 'ASC';
        if (sortConfig.SortColumn === SortColumn && sortConfig.SortOrder === 'ASC') SortOrder = 'DESC';
        setSortConfig({ SortColumn, SortOrder });
    };

    // BASIC DETAILS MAPPING FOR EDIT DATA 
    const mapEditResponseToForm = (data) => {
        return {
            vehicleID: data.vehicleID ?? "",
            vehicleCategory: data.vehicleCategory ?? "",
            vehicleOwnerName: data.vehicleOwnerName ?? "",
            vehicleNumber: data.vehicleNumber ?? "",
            vehicleType: data.vehicleType ?? "",
            make: data.make ?? "",
            vehicleModel: data.vehicleModel ?? "",
            bodyType: data.bodyType ?? "",
            chassisNumber: data.chassisNumber ?? "",
            engineNumber: data.engineNumber ?? "",
            color: data.color ?? "",
            purchaseDate: data.purchaseDate ?? "",
            purchaseValue: data.purchaseValue ?? "",
            fuelType: data.fuelType ?? "",
            seatingCapacity: data.seatingCapacity ?? "",
            fuelEfficiency: data.fuelEfficiency ?? "",
            fuelTankCapacity: data.fuelTankCapacity ?? "",
            loadCapacityInTons: data.loadCapacityInTons ?? "",
            FuelCardNo: data.FuelCardNo ?? "",
            fastTagNo: data.fastTagNo ?? "",
            gps: data.gps ?? "",
            gpsDeviceID: data.gpsDeviceID ?? "",
            gpsProvider: data.gpsProvider ?? "",
            numberOfBatteries: convertToNumber(data?.batteryDetails?.[0]?.numberofBatteries ?? "")
        };
    };

    //HANDLE EDIT
    const handleEdit = async (id, isDraft = false) => {

        setVehicleValidityAPICall(false)
        await dispatch(setSubLoading(true));
        const editData = await ApiCall(isDraft ? '/api/Vehicle/EditDraftVehicleMaster' : '/api/Vehicle/EditVehicleMaster', { vehicleID: id, draft: isDraft });
        await dispatch(setSubLoading(false));
        if (editData?.status === 'SUCCESS') {

            //  Vehicle basic details
            setFormData(mapEditResponseToForm(editData));

            //  Permit Compliance
            if (editData.permitCompliance?.length) {
                const permit = editData.permitCompliance[0];

                setPermitCompliance({
                    ...permit,
                    permitExpiryDate: formatApiDateToSql(permit?.permitExpiryDate),
                    roadTaxPaidTill: formatApiDateToSql(permit?.roadTaxPaidTill),
                });
            }


            //  Vehicle Documents
            if (editData.vehicleDocuments?.length) {
                const normalizedDocs = editData.vehicleDocuments.map(doc => ({
                    ...doc,
                    issueDate: formatApiDateToSql(doc?.issueDate),
                    expiryDate: formatApiDateToSql(doc?.expiryDate),
                    isRequired: doc?.mandatory,
                    isDocumentNoRequired: doc?.documentNoRequired,
                    isExpiryDateRequired: doc?.expiryDateRequired,

                }));

                setVehicleDocuments(normalizedDocs);
            }

            if (editData.vehicleDocuments?.length === 0) {
                setVehicleValidityAPICall(true);
            }


            //HypotheticalForm
            setHypotheticalForm({
                loanNo: editData?.loanNo || "",
                issuingBank: editData?.issuingBank || "",
                downPayment: editData?.downPayment || "",
                loanAmount: editData?.loanAmount || "",
                interestRate: editData?.interestRate || "",
                emiAmount: editData?.emiAmount || "",
                noOfEmi: editData?.noOfEMi || "",
                emiStartDate: editData?.emiStartDate || "",
                emiEndDate: editData?.emiEndDate || "",
                balloonPayment: editData?.balloonPayment || ""
            });

            //LeaseForm

            setLeaseDetailsForm({
                vendor: editData?.vendor || "",
                leaseDateStart: editData?.leaseDateStart || "",
                leaseTensure: editData?.leaseTensure || "",
                leaseEndDate: editData?.leaseEndDate || "",
                monthlyRent: editData?.monthlyRent || "",
                vat: editData?.vat || "",
                monthlyRentVAT: editData?.monthlyRentVAT || "",
                contractReferenceNumber: editData?.contractReferenceNumber || ""
            })

            //  Additional Documents
            setAdditionalDocument(editData?.additionalDocuments?.length > 0 ? editData?.additionalDocuments : [{ caption: "", additionalDocumentUploadFile: "", fileName: "", fileExt: "" }]);

            //  Accessories
            setAccessoryList(editData?.accessoryList?.length > 0 ? editData?.accessoryList : [{ itemCode: '', itemQuantity: '' }]);

            //  Tyres Details
            if (editData.tyresDetails?.length) {
                const tyre = editData?.tyresDetails[0]; // still take first record, fine if API returns one

                setTyresDetails({
                    noofAxles: convertToNumber(tyre?.noofAxles),
                    minimumNSD: convertToNumber(tyre?.minimumNSD),
                    tyreSize: tyre?.tyreSize,
                    axleWiseTyreDetails: tyre?.axleWiseTyres?.map(axle => {
                        const tyreCount = convertToNumber(axle.noofTyres);
                        const labels = getLabels(tyreCount);

                        return {
                            axleName: axle?.axleName,
                            noofTyres: tyreCount,
                            tyreSize: axle?.tyreSize,
                            tyresDetails: axle.innerTyres?.length
                                ? axle.innerTyres.map((t, idx) => ({
                                    axleName: axle.axleName,
                                    typePosition: labels[idx] || "",
                                    serialNo: t.serialNo || "",
                                    make: t.make || ""
                                }))
                                : Array.from({ length: tyreCount }, (_, i) => ({
                                    axleName: axle.axleName,
                                    typePosition: labels[i] || "",
                                    serialNo: "",
                                    make: ""
                                }))
                        };
                    }) || []
                });

            }
            if (editData.batteryDetails?.length) {
                setBatteryDetailsForm(editData?.batteryDetails || []);
            }
            setOpen(false);
            setSave(true);
            setValue('PermitCompliance');
            setIsAddNew(true)
        } else {
            NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
    };

    // HANDLE DELETE
    const handleDeleteDraft = async (ID) => {
        await dispatch(setSubLoading(true));
        await deleteData('/api/Vehicle/DeleteVehicleMaster', { vehicleID: ID }, getDraftVehicleData, handleResetForm, '', inputrefs);
        await dispatch(setSubLoading(false));
    };

    // HANDLE DELETE
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true));
        await deleteData('/api/Vehicle/DeleteVehicleMaster', { vehicleID: ID }, getVehicleMainGrid, handleClear, '', inputrefs);
        await dispatch(setSubLoading(false));
    };

    useEffect(() => {
        document.title = 'Vehicle Master';
        getVehicleMainGrid()
    }, [])

    useEffect(() => {
        open && getDraftVehicleData();
    }, [sortConfig, open])

    const countNo = Math.ceil((parseInt(result?.TotalRecord) / parseInt(result?.PageSize))) ? Math.ceil((parseInt(result?.TotalRecord) / parseInt(result?.PageSize))) : 1;

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1 d-flex justify-content-between align-items-center'>
                    <h6 className="m-0 px-0">{menuText || 'Vehicle Master'}</h6>

                    <div className="d-flex gap-2">
                        {isAddNew &&
                            <>
                                <CustomizedDialogs
                                    buttonText="Draft"
                                    minWidth={200}
                                    open={open}
                                    setOpen={setOpen}
                                    setFilterData={setDraftFilterData}
                                    filterData={draftfilterData}
                                    setSortConfig={setSortConfig}
                                    tableProps={{
                                        handleEdit: (ID) => handleEdit(ID, true),
                                        handleDelete: handleDeleteDraft,
                                        PageName: 'VehicleMaster',
                                        loadingDraftData,
                                        handleFilter: getDraftVehicleData,
                                        tableData: draftVehicleData,
                                        setFilterData,
                                        currentPageNo,
                                        handleChange1: (e, v) => getDraftVehicleData(v),
                                        handleSorting,
                                        sortConfig
                                    }}
                                />

                                <FormButton
                                    resetText="Reset All"
                                    id="btnSave"
                                    inputrefs={inputrefs}
                                    handleSubmit={false}
                                    handleClear={handleClearWithSwal}
                                    save={false}
                                    Export={false}
                                    handleExport={false}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtVehicleCategory']?.focus();
                                        }
                                    }}
                                />
                            </>
                        }

                        <button type="button"
                            id='btnAddNewVehicle'
                            ref={ref => (inputrefs ? inputrefs.current['btnAddNewVehicle'] = ref : null)}
                            onClick={() => {
                                isAddNew ? handleClear("ResetFormData") : setIsAddNew(!isAddNew)
                            }}
                            className='btn btn-rounded btn-success'
                        >
                            {!isAddNew ?
                                <>
                                    <span className=" text-white me-2">
                                        <i className="fa fa-circle-plus"></i>
                                    </span>Add New Vehicle
                                </> :
                                <>
                                    <span className=" text-white me-2">
                                        <i className="fa fa-arrow-left"></i>
                                    </span> Back
                                </>
                            }
                        </button>
                    </div>
                </div>
            </div>

            {isAddNew ?
                <div className='main-card card border-0'>
                    <div className='card-header mb-1 px-0'>

                        {/* Vehicle Basic Details Form */}
                        <VehicleBasicDetails formData={formData} setFormData={setFormData} inputrefs={inputrefs} value={value}
                            saveNextRef={saveNextRef}
                            tabToInputMap={tabToInputMap}
                            setValue={setValue}
                            handleSubmit={handleSubmit}
                            handleClear={handleClear}
                        />

                        {/* Tabs */}
                        <div className='my-1 border-bottom'>
                            <Tabs

                                sx={{ minHeight: '20px' }}
                                value={value}
                                onChange={(e, newValue) => { if (isSave) setValue(newValue) }}
                                variant="scrollable"
                                scrollButtons={false}
                                style={{ pointerEvents: isSave ? 'auto' : 'none', opacity: isSave ? 1 : 0.5 }}
                            >
                                <Tab label="Permit Compliance" value='PermitCompliance'  />
                                <Tab label="Vehicle Validity" value='VehicleValidity'  />
                                {formData.vehicleCategory === "Lease to Own (Bank/Finance)" && <Tab label="Hypothication details" value='HypothicationDetails' />}
                                {formData.vehicleCategory === "Operational Lease" && <Tab label="Lease Details" value='LeaseDetails'  />}
                                <Tab label="Tyres Details" value='TyresDetails'  />
                                <Tab label="Battery Details" value='BatteryDetail'  />
                                <Tab label="Accessory List" value='AccessoryList' />
                                <Tab label="Additional Documents" value='AdditionalDocuments'  />
                                <Tab label="Maintenance history" value='Maintenancehistory'  />
                            </Tabs>
                        </div>

                        {isSave && (
                            <div className='py-1'>
                                <div className='card-body px-1'>

                                    {value === 'PermitCompliance' &&
                                        <PermitCompliance
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            permitForm={permitCompliance}
                                            setPermitForm={setPermitCompliance}

                                        />
                                    }

                                    {
                                        value === 'VehicleValidity' &&
                                        <VehicleValidity
                                            handleGetDocName={handleGetDocName}
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            vehicleDocuments={vehicleDocuments}
                                            setVehicleDocuments={setVehicleDocuments}
                                            handleBack={handleBack}
                                        />
                                    }

                                    {formData.vehicleCategory === "Lease to Own (Bank/Finance)" && (
                                        value === 'HypothicationDetails' &&
                                        <HypothicationDetails
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            hypotheticalForm={hypotheticalForm}
                                            setHypotheticalForm={setHypotheticalForm}
                                            handleBack={handleBack}
                                        />)
                                    }


                                    {formData.vehicleCategory === "Operational Lease" && (
                                        value === 'LeaseDetails' &&
                                        <LeaseDetails
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            leaseDetailsForm={leaseDetailsForm}
                                            setLeaseDetailsForm={setLeaseDetailsForm}
                                            handleBack={handleBack}
                                        />)
                                    }


                                    {
                                        value === 'TyresDetails' &&
                                        <TypeDetails
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            tyreForm={tyresDetails}
                                            setTyreForm={setTyresDetails}
                                            handleBack={handleBack}
                                        />
                                    }

                                    {
                                        value === 'BatteryDetail' &&
                                        <BatteryDetails
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            batteryDetailsForm={batteryDetailsForm}
                                            setBatteryDetailsForm={setBatteryDetailsForm}
                                            handleBack={handleBack}
                                        />
                                    }


                                    {
                                        value === 'AccessoryList' &&
                                        <AccessoryList
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            accessoriesListForm={accessoryList}
                                            setAccessoriesListForm={setAccessoryList}
                                            handleBack={handleBack}
                                        />
                                    }

                                    {
                                        value === 'AdditionalDocuments' &&
                                        <AdditionalDocuments
                                            formData={formData}
                                            setFormData={setFormData}
                                            inputrefs={inputrefs}
                                            handleSubmit={handleSubmit}
                                            additionalDocumentsForm={additionalDocument}
                                            setAdditionalDocumentsForm={setAdditionalDocument}
                                            handleBack={handleBack}
                                        />
                                    }
                                    {

                                        value === 'Maintenancehistory' &&
                                        <MaintenanceHistory
                                            formData={formData}
                                            handleBack={handleBack}
                                        />
                                    }


                                </div>




                            </div>
                        )}
                    </div>
                </div>
                :
                <div className=" py-3 ">
                    {result?.Data?.length > 0 && <div className='card-header mb-1'>
                        <div className='row '>
                            <div className='col-md-6'>
                                <h6 className='m-0 d-flex gap-2'>
                                    <span>{`${result?.TotalRecord !== undefined ? 'Total Records : ' + result?.TotalRecord : (result?.Data?.length ? 'Total Records : ' + result?.Data?.length : 'No Record Found')}`}</span>

                                </h6>
                            </div>
                            <div className="col-md-6 d-flex justify-content-end">
                                {
                                    filterData?.PageSize &&
                                    <>
                                        <div className='' >
                                            <select className="form-select me-2" aria-label="PageSize" style={{ width: "110px" }}
                                                value={filterData?.PageSize ? filterData?.PageSize : "10"} onChange={(e) => {
                                                    setFilterData({ ...filterData, PageSize: e.target.value })
                                                    setIsFilteredUpdated(true)
                                                }}
                                            >
                                                <option value="10">10</option>
                                                <option value="50">50</option>
                                                <option value="100">100</option>
                                                <option value="200">200</option>
                                                <option value="500">500</option>
                                            </select>
                                        </div>
                                    </>}
                            </div>
                        </div>
                    </div>}

                    {loading ?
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
                        </center></>
                        :
                        <>
                            {result?.Data?.length > 0 &&
                                result.Data.map((vehicle, i) => (
                                    <div className="card border-0 shadow-sm mb-4 vehicle-dashboard-card" key={i}>

                                        <div className="card-header vehicle-header px-4 py-2">

                                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">

                                                {/* LEFT SECTION */}
                                                <div className="d-flex align-items-center flex-wrap gap-3">

                                                    <span
                                                        className="badge px-3 py-2 rounded-pill fw-bold vehicle-badge"
                                                        style={{
                                                            backgroundColor: vehicle.Color || "#0d6efd",
                                                            color: "white"
                                                        }}
                                                    >
                                                        <i className="fa fa-car me-2"></i>
                                                        {vehicle.VehicleNumber}
                                                    </span>

                                                    <div className="owner-block">
                                                        <h6 className="mb-0 fw-bold">{vehicle.VehicleOwnerName}</h6>
                                                    </div>

                                                

                                                    <div className="d-flex flex-wrap gap-4 vehicle-meta ps-n2 fw-bold">
                                                        <div>
                                                            <small>Category:</small>
                                                            <span>{vehicle.VehicleCategory}</span>
                                                        </div>

                                                        <div>
                                                            <small>Make:</small>
                                                            <span>{vehicle.Make}</span>
                                                        </div>

                                                        <div>
                                                            <small>Model:</small>
                                                            <span>{vehicle.VehicleModel}</span>
                                                        </div>

                                                        <div>
                                                            <small>Chassis:</small>
                                                            <span>{vehicle.ChassisNumber || "---"}</span>
                                                        </div>

                                                        <div>
                                                            <small>Engine:</small>
                                                            <span>{vehicle.EngineNumber || "---"}</span>
                                                        </div>

                                                    </div>
                                                </div>

                                                {/* RIGHT SECTION */}
                                                <div className="d-flex gap-2 header-actions">

                                                    <button
                                                        className="btn btn-sm btn-light action-btn"
                                                        onClick={() => handleEdit(vehicle.Edit)}
                                                    >
                                                        <i className="fa fa-edit text-primary"></i>
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-light action-btn"
                                                        onClick={() => handleDelete(vehicle.Del)}
                                                    >
                                                        <i className="fa fa-trash text-danger"></i>
                                                    </button>

                                                </div>
                                            </div>
                                        </div>

                                



                                        {/* 2. MAIN BODY CONTENT */}
                                        <div className="card-body p-0">
                                            <div className="row g-0">

                                                {/* CATEGORY DATA */}
                                               

                                                {/* SPECIFICATIONS */}
                                                <div className="col-12 col-sm-6 col-lg-3 col-md-3 p-4 border-end">
                                                    <h6 className="section-title text-primary">Specifications</h6>

                                                    <div className="row">
                                                        <div className="col-6 info-box">
                                                            <small>Body Type</small>
                                                            <span>{vehicle.BodyType}</span>
                                                        </div>

                                                        <div className="col-6 info-box">
                                                            <small>Fuel Type</small>
                                                            <span>{vehicle.FuelTypeName}</span>
                                                        </div>

                                                        <div className="col-6 info-box">
                                                            <small>Fuel Tank Capacity</small>
                                                            <span>{vehicle.FuelTankCapacity}</span>
                                                        </div>

                                                        <div className="col-6 info-box">
                                                            <small>Color</small>
                                                            <span>{vehicle.Color}</span>
                                                        </div>

                                                        <div className="col-6 info-box">
                                                            <small>Load Capacity</small>
                                                            <span>{vehicle.LoadCapacityInTons}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {vehicle.VehicleCategory === "Lease to Own (Bank/Finance)" && (
                                                    <div className="col-12 col-sm-6 col-lg-3 col-md-3 p-4 border-end">
                                                        <h6 className="section-title text-info">Hypothication Details Data</h6>

                                                        <div className="row">
                                                            <div className="col-4 info-box">
                                                                <small>Loan No</small>
                                                                <span>{vehicle?.LoanNo}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Issuing Bank</small>
                                                                <span>{vehicle?.IssuingBank}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Down Payment</small>
                                                                <span>{vehicle.DownPayment}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Loan Amount</small>
                                                                <span>{vehicle.LoanAmount}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Interest Rate</small>
                                                                <span>{vehicle.InterestRate}%</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>EMI Amount</small>
                                                                <span>{vehicle.EMIAmount}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>No Of EMI</small>
                                                                <span>{vehicle.NoOfEMi}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>EMI Start Date</small>
                                                                <span>{vehicle.EMIStartDate}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>EMI End Date</small>
                                                                <span>{vehicle.EMIEndDate}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Balloon Payment</small>
                                                                <span>{vehicle.BalloonPayment}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {vehicle.VehicleCategory === "Operational Lease" && (
                                                    <div className="col-12 col-sm-6 col-lg-3 col-md-3 p-4 border-end">
                                                        <h6 className="section-title text-info">Lease Details Data</h6>

                                                        <div className="row">
                                                            <div className="col-4 info-box">
                                                                <small>Vendor</small>
                                                                <span>{vehicle?.Vendor}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Lease Start Date</small>
                                                                <span>{vehicle?.LeaseDateStart}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Lease Tenure</small>
                                                                <span>{vehicle.LeaseTensure}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Lease End Dat</small>
                                                                <span>{vehicle.LeaseEndDate}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Monthly Rate</small>
                                                                <span>{vehicle.MonthlyRent}%</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>VAT%</small>
                                                                <span>{vehicle.VAT}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Monthly Rent</small>
                                                                <span>{vehicle.MonthlyRentVAT}</span>
                                                            </div>

                                                            <div className="col-4 info-box">
                                                                <small>Contract Reference Number</small>
                                                                <span>{vehicle.ContractReferenceNumber}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* OTHER INFO */}
                                                <div className="col-12 col-sm-6 col-lg-3 col-md-3 p-4 border-end bg-light-faint">
                                                    <h6 className="section-title text-success">Other Information</h6>

                                                    <div className="row">
                                                        <div className="col-6 info-box">
                                                            <small>Purchase Date</small>
                                                            <span>{vehicle.PurchaseDate}</span>
                                                        </div>

                                                        <div className="col-6 info-box">
                                                            <small>Purchase Value</small>
                                                            <span>{vehicle.PurchaseValue}</span>
                                                        </div>

                                                        <div className="col-6 info-box">
                                                            <small>Type</small>
                                                            <span>{vehicle.VehicleTypeName}</span>
                                                        </div>

                                                        <div className="col-6 info-box">
                                                            <small>Seating</small>
                                                            <span>{vehicle.SeatingCapacity} Persons</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* HISTORY */}
                                                <div className="col-12 col-sm-6 col-lg-3  col-md-3 p-4">
                                                    <h6 className="section-title text-secondary">History & Audit</h6>

                                                    <div className="audit-item mb-3 info-box row">
                                                        <div className="col-6">
                                                            <small>Created By:-</small>
                                                        <span>
                                                            {vehicle.CreatedBy} <br />
                                                           
                                                        </span>
                                                        </div>
                                                        <div className="col-6">
                                                        <small >Created Date:-</small>
                                                            <span> {vehicle.CreatedDate}</span>
                                                        </div>
                                                    </div>

                                                    <div className="audit-item mb-3 info-box row">
                                                        <div className="col-6">
                                                            <small>Modified By:-</small>
                                                            <span >
                                                                {vehicle.ModifiedBy} <br />

                                                            </span>
                                                        </div>
                                                        <div className="col-6">
                                                            <small >Modified Date:-</small>
                                                            <span > {vehicle.ModifiedDate}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>
                                        </div>


                                    </div>
                                ))}
                            {countNo > 1 ?
                                <Pagination className='pt-2' count={countNo} variant="outlined" page={currentPageNo} onChange={(e, v) => getVehicleMainGrid(v)} shape="rounded" />
                                : ''}
                        </>}
                </div>
            }

        </>
    );
}
