import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, FindTranslatedKey, convertToNumber, deleteData, getDateAndTime, handleDateChange, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel, } from "../../CommonComponents/ExportData";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";

import { AutoCompleteBoxNew, DateBox, FormButton, InputBox, SelectInputBox, } from "../../CommonComponents/InputBox";

import { Table } from "../../CommonComponents/Table";
import Swal from "sweetalert2";

const Trips = ({ menuText }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)

    //LR FORM
    const [lrForm, setLRForm] = useState({
        lrNo: "",
        weight: "",
        materialDetails: ""
    })

    const [tripsLRDetails, setTripsLRDetails] = useState([]);
    const [isEdit, setIsEdit] = useState(false);
    const [editIndex, setEditIndex] = useState(null);

    const [formData, setFormData] = useState({
        tripsID: "",
        tripNo: "System Generated",
        tripDate: getDateAndTime().date,
        client: "",
        vehicleNo: "",
        driver: "",
        tripType: "",
        routeName: "",
        route: "",
        billing: "",
        amount: "",
        remarks: ""
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            tripsID: "",
            tripNo: "System Generated",
            tripDate: getDateAndTime().date,
            client: "",
            vehicleNo: "",
            driver: "",
            tripType: "",
            route: "",
            billing: "",
            amount: "",
            remarks: ""
        });
        filterData.SearchText = ''
        setTripsLRDetails([]);
        handleClearlrFormDetail();
        setSortConfig({ SortColumn: null, SortOrder: null })

        inputrefs.current['txtTripDate']?.focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateTripsMaster', { ...formData, tripsLRDetails })
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteTripsMaster', { tripsID: ID }, getTripData, handleClear, '', inputrefs)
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
        let editData = await ApiCall('/api/Master/EditTripsMaster', { tripsID: id })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
        else {
            let record = editData.data
            setFormData((pre) => ({
                ...pre, ...record
            }))
            let tempData = record?.tripsLRDetails?.length > 0 ? record.tripsLRDetails : []
            setTripsLRDetails(tempData)
            handleClearlrFormDetail();
        }
    };

    //-- GET TRIP DATA  function--//
    const getTripData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowTripsMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };
    const getContractRateData = async (data) => {

      

        setLoading(true);

        let res = await ApiCall('/api/Master/GetRouteContractRate', data);

        setLoading(false);

        if (res?.Data) {
          
            setFormData(prev => ({
                ...prev,
                amount: res.Data[0].Amount || 0
            }));
        }

        if (res.Status === 'EXPIRED') {
            await NotificationSound(res.Status, res.Message, res.focus, inputrefs);
        }
    };
    const handleChange1 = (event, value) => {
        getTripData(value);
    };



    useEffect(() => {
        getTripData();
        
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Trip'
        inputrefs.current['txtTripDate']?.focus();
    }, [])

    // -----------  Handle Add LR Details Start -------------//

    // Handle ADD/UPDATE
    const handleAddContactDetails = async (e) => {
        e.preventDefault();

        const fields = [
            { key: 'lrNo', id: 'txtLRNo', label: 'LR No' },
            { key: 'weight', id: 'txtWeight', label: 'Weight' },
            { key: 'materialDetails', id: 'txtMaterialDetails', label: 'Material Details' },
        ];

        const lr = lrForm

        const invalidField = fields.find(f =>
            !lr[f.key]?.toString().trim()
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



        if (isEdit) {
            setTripsLRDetails(prev =>
                prev.map((item, index) =>
                    index === editIndex ? { ...lr } : item
                )
            );
            handleClearlrFormDetail()
        } else {
            setTripsLRDetails(prev => [...prev, { ...lr }]);
            handleClearlrFormDetail()
        }

    };


    //CUSTOM LR CLEAR NOTIFICATION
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
            await handlelrDelete(index);
            await NotificationSound("SUCCESS", "LR Details has been deleted successfully.", "txtName")
        }

    };

    // Handle Delete LRTabledetails
    const handlelrDelete = (index) => {

        setTripsLRDetails(prev => prev.filter((_, i) => i !== index));
    };

    // Handle Edit LRTableDetails
    const handlelrEdit = (index) => {
        setLRForm(tripsLRDetails[index])

        setIsEdit(true);
        setEditIndex(index);
    }

    // Handle RESET
    const handleClearlrFormDetail = () => {
        setLRForm({
            lrNo: "",
            weight: "",
            materialDetails: ""
        })
        setIsEdit(false);
        setEditIndex(null);
    }
    // -----------  Handle Add/Update LR Details END -------------//

    const formatINR = (amount) => {
        return new Intl.NumberFormat('en-IN').format(amount);
    };

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Trips')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>
                            <InputBox
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Trip No'
                                placeholder="System Generated"
                                disabled
                                inputrefs={inputrefs}
                                id='txtTripNo'
                                value={formData.tripNo}
                                maxLength='25'
                                onChange={(e) => {
                                    setFormData({ ...formData, tripNo: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtTripDate']?.focus();
                                    }
                                }}
                            />

                            <DateBox
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Trip Date'
                                placeholder='Trip Date'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtTripDate'
                                maxLength='50'
                                selected={formData.tripDate}
                                onChange={(e) => handleDateChange(e, setFormData, formData, 'tripDate')}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtClient']?.focus();
                                    }
                                }}
                            />

                            {/*<InputBox*/}
                            {/*    divclassname='col-md-2 col-sm-6 mb-3'*/}
                            {/*    label='Client'*/}
                            {/*    placeholder='Client'*/}
                            {/*    required={true}*/}
                            {/*    inputrefs={inputrefs}*/}
                            {/*    id='txtClient'*/}
                            {/*    value={formData.client}*/}
                            {/*    maxLength='20'*/}
                            {/*    onChange={(e) => {*/}
                            {/*        setFormData({ ...formData, client: e.target.value })*/}
                            {/*    }}*/}
                            {/*    onKeyDown={(e) => {*/}
                            {/*        if (e.key === 'Enter') {*/}
                            {/*            inputrefs.current['txtVehicleNo']?.focus();*/}
                            {/*        }*/}
                            {/*    }}*/}
                            {/*/>*/}
                            <AutoCompleteBoxNew
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Client'
                                placeholder='Client'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtClient'
                                value={formData.client}
                                maxLength='20'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, client: newInputValue })
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtVehicleNo']?.focus();
                                    }
                                }}
                                autocompleteType='GetClient'
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Vehicle No'
                                placeholder='Vehicle No'
                                required={true}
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
                                        inputrefs.current['txtDriver']?.focus();
                                    }
                                }}
                                autocompleteType='GetVehicleNo'
                            />


                            <AutoCompleteBoxNew
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Diver'
                                placeholder='Driver'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtDriver'
                                value={formData.driver}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, driver: newInputValue })
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtTripType']?.focus();
                                    }
                                }}
                                autocompleteType='GetDrivers'
                            />

                            <SelectInputBox
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Trip Type'
                                inputrefs={inputrefs}
                                id='txtTripType'
                                required
                                value={formData.tripType}
                                onChange={(e) => setFormData({
                                    ...formData, tripType: e.target.value,

                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtRoute']?.focus() };
                                }}

                            >
                                <option value=''> - Select - </option>
                                <option value='oneWay'> One Way </option>
                                <option value="roundWay">Round Trip </option>

                            </SelectInputBox>
                            <SelectInputBox
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Route'
                                inputrefs={inputrefs}
                                id='txtRoute'
                                required
                                value={formData.route}
                                onChange={(e) => setFormData({
                                    ...formData, route: e.target.value,
                                    origin: "", destination: "", routeName: ""
                                })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        formData.route === "Direct" ?
                                            inputrefs.current['txtOrigin']?.focus() :
                                            formData.route === "Via" ?
                                                inputrefs.current['txtRouteName']?.focus() :
                                                inputrefs.current['txtLRNo']?.focus() 

                                    };
                                }}

                            >
                            <option value=''> - Select - </option>
                            <option value='Direct'> Direct </option>
                            <option value="Via"> Via </option>

                        </SelectInputBox>

                        {
                            formData.route === "Direct" &&

                            <>
                                <AutoCompleteBoxNew
                                    divclassname='col-md-2 col-sm-6 mb-3'
                                    label='Origin'
                                    placeholder='Origin'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id='txtOrigin'
                                    value={formData.origin}
                                    maxLength='50'
                                    onChange={
                                        (event, newInputValue) => {
                                            newInputValue = newInputValue || '';
                                            if (event.type !== 'keydown') {
                                                setFormData({ ...formData, origin: newInputValue })
                                            }
                                        }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtDestination']?.focus();
                                        }
                                    }}
                                    autocompleteType='GetCityName'
                                />

                                <AutoCompleteBoxNew
                                    divclassname='col-md-2 col-sm-6 mb-3'
                                    label='Destination'
                                    placeholder='Destination'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id='txtDestination'
                                    value={formData.destination}
                                    maxLength='50'
                                    onChange={
                                        (event, newInputValue) => {
                                            newInputValue = newInputValue || '';
                                            if (event.type !== 'keydown') {
                                                setFormData({ ...formData, destination: newInputValue })
                                            }
                                        }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtLRNo']?.focus();
                                        }
                                    }}
                                    autocompleteType='GetCityName'
                                />

                            </>


                        }


                        {
                            formData.route === "Via" &&

                            <>
                                <AutoCompleteBoxNew
                                    divclassname='col-md-2 col-sm-6 mb-3'
                                    label='Route Name'
                                    placeholder='Route Name'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id='txtRouteName'
                                    value={formData.routeName}
                                    maxLength='50'
                                    onChange={
                                        (event, newInputValue) => {
                                            newInputValue = newInputValue || '';
                                            if (event.type !== 'keydown') {
                                                setFormData({ ...formData, routeName: newInputValue })
                                            }
                                        }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtLRNo']?.focus();
                                        }
                                    }}
                                        autocompleteType='GetRoute'
                                />



                            </>


                        }

                        <div className="col-md-12 col-lg-12 mb-1 bg-white rounded-3 shadow-sm sectionArea" style={{ "--section-border-color": "red" }} >

                            <div className='card-header  '>
                                <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('LR Details')}</h6>
                            </div>


                            <div className="row w-100 ms-2 pb-2" >

                                <InputBox
                                    divclassname='col-md-2 col-sm-6'
                                    label='LR No'
                                    placeholder='LR No'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtLRNo`}
                                    value={lrForm.lrNo}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setLRForm({
                                            ...lrForm,
                                            lrNo: e.target.value

                                        })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtWeight']?.focus();
                                        }
                                    }}
                                />

                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Weight'
                                    placeholder='Weight'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtWeight`}
                                    value={lrForm.weight}
                                    maxLength='50'
                                    onChange={(e) => {
                                        setLRForm({
                                            ...lrForm,
                                            weight: convertToNumber(e.target.value)

                                        })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtMaterialDetails']?.focus();
                                        }
                                    }}
                                />
                                <InputBox
                                    divclassname='col-md-2 col-sm-6 '
                                    label='Material Details'
                                    placeholder='Material Details'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id={`txtMaterialDetails`}
                                    value={lrForm.materialDetails}
                                    maxLength='100'
                                    onChange={(e) => {
                                        setLRForm({
                                            ...lrForm,
                                            materialDetails: (e.target.value)

                                        })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault()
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
                                            handleClearlrFormDetail()
                                        }}
                                    />
                                </div>



                            </div>


                            <div className="m-2">

                                {tripsLRDetails.length > 0 && (
                                    <div className="table-responsive p-2 pt-0 px-0">
                                        <table className="table table-bordered table-striped mb-0 modaltable">
                                            <thead>
                                                <tr className="table_heading tableheader text-nowrap">
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("Action")}</th>
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("LR No")}</th>
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("Weight")}</th>
                                                    <th style={{ width: "2%", textAlign: "start" }}>{FindTranslatedKey("Material Detail")}</th>


                                                </tr>
                                            </thead>
                                            <tbody>

                                                {tripsLRDetails?.map((data, index) => (
                                                    <tr className="text-start data-table-font" key={index} >
                                                        <td>
                                                            <div className="cursor-pointer text-start">
                                                                <i

                                                                    className="fa-regular fa-pen-to-square text-success me-2"
                                                                    onClick={() => handlelrEdit(index)}

                                                                ></i>
                                                                <i

                                                                    className="fa-regular fa-trash-can text-danger me-2"
                                                                    onClick={() => handleClearWithSwal(index)}

                                                                ></i>
                                                            </div>
                                                        </td>

                                                        <td>{data.lrNo}</td>
                                                        <td>{data.weight}</td>
                                                        <td>{data.materialDetails}</td>


                                                    </tr>

                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                )}


                            </div>


                        </div>

                            <SelectInputBox
                                divclassname='col-md-3 col-sm-6 mb-3 mt-1'
                                label='Billing'
                                inputrefs={inputrefs}
                                id='txtBilling'
                                
                                required
                                value={formData.billing}
                                onChange={(e) => {
                                    const value = e.target.value;

                                    const updatedForm = {
                                        ...formData,
                                        billing: value,
                                    };

                                    setFormData(updatedForm);

                                  
                                    if (value === "Contract Rate") {
                                        getContractRateData(updatedForm);
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        formData.billing === "Fixed Cost"
                                            ? inputrefs.current['txtAmount']?.focus()
                                            : inputrefs.current['txtRemarks']?.focus();
                                    }
                                }}
                            >
                            <option value=''> - Select - </option>
                            <option value='Fixed Cost'> Fixed Cost </option>
                            <option value='Contract Rate'> Contract Rate </option>

                        </SelectInputBox>

                        {

                            formData.billing === "Fixed Cost" && <>
                                <InputBox
                                    divclassname='col-md-3 col-sm-6 mt-1'
                                    label='Amount'
                                    placeholder='Amount'
                                    required={true}
                                    inputrefs={inputrefs}
                                    id='txtAmount'
                                        onFocus={e => e.target.select()}

                                    value={formatINR(formData.amount)}
                                    maxLength='10'
                                    onChange={(e) => {
                                        setFormData({ ...formData, amount: convertToNumber(e.target.value) })
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            inputrefs.current['txtRemarks']?.focus();
                                        }
                                    }}
                                />

                            </>
                            }
                            {

                                formData.billing === "Contract Rate" && <>
                                    <InputBox
                                        divclassname='col-md-3 col-sm-6 mt-1'
                                        label='Amount'
                                        placeholder='Amount'
                                        required={true}
                                        inputrefs={inputrefs}
                                        id='txtAmount'
                                       
                                        value={formatINR(formData.amount)}
                                        maxLength='10'
                                       
                                        disabled
                                    />

                                </>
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
                            inputrefs={inputrefs}
                            handleSubmit={handleSubmit}
                            handleExport={async () => {
                                await dispatch(setSubLoading(true))
                                await handleDownloadExcel('/api/Master/ShowTripsMaster', filterData, 'Trips')
                                await dispatch(setSubLoading(false))
                            }}
                            handleClear={handleClear} />
                    </div>

                </div>


            </div>

        </div >
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'Trips'}
                loading={loading}
                handleFilter={() => {
                    getTripData()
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
export default Trips;