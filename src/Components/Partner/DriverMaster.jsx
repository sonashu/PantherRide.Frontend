
import { useEffect, useRef, useState } from "react";
import { FileUploader } from "react-drag-drop-files";
import { useDispatch } from "react-redux";

import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { FaFileImage } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { ApiCall, FileUploadChild, FindTranslatedKey, convertToContactNumber, convertToNumber, deleteData, handleDateChange } from "../../CommonComponents/CustomHooks";
import { getFileNameAndExtension, initializeFilterData } from "../../CommonComponents/EnvConfig";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { AutoCompleteBoxNew, DateBox, FormButton, InputBox, SelectInputBox } from "../../CommonComponents/InputBox";
import { Table } from "../../CommonComponents/Table";
import { setSubLoading } from "../../Redux/Services/AuthSlice";


const DriverMaster = ({ menuText }) => {
    //--Inital State--//
    const dispatch = useDispatch();
    const location = useLocation();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const searchParams = new URLSearchParams(location.search);
    const DriverVerificationID = searchParams.get('driverID');
    const [callHandleGetDocName, setCallHandleGetDocName] = useState(true);
    const [stausSubmitTime, setStausSubmitTime] = useState(false)
    const [stausEditTime, setStausEditTime] = useState(false)
    const [editTimeHideButton, setEditTimeHideButton] = useState(false)
    const [verfiedByUser, setVerfiedByUser] = useState('')
    const [verfiedDateValue, setVerfiedDateValue] = useState('')

    const [formData, setFormData] = useState({
        driverID: '',
        driverName: '',
        mobileNumber: '',
        emailID: '',
        dob: '',
        drivingLicenseNo: '',
        partner: '',
        gender: '',
        bloodGroup: '',
        alternateContactNo: '',
        address: '',
        drivingLicenseValidUpto: '',
        licenseIssuingAuthority: '',
        vehicleNo: '',
        dateOfJoining: '',
        experience: '',
        remarks: '',
        showDocument: false,
    })

    //--Handle Clear Function--//
    const handleClear = async () => {
        setFormData({
            driverID: '',
            driverName: '',
            mobileNumber: '',
            emailID: '',
            dob: '',
            drivingLicenseNo: '',
            partner: '',
            gender: '',
            bloodGroup: '',
            alternateContactNo: '',
            address: '',
            drivingLicenseValidUpto: '',
            licenseIssuingAuthority: '',
            vehicleNo: '',
            dateOfJoining: '',
            experience: '',
            remarks: '',
            showDocument: false,

        });
        filterData.SearchText = ''
        getDriverMasterData()
        inputrefs.current['txtDriverName'].focus();
        await setDocumentUploadConfig([])
        if (formData.showDocument) {
            await handleGetDocName()
        }
        setCallHandleGetDocName(true);
        setEditTimeHideButton(false)
        setStausEditTime(false)
        setStausSubmitTime(false)
        setVerfiedDateValue('')
        setVerfiedByUser('')
    };


    //--handle Submit Function--//
    const handleSubmit = async () => {


        const driverDocuments = (documentUploadConfig || []).map(doc => {
            const key = doc.documentName.trim();
            return {
                documentName: key,
                isRequired: String(doc.isRequired).toLowerCase() === 'true',
                isDocumentNumberMandatory: String(doc.isDocumentNumberMandatory).toLowerCase() === 'true',
                documentNumber: formData[key] || '',
                uploadFile: formData[`${key}UploadFile`] || '',
                fileExt: formData[`${key}FileExt`] || '',
                fileName: formData[`${key}FileName`] || '',
                documentTypeID: doc.documentTypeID
            };
        });


        
        const payload = {
            driverID: formData.driverID || '',
            driverName: formData.driverName || '',
            mobileNumber: formData.mobileNumber || '',
            emailID: formData.emailID || '',
            dob: formData.dob || '',
            drivingLicenseNo: formData.drivingLicenseNo || '',
            partner: formData.partner || '',
            gender: formData.gender || '',
            bloodGroup: formData.bloodGroup || '',
            alternateContactNo: formData.alternateContactNo || '',
            address: formData.address || '',
            drivingLicenseValidUpto: formData.drivingLicenseValidUpto || '',
            licenseIssuingAuthority: formData.licenseIssuingAuthority || '',
            vehicleNo: formData.vehicleNo || '',
            dateOfJoining: formData.dateOfJoining || '',
            experience: formData.experience || '',
            remarks: formData.remarks || '',
            showDocument: formData.showDocument,
            verified: false,
            driverDocuments
        };

        await dispatch(setSubLoading(true));
        let data = await ApiCall('/api/Vehicle/InsertUpdateDriverMaster', payload);
        await dispatch(setSubLoading(false));

        if (data.status === 'ERROR' || data.status === 'EXPIRED' || data.status === 'UNAUTHORIZED' || data.status === 'SUCCESS') {
            if (data.driverSaveAndVerified) {
                await NotificationSound(data.status, data.message, data.focus, inputrefs);
            } else {
                await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
            }
            if (data.status === 'SUCCESS') {
                setStausSubmitTime(data?.driverSaveAndVerified)
                setVerfiedByUser(data.verifiedBy)
                setVerfiedDateValue(data.verifiedDate)
            }
        }
    };

    const handleSubmitAndVerfiy = async () => {

        const driverDocuments = (documentUploadConfig || []).map(doc => {
            const key = doc.documentName.trim();
            return {
                documentName: key,
                isRequired: String(doc.isRequired).toLowerCase() === 'true',
                isDocumentNumberMandatory: String(doc.isDocumentNumberMandatory).toLowerCase() === 'true',
                documentNumber: formData[key] || '',
                uploadFile: formData[`${key}UploadFile`] || '',
                fileExt: formData[`${key}FileExt`] || '',
                fileName: formData[`${key}FileName`] || '',
                documentTypeID: doc.documentTypeID
            };
        });

        const payload = {
            driverID: formData.driverID || '',
            driverName: formData.driverName || '',
            mobileNumber: formData.mobileNumber || '',
            emailID: formData.emailID || '',
            dob: formData.dob || '',
            drivingLicenseNo: formData.drivingLicenseNo || '',
            partner: formData.partner || '',
            gender: formData.gender || '',
            bloodGroup: formData.bloodGroup || '',
            alternateContactNo: formData.alternateContactNo || '',
            address: formData.address || '',
            drivingLicenseValidUpto: formData.drivingLicenseValidUpto || '',
            licenseIssuingAuthority: formData.licenseIssuingAuthority || '',
            dateOfJoining: formData.dateOfJoining || '',
            experience: formData.experience || '',
            remarks: formData.remarks || '',
            showDocument: formData.showDocument,
            verified: true,
            driverDocuments
        };

        await dispatch(setSubLoading(true));
        let data = await ApiCall('/api/Partner/InsertUpdateDriverMaster', payload);
        await dispatch(setSubLoading(false));

        if (data.status === 'ERROR' || data.status === 'EXPIRED' || data.status === 'UNAUTHORIZED' || data.status === 'SUCCESS') {
            if (data.driverSaveAndVerified) {
                await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
            } else {
                await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
            }
            if (data.status === 'SUCCESS') {
                setStausSubmitTime(data?.driverSaveAndVerified)
                setVerfiedByUser(data.verifiedBy)
                setVerfiedDateValue(data.verifiedDate)
            }
        }
    };

    //--Initial state And function for modal--//
    const [showModalBox, setShowModalBox] = useState(false)
    const [fileExtension, setFileExtension] = useState('')
    const [base64FileData, setBase64FileData] = useState('')

    //--- for Modal Opening File start ----    //
    const base64ToBlob = (base64, mime) => {
        const byteChars = atob(base64);
        const byteArrays = [];
        for (let offset = 0; offset < byteChars.length; offset += 512) {
            const slice = byteChars.slice(offset, offset + 512);
            const byteNumbers = new Array(slice.length);
            for (let i = 0; i < slice.length; i++) {
                byteNumbers[i] = slice.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            byteArrays.push(byteArray);
        }
        return new Blob(byteArrays, { type: mime });
    };

    const generatePdfUrl = (base64) => {
        const blob = base64ToBlob(base64, 'application/pdf');
        return URL.createObjectURL(blob);

    }; const generateImageUrl = (base64String) => {
        return `data:image/${fileExtension};base64,${base64String}`;
    };


    const handleModalDocShowClose = async () => {
        await setShowModalBox(false)
        await setFileExtension('')
        await setBase64FileData('')
    };

    const handleShowDoc = async (base64File, ext) => {
        await setFileExtension(ext)
        await setBase64FileData(base64File)
        await setShowModalBox(true);
    }



    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Vehicle/DeleteDriverMaster', { driverID: ID }, getDriverMasterData, handleClear, '', inputrefs)
        await dispatch(setSubLoading(false))
    }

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
        setCallHandleGetDocName(false);
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Vehicle/EditDriverMaster', { driverID: id })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
        else {
            let record = editData.data
            const docFields = {};
            if (record.driverDocuments && Array.isArray(record.driverDocuments)) {
                record.driverDocuments.forEach(doc => {
                    const key = doc.documentName.trim();
                    docFields[key] = doc.documentNumber || '';
                    docFields[`${key}UploadFile`] = doc.uploadFile || '';
                    docFields[`${key}FileExt`] = doc.fileExt || '';
                    docFields[`${key}FileName`] = doc.fileName || '';
                });

                // Set the document config in state for rendering
                setDocumentUploadConfig(record.driverDocuments);
            }

            // Now update formData with both record + dynamic document fields
            setFormData(prev => ({
                ...prev,
                ...record,
                ...docFields
            }));
            setEditTimeHideButton(true)
            setStausEditTime(record.verified)
            setVerfiedByUser(record.verifiedBy)
            setVerfiedDateValue(record.verifiedDate)
        }

    }

    //--Grid Data Fetch Function--//
    const getDriverMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Vehicle/ShowDriverMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    }

    const handleChange1 = (event, value) => {
        getDriverMasterData(value);
    };



    //--for upload Doc Grid functions start--//

    const [documentUploadConfig, setDocumentUploadConfig] = useState([])

    const handleInputChange = (docKey, value) => {
        setFormData(prev => ({ ...prev, [docKey]: value }));
    };

    const handleFileUpload = (docKey, file) => {
        const maxFileSize = 2 * 1024 * 1024;
        if (file.size > maxFileSize) {
            NotificationSound('INFO', 'File size must be less than or equal to 2MB!', '', inputrefs);
            return;
        }
        const fileData = getFileNameAndExtension(file.name);
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64File = reader.result.split(',')[1];
            setFormData(prev => ({
                ...prev,
                [`${docKey}UploadFile`]: base64File,
                [`${docKey}FileExt`]: fileData.extension,
                [`${docKey}FileName`]: fileData.name
            }));
        };
    };

    const handleGetDocName = async (id) => {

        await dispatch(setSubLoading(true))
        let DataDoc = await ApiCall('/api/Vehicle/GetDocumentTypeFields', { PageName: 'DriverMaster' })
        await dispatch(setSubLoading(false))
        if (DataDoc.status === 'UNAUTHORIZED' || DataDoc.status === 'ERROR' || DataDoc.status === 'EXPIRED') {
            await NotificationSound(DataDoc.status, DataDoc.message, DataDoc.focus, inputrefs);
        }
        else {
            let record = DataDoc.data
            setDocumentUploadConfig(record?.documentTypeField)
        }
    }

    const handleDeleteRow = (index) => {
        const docKey = documentUploadConfig[index].documentName.trim();

        setFormData(prev => ({
            ...prev,
            [`${docKey}UploadFile`]: '',
            [`${docKey}FileExt`]: '',
            [`${docKey}FileName`]: '',
            [docKey]: '', //Docnumber
        }));
    };

    //--for upload Doc Grid functions End--//

    useEffect(() => {
        if (!DriverVerificationID && formData.showDocument && callHandleGetDocName) {
           
            handleGetDocName();
            setCallHandleGetDocName(false);
        }
    }, [formData.showDocument]);
    useEffect(() => {
        inputrefs.current['txtDriverName'].focus();
        document.title = 'Driver Master'
        getDriverMasterData();
    }, [sortConfig])


    useEffect(() => {
        if (DriverVerificationID) {
            handleEdit(DriverVerificationID)
        }
        else {
            handleClear()
        }
    }, [DriverVerificationID])




    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1 d-flex  justify-content-between'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Driver Master')}</h6>

                    {(editTimeHideButton) && (
                        <div style={{ fontFamily: 'var(--font-family)' }}>
                            {(stausEditTime || stausSubmitTime) ? (
                                <div style={{
                                    display: 'flex', alignItems: 'center', padding: '5px 14px', backgroundColor: '#e6ffed', border: '1px solid #a1e2b4', borderRadius: '8px', color: '#2e7d32',
                                    fontWeight: 600, boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                }}>
                                    <i className="fa-solid fa-circle-check" style={{ marginRight: '10px', color: '#34a853', fontSize: '13px' }}></i>
                                    <span style={{ fontWeight: 600, fontSize: '13px' }}>

                                        Verified By: <span>{verfiedByUser}</span> &nbsp;|&nbsp;
                                        Verified Date On: <span>{verfiedDateValue}</span>
                                    </span>
                                </div>
                            ) : (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '5px 14px',
                                    backgroundColor: '#fff4f4',
                                    border: '1px solid #f3bcbc',
                                    borderRadius: '8px',
                                    color: '#eb3838',
                                    fontWeight: 600,
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                                }}>
                                    <i className="fa-solid fa-hourglass-half" style={{ marginRight: '10px', fontSize: '13px', color: '#eb3838' }}></i>
                                    <span style={{ fontWeight: 600, fontSize: '13px' }}>Verification Pending</span>
                                </div>
                            )}
                        </div>
                    )}

                </div>

                <div className='card-body '>

                 

                    <div className='row  mb-2 mt-2'>
                        <div className="panel panel-primary">
                            <div className="panel-heading py-1 px-2" style={{ fontSize: '13px', fontWeight: '600', backgroundColor: 'var(--purple)', color: 'white' }}>Basic Driver Details</div>
                            <div className="panel-body pb-1 px-2" style={{ border: '1px solid var(--purple)' }} >
                                <div className='row'>
                                    <InputBox
                                        label='Driver Name'
                                        placeholder='Driver Name'
                                        required={true}
                                        inputrefs={inputrefs}
                                        id='txtDriverName'
                                        value={formData.driverName}
                                        maxLength='100'
                                        onChange={(e) => {
                                            setFormData({ ...formData, driverName: e.target.value })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtMobileNumber'].focus();
                                            }
                                        }}
                                    />
                                    <InputBox
                                        label='Mobile Number'
                                        placeholder='Mobile Number'
                                        inputrefs={inputrefs}
                                        id='txtMobileNumber'
                                        value={formData.mobileNumber}
                                        required={true}
                                        maxLength='10'
                                        onChange={(e) => {
                                            setFormData({ ...formData, mobileNumber: convertToNumber(e.target.value) })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtEmailID'].focus();
                                            }
                                        }}
                                    />
                                    <InputBox
                                        label='Email ID'
                                        placeholder='Email ID'
                                        inputrefs={inputrefs}
                                        id='txtEmailID'
                                        value={formData.emailID}

                                        maxLength='50'
                                        onChange={(e) => {
                                            setFormData({ ...formData, emailID: e.target.value })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtDOB'].focus();
                                            }
                                        }}
                                    />
                                    <DateBox
                                        inputrefs={inputrefs}
                                        label="DOB"
                                        placeholder="DOB"
                                        id='txtDOB'
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtDrivingLicenseNo'].focus()
                                            };
                                        }}
                                        required={true}
                                        selected={formData.dob === '' ? '' : new Date(formData.dob)}
                                        onChange={(e) => handleDateChange(e, setFormData, formData, 'dob')}
                                    />

                                    <InputBox
                                        label='Driving License No'
                                        placeholder='Driving License No'
                                        inputrefs={inputrefs}
                                        id='txtDrivingLicenseNo'
                                        value={formData.drivingLicenseNo}
                                        required={true}
                                        maxLength='16'
                                        onChange={(e) => {
                                            setFormData({ ...formData, drivingLicenseNo: e.target.value })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtGender'].focus();
                                            }
                                        }}
                                    />
                                    <SelectInputBox
                                        label='Gender'
                                        inputrefs={inputrefs}
                                        id='txtGender'
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') { inputrefs.current['txtBloodGroup'].focus() };
                                        }}

                                    >
                                        <option value=''>{`- ${FindTranslatedKey('Select')} -`}</option>
                                        <option value='Male'>Male</option>
                                        <option value='Female'>Female</option>
                                        <option value='Other'>Other</option>
                                    </SelectInputBox>

                                    <SelectInputBox
                                        label='Blood Group'
                                        inputrefs={inputrefs}
                                        id='txtBloodGroup'
                                        value={formData.bloodGroup}
                                        onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') { inputrefs.current['txtAlternateContactNo']?.focus(); }
                                        }}
                                    >
                                        <option value=''>{`- ${FindTranslatedKey('Select')} -`}</option>
                                        <option value='A+'>A+</option>
                                        <option value='A-'>A-</option>
                                        <option value='B+'>B+</option>
                                        <option value='B-'>B-</option>
                                        <option value='AB+'>AB+</option>
                                        <option value='AB-'>AB-</option>
                                        <option value='O+'>O+</option>
                                        <option value='O-'>O-</option>
                                    </SelectInputBox>

                                    <InputBox
                                        label='Alternate Contact No'
                                        placeholder='Alternate Contact No'
                                        inputrefs={inputrefs}
                                        id='txtAlternateContactNo'
                                        value={formData.alternateContactNo}

                                        maxLength='10'
                                        onChange={(e) => {
                                            setFormData({ ...formData, alternateContactNo: convertToContactNumber(e.target.value) })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtAddress'].focus();
                                            }
                                        }}
                                    />

                                    <InputBox
                                        label='Address'
                                        placeholder='Address'
                                        inputrefs={inputrefs}
                                        id='txtAddress'
                                        value={formData.address}

                                        maxLength='150'
                                        onChange={(e) => {
                                            setFormData({ ...formData, address: e.target.value })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtDrivingLicenseValidUpto'].focus();
                                            }
                                        }}
                                    />
                                    <DateBox
                                        inputrefs={inputrefs}
                                        label="Driving License Valid Upto"
                                        placeholder="Driving License Valid Upto"
                                        id='txtDrivingLicenseValidUpto'
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtLicenseIssuingAuthority'].focus()
                                            };
                                        }}

                                        selected={formData.drivingLicenseValidUpto === '' ? '' : new Date(formData.drivingLicenseValidUpto)}
                                        onChange={(e) => handleDateChange(e, setFormData, formData, 'drivingLicenseValidUpto')}
                                    />
                                    <InputBox
                                        label='License Issuing Authority'
                                        placeholder='License Issuing Authority'
                                        inputrefs={inputrefs}
                                        id='txtLicenseIssuingAuthority'
                                        value={formData.licenseIssuingAuthority}
                                        maxLength='150'
                                        onChange={(e) => {
                                            setFormData({ ...formData, licenseIssuingAuthority: e.target.value })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtVehicleNo'].focus();
                                            }
                                        }}
                                    />

                                    <AutoCompleteBoxNew
                                        label='Vehicle Number'
                                        placeholder='Vehicle Number'
                                        value={formData.vehicleNo ? formData.vehicleNo : ''}
                                        onChange={
                                            (event, newInputValue) => {
                                                newInputValue = newInputValue || '';
                                                if (event.type !== 'keydown') {
                                                    setFormData({ ...formData, vehicleNo: newInputValue, })
                                                }
                                            }}
                                        maxLength='50'

                                        inputrefs={inputrefs}
                                        id='txtVehicleNo'
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') { inputrefs.current['txtDateOfJoining'].focus() };
                                        }}
                                        contextKey={formData.partner}
                                        autocompleteType='GetVerifiedVehicleNo'
                                    />
                                </div>
                            </div>
                        </div>
                    </div>


                    <div className='row  mb-2 mt-2'>
                        <div className="panel panel-primary">
                            <div className="panel-heading py-1 px-2" style={{ fontSize: '13px', fontWeight: '600', backgroundColor: 'var(--purple)', color: 'white' }}>Employment Details</div>
                            <div className="panel-body pb-1 px-2" style={{ border: '1px solid var(--purple)' }} >
                                <div className='row'>
                                    <DateBox
                                        inputrefs={inputrefs}
                                        label="Date Of Joining"
                                        placeholder="Date Of Joining"
                                        id='txtDateOfJoining'
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtExperience'].focus()
                                            };
                                        }}

                                        selected={formData.dateOfJoining === '' ? '' : new Date(formData.dateOfJoining)}
                                        onChange={(e) => handleDateChange(e, setFormData, formData, 'dateOfJoining')}
                                    />
                                    <InputBox
                                        label='Experience (Years)'
                                        placeholder='Experience (Years)'
                                        inputrefs={inputrefs}
                                        id='txtExperience'
                                        value={formData.experience}
                                        maxLength='2'
                                        onChange={(e) => {
                                            setFormData({ ...formData, experience: convertToNumber(e.target.value) })
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                inputrefs.current['txtRemarks'].focus();
                                            }
                                        }}
                                    />

                                </div>
                            </div>
                        </div>
                    </div>


                    <div className='row  mb-2 mt-2'>
                        <div className="panel panel-primary mt-2">
                            <div className="panel-heading py-1 px-2" style={{ fontSize: '13px', fontWeight: '600', backgroundColor: 'var(--purple)', color: 'white' }}>
                                Document Upload for Verification
                                <input
                                    className='form-check-input'
                                    type='checkbox'
                                    id='txtShowDocument'
                                    style={{ marginLeft: '7px', marginTop: '0px' }}
                                    checked={formData.showDocument}
                                    onChange={(e) => {
                                        const checkValue = e.target.checked;

                                        if (!checkValue) {
                                            const clearedFields = { showDocument: false };

                                            if (Array.isArray(documentUploadConfig)) {
                                                documentUploadConfig.forEach(doc => {
                                                    const docKey = doc?.documentName?.trim();
                                                    if (!docKey) return;

                                                    clearedFields[docKey] = '';
                                                    clearedFields[`${docKey}UploadFile`] = '';
                                                    clearedFields[`${docKey}FileExt`] = '';
                                                    clearedFields[`${docKey}FileName`] = '';
                                                });
                                            }

                                            setFormData(prev => ({
                                                ...prev,
                                                ...clearedFields
                                            }));
                                        } else {
                                            setFormData(prev => ({
                                                ...prev,
                                                showDocument: true
                                            }));
                                        }
                                    }}

                                />
                            </div>
                            {formData.showDocument ? <>
                                <div className="panel-body pb-1 px-2" style={{ border: '1px solid var(--purple)' }}>
                                    <div className='row'>
                                        <div className="table-responsive main-table" style={{ maxHeight: '259px', overflowY: 'auto' }}>
                                            <table className="table table-bordered mt-2">
                                                <thead>
                                                    <tr>
                                                        <th style={{ fontWeight: 'bolder' }}>Document Type Name</th>
                                                        <th>Document Number</th>
                                                        <th>File Uploader <span style={{ color: 'red', fontWeight: 700 }}>(Please upload a file smaller than 2MB.)</span></th>
                                                        {documentUploadConfig?.some(doc => {
                                                            const key = doc?.documentName?.trim();
                                                            return key && formData[`${key}UploadFile`];
                                                        }) && (
                                                            <>
                                                                <th>View</th>
                                                                <th>Delete</th>
                                                            </>
                                                        )}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {documentUploadConfig?.map((doc, index) => {
                                                        const docKey = doc.documentName.trim();
                                                        const label = docKey;
                                                        const fileData = formData[`${docKey}UploadFile`];
                                                        const fileExt = formData[`${docKey}FileExt`];
                                                        const isAnyFileUploaded = documentUploadConfig?.some(doc => {
                                                            const key = doc?.documentName?.trim();
                                                            return key && formData[`${key}UploadFile`];
                                                        });
                                                        return (
                                                            <tr key={index}>
                                                                <td>
                                                                    {label}
                                                                    {(doc.isRequired === 'True' || doc.isRequired === true || doc.isRequired === 'true') ? (
                                                                        <span style={{ color: "red" }}> *</span>
                                                                    ) : null}

                                                                </td>

                                                                <td>
                                                                    <InputBox
                                                                        style={{ minWidth: "100px" }}
                                                                        inputrefs={inputrefs}
                                                                        divclassname='text-center'
                                                                        label=''
                                                                        disabled={(doc.isDocumentNoRequired === 'False' || doc.isDocumentNoRequired === false || doc.isDocumentNoRequired === 'false')}
                                                                        placeholder={`${label} Document No.`}
                                                                        id={`tx${index + 1}`}
                                                                        value={formData[docKey] || ''}
                                                                        maxlength='250'
                                                                        onChange={(e) => handleInputChange(docKey, e.target.value)}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <FileUploader
                                                                        classes="upload-section file-uploader"
                                                                        label={`Upload ${label}`}
                                                                        handleChange={(file) => handleFileUpload(docKey, file)}
                                                                        name={`upload_${docKey}`}
                                                                        types={["JPG", "PNG", "PDF", "JPEG"]}
                                                                        children={
                                                                            <FileUploadChild
                                                                                label=""
                                                                                message={
                                                                                    formData[`${docKey}FileName`]
                                                                                        ? `${formData[`${docKey}FileName`]}.${formData[`${docKey}FileExt`]}`
                                                                                        : ''
                                                                                }
                                                                                types={["JPG", "PNG", "PDF", "JPEG"]}
                                                                            />
                                                                        }
                                                                    />
                                                                </td>
                                                                {isAnyFileUploaded && (
                                                                    <>
                                                                        <td>
                                                                            {fileData && fileExt && (
                                                                                <span onClick={() => handleShowDoc(fileData, fileExt)}>
                                                                                    {fileExt.toLowerCase() === 'pdf'
                                                                                        ? <i title='Open File' style={{ cursor: 'pointer' }} className="fa-solid fa-file-pdf font-weight-bolder text-danger"></i>
                                                                                        : <FaFileImage title='Open File' style={{ color: "#418FDE", cursor: 'pointer' }} />}
                                                                                </span>
                                                                            )}
                                                                        </td>

                                                                        <td>
                                                                            {fileData && fileExt && (
                                                                                <i className="fa-solid fa-trash text-danger" style={{ cursor: 'pointer' }} title={`${label} Delete`} onClick={() => handleDeleteRow(index)}></i>
                                                                            )}
                                                                        </td>
                                                                    </>
                                                                )}
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </> : <></>}
                        </div>
                    </div>

                    <div className='row'>
                        <div className='col-md-3 mb-1'>
                            <label className="form-label mb-1">Remarks</label>
                            <textarea
                                className="form-control"
                                placeholder="Remarks"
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

                    <div className='row pb-1 mt-2'>


                        <FormButton
                            id='btnSave'
                            inputrefs={inputrefs}
                            handleSubmit={handleSubmit}
                            handleExport={async () => {
                                await dispatch(setSubLoading(true))
                                await handleDownloadExcel('/api/Vehicle/ShowDriverMaster', filterData, 'Driver Master')
                                await dispatch(setSubLoading(false))
                            }}
                            handleClear={handleClear} />

                    </div>

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'DriverMaster'}
                loading={loading}
                handleFilter={() => {
                    getDriverMasterData()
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

            <Dialog
                open={showModalBox}
                onClose={handleModalDocShowClose}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                maxWidth={false}
                sx={{
                    "& .MuiDialog-container": {
                        "& .MuiPaper-root": {
                            width: "100%",
                            maxWidth: "800px",
                        }

                    },
                    "& .css-hz1bth-MuiDialog-container": {
                        alignItems: 'start'
                    },
                    "& .MuiPaper-root": {
                        width: '95vw',
                        maxWidth: '1000px',
                        borderRadius: '8px',
                    },
                }}>

                <DialogTitle id="alert-dialog-title" className="py-1 px-2 border-bottom d-flex justify-content-between align-items-center" >
                    <div style={{ fontWeight: 500 }}>Document View </div>
                    <div className="d-flex align-items-center gap-3">
                        <i className="fa-solid fa-xmark" onClick={handleModalDocShowClose} title="Close" style={{ cursor: 'pointer', fontSize: '20px', backgroundColor: 'red', padding: '2px', borderRadius: '5px' }} />
                    </div>
                </DialogTitle>

                <DialogContent className='main-card px-0 m-2 py-1' style={{ boxShadow: 'none', }} >

                    {fileExtension === 'pdf' ? (
                        <iframe
                            title="PDF Preview"
                            src={generatePdfUrl(base64FileData)}
                            style={{ width: '100%', height: '700px', border: 'none' }}
                        />
                    ) : (
                        <img
                            src={generateImageUrl(base64FileData)}
                            alt="File Preview"
                            style={{ width: '100%', height: 'auto', objectFit: 'contain', }}

                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}

export default DriverMaster;