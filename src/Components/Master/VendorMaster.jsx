import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { ApiCall, FindTranslatedKey, convertToNumber, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { AutoCompleteBoxNew, FormButton, InputBox, SelectInputBox, Switch, } from "../../CommonComponents/InputBox";
import { Table } from "../../CommonComponents/Table";
import { FileUploader } from "react-drag-drop-files";
import { FileUploadChild } from "../../CommonComponents/CustomHooks";
import { setSubLoading } from "../../Redux/Services/AuthSlice";

const VendorMaster = ({ menuText }) => {
    const dispatch = useDispatch();
    const inputrefs = useRef([]);

    // Initial States
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData);
    const [contactForm, setContactForm] = useState({
        name: "",
        department: "",
        contactMobileNo: "",
        contactEmailID: ""
    })
    const [vendorContactDetails, setVendorContactDetails] = useState([])
    const [isEdit, setIsEdit] = useState(false);
    const [editIndex, setEditIndex] = useState(null);
    const initialForm = {
        vendorId: '',
        vendorCode: '',
        vendorName: '',
        vendorAlias: '',
        address1: '',
        address2: '',
        countryCode: '',
        stateCode: '',
        city: '',
        pinCode: '',
        emailID: '',
        mobileNo: '',
        taxID: '',
        bankName: "",
        bankAddress: "",
        accountNumber: "",
        accountHolderName: "",
        ifscCode: "",
        active: true
    }
    const [formData, setFormData] = useState(initialForm)

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData(initialForm);
        filterData.SearchText = '';
        setVendorContactDetails([])
        handleClearContactDetails()
        inputrefs.current['txtVendorCode'].focus();
        setSortConfig({ SortColumn: null, SortOrder: null });
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateVendorMaster', { ...formData, vendorContactDetails })
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };

    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteVendorMaster', { vendorId: ID }, getVendorMasterData, handleClear, '', inputrefs)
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
        let editData = await ApiCall('/api/Master/EditVendorMaster', { vendorId: id })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
        else {
            let record = editData.data
            setFormData((pre) => ({
                ...pre, ...record
            }))
            let tempData = record?.vendorContactDetails?.length > 0 ? record.vendorContactDetails : []
            setVendorContactDetails(tempData)
            handleClearContactDetails();
        }
    };

    //-- Grid data function--//
    const getVendorMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowVendorMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
        getVendorMasterData(value);
    };



    useEffect(() => {
        getVendorMasterData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Vendor Master'
        inputrefs.current['txtVendorCode'].focus();
    }, [])

    // -----------  Handle Add Contact Details Start -------------//

    // Handle ADD/UPDATE
    const handleAddContactDetails = async (e) => {
        e.preventDefault();

        const fields = [
            { key: 'name', id: 'txtName', label: 'Name' },
            { key: 'department', id: 'txtDepartment', label: 'Department' },
            { key: 'contactMobileNo', id: 'txtContactMobileNo', label: 'Mobile Number' },
            { key: 'contactEmailID', id: 'txtContactEmailID', label: 'Email ID' },
        ];

        const contact = contactForm

        const invalidField = fields.find(f =>
            !contact[f.key]?.toString().trim()
        );

        if (invalidField) {
            inputrefs.current[invalidField.id]?.focus();

            await NotificationSound(
                'ERROR',
                `Please enter ${invalidField.label}`,
                invalidField.id,
                inputrefs
            );
            return;
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(contact.contactEmailID.trim())) {
            inputrefs.current.txtContactEmailID?.focus();

            await NotificationSound(
                'ERROR',
                'Please enter a valid email address',
                'txtContactEmailID',
                inputrefs
            );
            return;
        }


        if (isEdit) {
            setVendorContactDetails(prev =>
                prev.map((item, index) =>
                    index === editIndex ? { ...contact } : item
                )
            );
            handleClearContactDetails()
        } else {
            setVendorContactDetails(prev => [...prev, { ...contact }]);
            handleClearContactDetails()
        }

    };

    const handleClearWithSwal = async (index) => {
        const result = await Swal.fire({
            title: FindTranslatedKey("Are you sure?"),
            text: FindTranslatedKey("Do you want to delete this record?"),
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: FindTranslatedKey("Yes, delete it!"),
            cancelButtonText: FindTranslatedKey('Cancel'),
            keydownListenerCapture: true,
            stopKeydownPropagation: false,
        });

        if (result.isConfirmed) {
            await handleContactDelete(index);
            await NotificationSound("SUCCESS", "Contact Details has been deleted successfully.", "txtName")
        }
       
    };

    // Handle Delete contact Details
    const handleContactDelete = (index) => {

        setVendorContactDetails(prev => prev.filter((_, i) => i !== index));
    };

    // Handle Edit contact Details
    const handleContactEdit = (index) => {
        setContactForm(vendorContactDetails[index])
        console.log("vendorContactDetails[index]",vendorContactDetails[index])
        setIsEdit(true);
        setEditIndex(index);
    }

    // Handle RESET
    const handleClearContactDetails = () => {
        setContactForm({
            name: "",
            department: "",
            contactMobileNo: "",
            contactEmailID: ""
        })
        setIsEdit(false);
        setEditIndex(null);
    }
    // -----------  Handle Add Contact Details END -------------//

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Vendor Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Vendor Code'
                                placeholder='Vendor Code'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtVendorCode'
                                value={formData.vendorCode}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, vendorCode: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtVendorName'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Vendor Name'
                                placeholder='Vendor Name'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtVendorName'
                                value={formData.vendorName}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, vendorName: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtVendorAlias'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Vendor Alias'
                                placeholder='Vendor Alias'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtVendorAlias'
                                value={formData.vendorAlias}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, vendorAlias: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtAddress1'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Address1'
                                placeholder='Address1'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtAddress1'
                                value={formData.address1}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, address1: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtAddress2'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Address2'
                                placeholder='Address2'
                                inputrefs={inputrefs}
                                id='txtAddress2'
                                value={formData.address2}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, address2: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtCountry'].focus();
                                    }
                                }}
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Country'
                                placeholder='Country'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtCountry'
                                value={formData.countryCode}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, countryCode: newInputValue, stateCode: '', city: '', pinCode: '' })
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtState'].focus();
                                    }
                                }}
                                autocompleteType='GetCountryData'
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='State'
                                placeholder='State'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtState'
                                value={formData.stateCode}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, stateCode: newInputValue, city: '', pinCode: '' })
                                        }
                                    }}
                                contextKey={formData.countryCode}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtCity'].focus();
                                    }
                                }}
                                autocompleteType='GetStateData'
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='City'
                                placeholder='City'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtCity'
                                value={formData.city}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, city: newInputValue, pinCode: '' })
                                        }
                                    }}
                                contextKey={formData.stateCode}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtPinCode'].focus();
                                    }
                                }}
                                autocompleteType='GetCity_StateWise'
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Pin Code'
                                placeholder='Pin Code'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtPinCode'
                                value={formData.pinCode}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, pinCode: newInputValue, })
                                        }
                                    }}
                                contextKey={formData.city}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtEmailID'].focus();
                                    }
                                }}
                                autocompleteType='GetPinCode_CityWise'
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Email ID'
                                placeholder='Email ID'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtEmailID'
                                value={formData.emailID}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, emailID: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtMobileNo'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Mobile Number'
                                placeholder='Mobile Number'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtMobileNo'
                                value={formData.mobileNo}
                                maxLength='10'
                                onChange={(e) => {
                                    setFormData({ ...formData, mobileNo: convertToNumber(e.target.value) })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtTaxID'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Tax ID'
                                placeholder='Tax ID'
                             
                                inputrefs={inputrefs}
                                id='txtTaxID'
                                value={formData.taxID}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, taxID: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtActive']?.focus();
                                    }
                                }}
                            />



                            <Switch
                                divclassname='col-md-3 col-sm-6 '
                                label='Active'
                                inputrefs={inputrefs}
                                id='txtActive'
                                checked={formData.active}
                                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { e.preventDefault(); inputrefs.current['txtName'].focus() };
                                }}
                            />

                        </div>



                        <div className="col-md-12 col-lg-12 mb-1 bg-white rounded-3 shadow-sm sectionArea" style={{ "--section-border-color": "red" }} >

                            <div className='card-header mb-1'>
                                <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Contact Details')}</h6>
                            </div>


                            <div className="row w-100 ms-2 pb-2" >

                                <InputBox
                                    divclassname='col-md-2 col-sm-6'
                                    label='Name'
                                    placeholder='Name'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtName`}
                                    value={contactForm.name}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setContactForm({
                                            ...contactForm,
                                            name: e.target.value

                                        })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtDepartment']?.focus();
                                        }
                                    }}
                                />

                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Department'
                                    placeholder='Department'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtDepartment`}
                                    value={contactForm.department}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setContactForm({
                                            ...contactForm,
                                            department: e.target.value

                                        })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtContactMobileNo']?.focus();
                                        }
                                    }}
                                />
                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Mobile Number'
                                    placeholder='Mobile Number'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtContactMobileNo`}
                                    value={contactForm.contactMobileNo}
                                    maxLength='10'
                                    onChange={(e) => {
                                        setContactForm({
                                            ...contactForm,
                                            contactMobileNo: convertToNumber(e.target.value)

                                        })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtContactEmailID']?.focus();
                                        }
                                    }}
                                />

                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Email ID'
                                    placeholder='Email ID'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtContactEmailID`}
                                    value={contactForm.contactEmailID}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setContactForm({
                                            ...contactForm,
                                            contactEmailID: e.target.value

                                        })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            inputrefs.current['btn-save']?.focus();
                                        }
                                    }}
                                />
                                <div className="col-md-3 col-sm-6" style={{ marginTop: '19.5px' }}>
                                    <FormButton
                                        id="btn-save"
                                        savetext={isEdit ? "Update" : "Add"}
                                        Export={false}
                                        inputrefs={inputrefs}
                                        handleSubmit={handleAddContactDetails}
                                        handleClear={() => {
                                            setContactForm({
                                                name: "",
                                                department: "",
                                                contactMobileNo: "",
                                                contactEmailID: ""
                                            })
                                        }}
                                    />
                                </div>



                            </div>


                            <div className="m-2">

                                {vendorContactDetails.length > 0 && (
                                    <div className="table-responsive p-2 pt-0 px-0">
                                        <table className="table table-bordered table-striped mb-0 modaltable">
                                            <thead>
                                                <tr className="table_heading tableheader text-nowrap">
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("Action")}</th>
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("name")}</th>
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("Department")}</th>
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("Mobile Number")}</th>
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("Email ID")}</th>

                                                </tr>
                                            </thead>
                                            <tbody>

                                                {vendorContactDetails?.map((data, index) => (
                                                    <tr className="text-start data-table-font" key={index} >
                                                        <td>
                                                            <div className="cursor-pointer text-start">
                                                                <i

                                                                    className="fa-regular fa-pen-to-square text-success me-2"
                                                                    onClick={() => handleContactEdit(index)}

                                                                ></i>
                                                                <i

                                                                    className="fa-regular fa-trash-can text-danger me-2"
                                                                    onClick={() => handleClearWithSwal(index)}

                                                                ></i>
                                                            </div>
                                                        </td>

                                                        <td>{data.name}</td>
                                                        <td>{data.department}</td>
                                                        <td>{data.contactMobileNo}</td>
                                                        <td>{data.contactEmailID}</td>

                                                    </tr>

                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                )}


                            </div>


                        </div>

                        <div className="col-md-12 col-lg-12 mb-1 mt-3 bg-white rounded-3 shadow-sm sectionArea" style={{ "--section-border-color": "purple" }} >
                            <div className='card-header mb-1'>
                                <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Bank Details')}</h6>
                            </div>


                            <div className="row w-100 align-items-end ms-2 py-2 " >

                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Account Holder Name'
                                    placeholder='Account Holder Name'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtAccountHolderName`}
                                    value={formData.accountHolderName}
                                    maxLength='50'
                                    onChange={(e) => {


                                        setFormData(
                                            {
                                                ...formData,
                                                accountHolderName: e.target.value
                                            }
                                        )
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtAccountNumber']?.focus();
                                        }
                                    }}
                                />

                                <InputBox
                                    divclassname='col-md-2 col-sm-6'
                                    label='Account Number'
                                    placeholder='Account Number'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtAccountNumber`}
                                    value={formData.accountNumber}
                                    maxLength='20'
                                    onChange={(e) => {
                                        setFormData(
                                            {
                                                ...formData,
                                                accountNumber: convertToNumber(e.target.value)
                                            }
                                        )
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtBankName']?.focus();
                                        }
                                    }}
                                />


                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Bank Name'
                                    placeholder='Bank Name'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtBankName`}
                                    value={formData.bankName}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setFormData(
                                            {
                                                ...formData,
                                                bankName: e.target.value
                                            }
                                        )
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtBankAddress']?.focus();
                                        }
                                    }}
                                />
                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Bank Address'
                                    placeholder='Bank Address'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtBankAddress`}
                                    value={formData.bankAddress}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setFormData(
                                            {
                                                ...formData,
                                                bankAddress: e.target.value
                                            }
                                        )
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtIFSCCode']?.focus();
                                        }
                                    }}
                                />
                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='IFSC Code'
                                    placeholder='IFSC Code'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtIFSCCode`}
                                    value={formData.ifscCode}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setFormData(
                                            {
                                                ...formData,
                                                ifscCode: e.target.value
                                            }
                                        )
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault()
                                            inputrefs.current['btnSave']?.focus();
                                        }
                                    }}
                                />



                            </div>

                        </div>

                        <div className='row pb-1 mt-4'>
                            <FormButton
                                id='btnSave'
                                inputrefs={inputrefs}
                                handleSubmit={handleSubmit}
                                handleExport={async () => {
                                    await dispatch(setSubLoading(true))
                                    await handleDownloadExcel('/api/Master/ShowVendorMaster', filterData, 'VendorMaster')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'VendorMaster'}
                loading={loading}
                handleFilter={() => {
                    getVendorMasterData()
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
export default VendorMaster;