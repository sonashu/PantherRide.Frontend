import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { initializeFilterData } from "../../CommonComponents/EnvConfig";
import { ApiCall, DropDownData, FindTranslatedKey, convertToNumber, convertTwoDecimalsOnValue, deleteData, handleDateChange } from "../../CommonComponents/CustomHooks";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { AutoCompleteBoxNew, DateBox, FormButton, InputBox, SelectInputBox, Switch, TimeBox } from "../../CommonComponents/InputBox";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { Table } from "../../CommonComponents/Table";

const FuelEntry = ({ menuText }) => {
    //--Inital State--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [formData, setFormData] = useState({
        fuelEntryId: '',
        entryDate: '',
        vehicleNo: '',
        fillingDate: '',
        fillingTime: '',
        odometerReading: '',
        fuelQuantity: '',
        cost: '',
        paymentMode: '',
        vendorFuelStation: '',
        driver: '',
        transactionNo:""
    })

   //--Handle Clear Function--//
    const handleClear = () => {
        setFormData({
            fuelEntryId: '',
            entryDate: '',
            vehicleNo: '',
            fillingDate: '',
            fillingTime: '',
            odometerReading: '',
            fuelQuantity: '',
            cost: '',
            paymentMode: '',
            vendorFuelStation: '',
            driver: '',
            transactionNo: ""
        });
        filterData.SearchText = ''
        getFuelEntryData()
        inputrefs.current['txtEntryDate'].focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        console.log(formData)
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Vehicle/InsertUpdateFuelEntry', formData)
        await dispatch(setSubLoading(false))
        if (data.status === 'ERROR' || data.status === 'EXPIRED' || data.status === 'UNAUTHORIZED' || data.status === 'SUCCESS') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
        }
    }

    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Vehicle/DeleteFuelEntry', { fuelEntryId: ID }, getFuelEntryData, handleClear, '', inputrefs)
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
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Vehicle/EditFuelEntry', { fuelEntryId: id })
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

    }

    //--Grid Data Fetch Function--//
    const getFuelEntryData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Vehicle/ShowFuelEntry', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    }

    const handleChange1 = (event, value) => {
        getFuelEntryData(value);
    };



    useEffect(() => {
        getFuelEntryData();
    }, [sortConfig])

    useEffect(() => {
        inputrefs.current['txtEntryDate'].focus();
        document.title = 'Fuel Entry'
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Fuel Entry')}</h6>
                </div>

                <div className='card-body row'>

                    <div className='row'>


                        <DateBox
                            divclassname='col-md-3 col-sm-6 mb-3'
                            label='Entry Date'
                            placeholder='Entry Date'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtEntryDate'
                            maxLength='50'
                            selected={formData.entryDate}
                            onChange={(e) => handleDateChange(e, setFormData, formData, 'entryDate')}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtVehicleNo']?.focus();
                                }
                            }}
                        />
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
                                     
                                    });

                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtFilingDate']?.focus();
                                }
                            }}
                            autocompleteType='GetVehicleNoByTrip'
                        />


                        <DateBox
                            divclassname='col-md-3 col-sm-6 mb-3'
                            label='Filling Date'
                            placeholder='Filling Date'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtFilingDate'
                            maxLength='50'
                            selected={formData.fillingDate}
                            onChange={(e) => handleDateChange(e, setFormData, formData, 'fillingDate')}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtFilingTime']?.focus();
                                }
                            }}
                        />



                        {/*time*/}
                        <TimeBox
                            divclassname='col-md-3 col-sm-6 mb-3'
                            label='Filling Time'
                            placeholder='Filling Time'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtFilingTime'
                            maxLength='50'
                            value={formData.fillingTime}
                            onChange={(value) =>
                                setFormData({
                                    ...formData,
                                    fillingTime: value
                                })
                            }
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtOdomerterReading']?.focus();
                                }
                            }}
                        />




                        <InputBox
                            label='Odometer Reading'
                            divclassname='col-md-3 mb-3 col-sm-6'
                            inputrefs={inputrefs}
                            id='txtOdomerterReading'
                            maxLength='15'
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') { inputrefs.current['txtfuelQuantity'].focus() };
                            }}
                            placeholder="Odometer Reading"
                            required={true}
                            value={formData.odometerReading}
                            onChange={(e) => setFormData({ ...formData, odometerReading:e.target.value })}
                        />

                        <InputBox
                            label='Fuel Quantity'
                            inputrefs={inputrefs}
                            id='txtfuelQuantity'
                            divclassname='col-md-3 mb-3 col-sm-6'
                            maxLength='15'
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') { inputrefs.current['txtCost'].focus() };
                            }}
                            placeholder="Fuel Quantity"
                            required={true}
                            value={formData.fuelQuantity}
                        onChange={(e) => setFormData({ ...formData, fuelQuantity: e.target.value })}
                        />



                        <InputBox
                            label='Cost'
                            inputrefs={inputrefs}
                            divclassname='col-md-3 mb-3 col-sm-6'
                            id='txtCost'
                            maxLength='15'
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') { inputrefs.current['txtPaymentMode'].focus() };
                            }}
                            placeholder="Cost"
                            required={true}
                            value={formData.cost}
                            onChange={(e) => setFormData({ ...formData, cost:e.target.value })}
                        />
                        <SelectInputBox
                            label='Payment Mode'
                            inputrefs={inputrefs}
                            id='txtPaymentMode'
                            divclassname='col-md-3 mb-3 col-sm-6'
                            required={true}
                            value={formData.paymentMode}
                            onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    if ((formData.paymentMode === "Card" || formData.paymentMode === "Online")) {
                                        inputrefs.current['txtTransactionNo'].focus()
                                    }else
                                   { inputrefs.current['txtvendorFuelStation'].focus()}
                                };
                            }}

                        >
                            <option value=''>-Select-</option>
                            <option value='Cash'>Cash</option>
                            <option value='Card'>Card</option>
                            <option value='Online'>Online</option>
                          

                        </SelectInputBox>


                        {

                            (formData.paymentMode === "Card" || formData.paymentMode === "Online") &&
                            <InputBox
                                label='Transaction No'
                                inputrefs={inputrefs}
                                id='txtTransactionNo'
                                divclassname='col-md-3 mb-3 col-sm-6'
                                maxLength='15'
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtvendorFuelStation'].focus() };
                                }}
                                placeholder="Transaction No"
                                required={true}
                                value={formData.transactionNo}
                                onChange={(e) => setFormData({ ...formData, transactionNo: convertToNumber(e.target.value) })}
                            />
                        }


                        <AutoCompleteBoxNew
                            divclassname='col-md-3 col-sm-6'
                            label='Vendor/Fuel Station'
                            placeholder='Vendor/Fuel Station'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtvendorFuelStation'
                            value={formData.vendorFuelStation}
                            maxLength='50'
                            onChange={(event, newInputValue) => {
                                newInputValue = newInputValue || '';

                                if (event.type !== 'keydown') {
                                    setFormData({
                                        ...formData,
                                        vendorFuelStation: newInputValue,

                                    });

                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtdriver']?.focus();
                                }
                            }}
                            autocompleteType='GetVendor'
                        />
                        <AutoCompleteBoxNew
                            divclassname='col-md-3 col-sm-6'
                            label='Driver'
                            placeholder='driver'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtdriver'
                            value={formData.driver}
                            maxLength='50'
                            onChange={(event, newInputValue) => {
                                newInputValue = newInputValue || '';

                                if (event.type !== 'keydown') {
                                    setFormData({
                                        ...formData,
                                        driver: newInputValue,

                                    });

                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    inputrefs.current['btnSave']?.focus();
                                }
                            }}
                            autocompleteType='GetDrivers'
                        />

                    </div>

                    <div className='row pb-1 mt-3'>
                        <FormButton
                            id='btnSave'
                            inputrefs={inputrefs}
                            handleSubmit={handleSubmit}
                            handleExport={async () => {
                                await dispatch(setSubLoading(true))
                                await handleDownloadExcel('/api/Vehicle/ShowFuelEntry', filterData, 'Fuel Entry')
                                await dispatch(setSubLoading(false))
                            }}
                            handleClear={handleClear} />
                    </div>

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'FuelEntry'}
                loading={loading}
                handleFilter={() => {
                    getFuelEntryData()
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

export default FuelEntry;