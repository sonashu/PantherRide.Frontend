import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, DropDownData, FileUploadChild, FindTranslatedKey, convertToNumber, handleDateChange, initializeFilterData, setFocus } from "../../CommonComponents/CustomHooks";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { FileUploader } from "react-drag-drop-files";
import { DateBox, FormButton, InputBox, SelectInputBox, handleFileUploader } from "../../CommonComponents/InputBox";
import { Table } from "../../CommonComponents/Table";
import { Tab, Tabs } from '@mui/material';

const VehicleValidity = ({ menuText }) => {
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const fileTypes = ["jpg", "jpeg", "png", "pdf"];
    // INITIAL STATE
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const GetVehicleData = DropDownData('GetVendorID');
    const [tabValue, setTabValue] = useState("Valid");
    const [documentType, setDocumentType] = useState("");
    const [formData, setFormData] = useState({
        vehicle: '',
        expiredInDays: "60"
    })
    const [documents, setDocuments] = useState([]);
    const [IsCallDocDetailsData, setIsCallDocDetailsData] = useState(false);
    const [IsRecallCountAPI, setIsRecallCountAPI] = useState(true);
    const [isEditFormOpen, setIsEditFormOpen] = useState(false);
    const [editForm, setEditForm] = useState({
        vehicleID: "",
        documentTypeName: "",
        documentOldNo: "",
        documentNo: "",
        issueDate: "",
        expiryDate: "",
        provider: "",
        amount: "",
        uploadFileBase64: "",
        fileName: "",
        fileExt: ""
    })



    // HANDLE CLEAR
    const handleClear = async () => {
        setFormData({
            vehicle: ''
        });
        filterData.SearchText = ''
        setTabValue("Valid");
        setIsEditFormOpen(false);
        setEditForm({
            vehicleID: "",
            documentTypeName: "",
            documentOldNo: "",
            documentNo: "",
            issueDate: "",
            expiryDate: "",
            provider: "",
            amount: "",
            uploadFileBase64: "",
            fileName: "",
            fileExt: ""
        })
        setIsRecallCountAPI(true)
        setSortConfig({ SortColumn: null, SortOrder: null })
        inputrefs.current['txtVehicle'].focus();
    };

    // GET VEHICLE DOC COUNT DATA
    const getVehicleDocumentCount = async () => {
        let GetData = {
            vehicleID: formData.vehicle,
            expiredInDays: formData.expiredInDays||"60",
            "Type": "S",
        }
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/GetVehicleDocumentCount', GetData)
        if (data.Status === "SUCCESS") {
            setDocuments(data.Data)
            await dispatch(setSubLoading(false))
            if (data?.Data?.length > 0) {
                setDocumentType(data?.Data[0]?.DocumentTypeName)
                setTabValue("Valid")
                setIsCallDocDetailsData(true)
                setIsEditFormOpen(false);
            }
        } else {
            await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear)
            await dispatch(setSubLoading(false))
            await setDocuments([])
            await setIsEditFormOpen(false);
        }
    }

    // HANDLE Sorting
    const handleSorting = (SortColumn) => {
        let SortOrder = 'ASC';

        if (sortConfig && sortConfig.SortColumn === SortColumn && sortConfig.SortOrder === 'ASC') {
            SortOrder = 'DESC';
        }
        setSortConfig({ SortColumn, SortOrder });
        setIsCallDocDetailsData(true)
    };

    // GET Vehicle Validity Document Details
    const getVehicleValidityDocument = async (CurrentPage) => {
        let PageIndex = 1
        if (CurrentPage !== undefined && typeof (CurrentPage) !== "object") {
            PageIndex = CurrentPage;
            setCurrentPageNo(CurrentPage);
        }
        else {
            setCurrentPageNo(1);
        }

        let GetData = {
            vehicleID: formData.vehicle,
            expiredInDays: formData.expiredInDays || "60",
            
            documentTypeName: documentType,
            ...filterData,
            ...sortConfig,
            "PageIndex": PageIndex.toString(),
            "Type": "S",
        }
        setLoading(true)
        let data = await ApiCall('/api/Master/GetVehicleDocument', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    // Reset Value
    const handleStateReset = () => {
        setTabValue("Valid");
        setIsCallDocDetailsData(true);
        setIsEditFormOpen(false);
    }


    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/UpdateVehicleDocument', editForm)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs);
        if (data.status === "SUCCESS") {
            setEditForm({
                vehicleID: "",
                documentTypeName: "",
                documentOldNo: "",
                documentNo: "",
                issueDate: "",
                expiryDate: "",
                provider: "",
                amount: "",
                uploadFileBase64: "",
                fileName: "",
                fileExt: ""
            })
            handleStateReset();
            inputrefs.current['txtVehicle'].focus();
        }
    };

    //--handle Edit Function--//
    const handleEdit = async (id, item) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Master/EditVehicleDocument', { vehicleID: id, documentTypeName: item.DocumentTypeName, status: item.Status });
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
            setIsEditFormOpen(false);
        }
        else {
            setIsEditFormOpen(true)
            setEditForm({
                vehicleID: editData?.vehicleID,
                documentTypeName: editData?.documentTypeName,
                documentOldNo: editData?.documentNo,
                documentNo: "",
                issueDate: editData?.issueDate,
                expiryDate: editData?.expiryDate,
                provider: "",
                amount: "",
                uploadFileBase64: "",
                fileName: "",
                fileExt: ""
            })
            setFocus(editData?.focus);
            setFocus("txtDocumentNo");
        }
    };



    useEffect(() => {
        if (IsCallDocDetailsData) {
            getVehicleValidityDocument()
            setIsCallDocDetailsData(false)
        }
    }, [IsCallDocDetailsData])

    const handleChange1 = (event, value) => {
        getVehicleValidityDocument(value);
    };

    useEffect(() => {
        if (IsRecallCountAPI) {
            getVehicleDocumentCount();
            setIsRecallCountAPI(false)
        }
    }, [IsRecallCountAPI]); // GET VEHICLE COUNT DATA

    useEffect(() => {
        document.title = 'Vehicle Validity'
        inputrefs.current['txtVehicle'].focus();
    }, [])

    //HandleResetEditForm
    const handleEditFormClear = async () => {
        setEditForm(prev => ({
            ...prev,
            documentNo: "",
            issueDate: "",
            expiryDate: "",
            provider: "",
            amount: "",
            uploadFileBase64: "",
            fileName: "",
            fileExt: ""
        }))
    }

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Document Ledger')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-6 col-lg-8'>

                        <div className='row'>

                            <SelectInputBox
                                divclassname='col-md-3 col-sm-6 mb-3 '
                                label="Vehicle"
                                placeholder="Vehicle"
                                inputrefs={inputrefs}
                                id="txtVehicle"
                                value={formData.vehicle}
                                onChange={(e) => {
                                    setFormData({
                                        vehicle: e.target.value
                                    });
                                   
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        setFocus("txtExpiredInDays")
                                    }
                                }}
                            >
                                <option value="">{`- ${FindTranslatedKey('Select')} -`}</option>
                                {GetVehicleData?.data?.dataList?.map((item, index) => (
                                    <option key={item.code + index} value={item.code}>
                                        {FindTranslatedKey(item.name)}
                                    </option>
                                ))}
                            </SelectInputBox>

                            <SelectInputBox
                                divclassname='col-md-3 col-sm-6 mb-3 '
                                label="Expired In Days"
                                placeholder="Expired In Days"
                                inputrefs={inputrefs}
                                id="txtExpiredInDays"
                                value={formData.expiredInDays}
                                onChange={(e) => {
                                    setFormData({
                                        expiredInDays: e.target.value
                                    });
                                   
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        inputrefs.current["btnSearch"]?.focus();
                                    }
                                }}
                            >
                                {["30", "60", "120", "180", "365"].map((item) => (
                                    <option key={item} value={item}>
                                        {item} Days
                                    </option>
                                ))}


                            </SelectInputBox>


                            <div className='col-md-3 col-sm-6 mt-3' >
                                <FormButton
                                    handleSearch={getVehicleDocumentCount}
                                    search={true}
                                    id='btnSearch'
                                    inputrefs={inputrefs}
                                    save={false}
                                    Export={false}
                                    handleClear={handleClear}
                                />
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {documents && (
                <div className="row g-2 mb-2">
                    {documents?.map((doc, index) => {
                        const borderClasses = [
                            'fmd-border-orange',
                            'fmd-border-green',
                            'fmd-border-yellow',
                            'fmd-border-red',
                        ];

                        const textClasses = [
                            'fmd-text-purple',
                            'fmd-text-green',
                            'fmd-text-yellow',
                            'fmd-text-red',
                        ];



                        return (
                            <div className="col-md-3 col-6" key={index}>
                                <div
                                    className={`fmd-stat-card ${borderClasses[index % borderClasses.length]} ${documentType === doc.DocumentTypeName ? "is-selected" : ""
                                        }`}
                                    onClick={() => {
                                        setDocumentType(doc.DocumentTypeName);
                                        handleStateReset();
                                        setSortConfig({ SortColumn: null, SortOrder: null })
                                    }}
                                >
                                    <div className="fmd-stat-label">
                                        {doc.DocumentTypeName}
                                    </div>

                                    <div className={`fmd-stat-value ${textClasses[index % textClasses.length]}`}>
                                        {doc.TotalCount}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}


            <div className="table-responsive mt-3 main-card card shadow-sm">
                {/*<div className="px-3 pt-3 border-bottom bg-white">*/}
                {/*    <Tabs*/}
                {/*        sx={{*/}
                {/*            minHeight: "36px",*/}
                {/*            "& .MuiTab-root": {*/}
                {/*                minHeight: "36px",*/}
                {/*                textTransform: "none",*/}
                {/*                fontWeight: 500*/}
                {/*            }*/}
                {/*        }}*/}
                {/*        value={tabValue}*/}
                {/*        onChange={(e, newValue) => {*/}
                {/*            setTabValue(newValue)*/}
                {/*            setIsCallDocDetailsData(true)*/}
                {/*        }}*/}
                {/*        variant="scrollable"*/}
                {/*        scrollButtons="auto"*/}
                {/*    >*/}
                {/*        <Tab label="Valid" value="Valid" />*/}
                {/*        <Tab label="Expired" value="Expired" />*/}
                {/*    </Tabs>*/}
                {/*</div>*/}

                <Table
                    handleEdit={handleEdit}
                    handleDelete={false}
                    PageName={'VehicleValidity'}
                    loading={loading}
                    handleFilter={() => {
                        getVehicleValidityDocument()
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
            </div>


            {
                // EDIT FORM
                isEditFormOpen &&
                <div className='main-card card border-0'>
                    <div className='card-header mb-1'>
                        <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Document Form')}</h6>
                    </div>
                    <div className='card-body row'>
                        <div className='col-md-12 col-lg-12'>

                            <div className='row'>

                                <InputBox
                                    divclassname='col-md-3 col-sm-6 mb-2'
                                    label='Document Old Number'
                                    placeholder='Document Old Number'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id='txtDocumentNumber'
                                    value={editForm?.documentOldNo}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setEditForm({ ...editForm, documentOldNo: e.target.value })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtDocumentNewNumber'].focus();
                                        }
                                    }}
                                    disabled
                                />

                                <InputBox
                                    divclassname='col-md-3 col-sm-6 mb-2'
                                    label='Document New Number'
                                    placeholder='Document New Number'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id='txtDocumentNo'
                                    value={editForm?.documentNo}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setEditForm({ ...editForm, documentNo: e.target.value })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtIssueDate'].focus();
                                        }
                                    }}
                                />

                                <DateBox
                                    divclassname='col-md-3 col-sm-6 mb-2'
                                    inputrefs={inputrefs}

                                    required
                                    label="Issue Date"
                                    placeholder="Issue Date"
                                    id='txtIssueDate'
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtExpiryDate'].focus()
                                        };
                                    }}
                                    maxDate={new Date()}
                                    selected={editForm.issueDate === '' ? '' : new Date(editForm.issueDate)}
                                    onChange={(e) => handleDateChange(e, setEditForm, editForm, 'issueDate')}
                                />


                                <DateBox
                                    divclassname='col-md-3 col-sm-6 mb-2'
                                    inputrefs={inputrefs}
                                    label="Expiry Date"
                                    placeholder="Expiry Date"
                                    required
                                    id='txtExpiryDate'
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtProvider'].focus()
                                        };
                                    }}
                                    minDate={new Date()}
                                    selected={editForm.expiryDate === '' ? '' : new Date(editForm.expiryDate)}
                                    onChange={(e) => handleDateChange(e, setEditForm, editForm, 'expiryDate')}
                                />
                                <InputBox
                                    divclassname='col-md-3 col-sm-6 mb-2'
                                    label='Provider'
                                    placeholder='Provider'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id='txtProvider'
                                    value={editForm.provider}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setEditForm({ ...editForm, provider: e.target.value })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtAmount'].focus();
                                        }
                                    }}
                                />
                                <InputBox
                                    divclassname='col-md-3 col-sm-6 mb-2'
                                    label='Amount'
                                    placeholder='Amount'
                                    inputrefs={inputrefs}
                                    id='txtAmount'
                                    value={editForm.amount}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setEditForm({ ...editForm, amount: convertToNumber(e.target.value) })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            inputrefs.current['btnSave']?.focus();
                                        }
                                    }}
                                />

                                <div className="fields col-lg-3 col-md-3 col-sm-6 mb-2">
                                    <label className="form-label">
                                        Upload Document
                                    </label>

                                    <div className="d-flex align-items-center ">
                                        <FileUploader
                                            classes="file-uploader flex-grow-1"
                                            types={fileTypes}
                                            handleChange={file =>
                                                handleFileUploader(
                                                    file,
                                                    fileTypes,
                                                    setEditForm,
                                                    editForm,
                                                    "uploadFileBase64",
                                                    "fileExt",
                                                    "fileName"
                                                )

                                            }
                                        >
                                            <FileUploadChild
                                                types={fileTypes}
                                                message={
                                                    editForm.fileName
                                                        ? `${editForm.fileName}.${editForm.fileExt}`
                                                        : ""
                                                }
                                            />
                                        </FileUploader>


                                    </div>
                                </div>
                            </div>
                            <div className='col-md-3 col-sm-6 mt-3' >

                                <FormButton
                                    id='btnSave'
                                    inputrefs={inputrefs}
                                    handleSubmit={handleSubmit}
                                    Export={false}
                                    handleClear={handleEditFormClear}
                                />
                            </div>

                        </div>

                    </div>

                </div>
            }
        </>
    )
}
export default VehicleValidity;