import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, DropDownData, FindTranslatedKey, convertToNumber, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel, } from "../../CommonComponents/ExportData";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";

import { AutoCompleteBoxNew, FormButton, InputBox, Switch, } from "../../CommonComponents/InputBox";

import { Table } from "../../CommonComponents/Table";


const PartyMaster = ({ menuText }) => {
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
        partyMasterID: "",
        partyName: "",
        contactPerson: "",
        mobileNumber: "",
        emailID: "",
        address1: "",
        address2: "",
        country:"",
        city: "",
        state: "",
        pinCode: "",
        gstNumber: "",
        panNumber: "",
        active:true
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            partyMasterID: "",
            partyName: "",
            contactPerson: "",
            mobileNumber: "",
            emailID: "",
            address1: "",
            address2: "",
            country: "",
            city: "",
            state: "",
            pinCode: "",
            gstNumber: "",
            panNumber: "",
            active: true
        });
        filterData.SearchText = ''

        setSortConfig({ SortColumn: null, SortOrder: null })

        inputrefs.current['txtPartyName']?.focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdatePartyMaster', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeletePartyMaster', { PartyMasterID: ID }, getPartyMasterData, handleClear, '', inputrefs)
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
        let editData = await ApiCall('/api/Master/EditPartyMaster', { PartyMasterID: id })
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
    const getPartyMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowPartyMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
        getPartyMasterData(value);
    };



    useEffect(() => {
        getPartyMasterData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Party Master'
        inputrefs.current['txtPartyName']?.focus();
    }, [])




    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Party Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>
                            <InputBox
                                divclassname='col-md-3 col-sm-6'
                                label='Party Name'
                                placeholder='Party Name'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtPartyName'
                                value={formData.partyName}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, partyName: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtContactPerson']?.focus();
                                    }
                                }}
                               
                            />



                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Contact Person'
                                placeholder='Contact Person'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtContactPerson'
                                value={formData.contactPerson}
                                maxLength='50'
                                onChange={(e) => { setFormData({ ...formData, contactPerson: e.target.value }) }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtMobileNumber']?.focus();
                                    }
                                }} 
                            />



                            <InputBox
                                divclassname='col-md-3 col-sm-6 mb-3'
                                label='Mobile Number'
                                placeholder='Mobile Number'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtMobileNumber'
                                maxLength='10'
                                value={formData.mobileNumber}
                                onChange={(e) => { setFormData({ ...formData, mobileNumber: convertToNumber(e.target.value) }) }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtEmailID']?.focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6'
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
                                        inputrefs.current['txtAddress1']?.focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 '
                                label='Address 1'
                                inputrefs={inputrefs}
                                id='txtAddress1'
                                placeholder="Address1"
                                required
                                value={formData.address1}
                                onChange={(e) => setFormData({
                                    ...formData, address1: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtAddress2']?.focus() };
                                }}

              

                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 '
                                label='Address 2'
                                inputrefs={inputrefs}
                                id='txtAddress2'
                                placeholder="Address2"
                                value={formData.address2}
                                onChange={(e) => setFormData({
                                    ...formData, address2: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtCountry']?.focus() };
                                }}
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-3 col-sm-6 mb-2'
                                label='Country'
                                placeholder='Country'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtCountry'
                                value={formData.country}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, country: newInputValue, stateCode: '', city: '', pinCode: '' })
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
                                value={formData.state}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, state: newInputValue, city: '', pinCode: '' })
                                        }
                                    }}
                                contextKey={formData.country}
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
                                contextKey={formData.state}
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
                                        inputrefs.current['txtGSTNumber'].focus();
                                    }
                                }}
                                autocompleteType='GetPinCode_CityWise'
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 '
                                label='GST Number'
                                inputrefs={inputrefs}
                                id='txtGSTNumber'
                                required
                                placeholder="GST Number"
                                value={formData.gstNumber}
                                onChange={(e) => setFormData({
                                    ...formData, gstNumber: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtPANNumber']?.focus() };
                                }}
                            />

                            <InputBox
                                divclassname='col-md-3 col-sm-6 '
                                label='PAN Number'
                                inputrefs={inputrefs}
                                id='txtPANNumber'
                                placeholder="PAN Number"
                              
                                value={formData.panNumber}
                                onChange={(e) => setFormData({
                                    ...formData, panNumber: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtActive']?.focus() };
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
                                    e.preventDefault();
                                    if (e.key === 'Enter') { inputrefs.current['btnSave']?.focus() };
                                }}
                            />
                        </div>


                        <div className='row pb-1'>
                            <FormButton
                                id='btnSave'
                                inputrefs={inputrefs}
                                handleSubmit={handleSubmit}
                                handleExport={async () => {
                                    await dispatch(setSubLoading(true))
                                    await handleDownloadExcel('/api/Master/ShowPartyMaster', filterData, 'PartyMaster')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>


                   

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'PartyMaster'}
                loading={loading}
                handleFilter={() => {
                    getPartyMasterData()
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
export default PartyMaster;