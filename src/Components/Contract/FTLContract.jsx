import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { initializeFilterData } from "../../CommonComponents/EnvConfig";
import { ApiCall, DropDownData, FindTranslatedKey, convertTwoDecimalsOnValue, deleteData, handleDateChange } from "../../CommonComponents/CustomHooks";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { AutoCompleteBoxNew, DateBox, FormButton, InputBox, SelectInputBox } from "../../CommonComponents/InputBox";
import { DownloadFileAtURL, ERRORDATALIST, readFile } from "../../CommonComponents/ExportData";
import { Table } from "../../CommonComponents/Table";

const FTLContract = ({ menuText }) => {
    //--Inital State--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const ModelTypeData = DropDownData('GetModel', 'make');
    const FuelTypeData = DropDownData('GetFuelType');
    const [Status, setStatus] = useState([])
    const [Name, setName] = useState('');
    const [SubLoad, setSubLoad] = useState(false);
    const [ImportData, setImportData] = useState([])
    const [formData, setFormData] = useState({
        ftpContractID: '',
        client: "",
        tripType: "",
        serviceType: "",
        gstRate: "",
        route: "",
        origin: "",
        destination: "",
        effectiveDate: "",

    })
    const [vehicleTypes, setVehicleTypes] = useState([

    ]);

    const [progress, setProgress] = useState({
        total: 0,
        processed: 0,
        successCount: 0,
        errorCount: 0
    });
    let percentage = (progress.processed / progress.total) * 100;
    percentage = percentage.toFixed(0)
    const handleProgressUpdate = (progress) => {
        setProgress({
            total: progress.total,
            processed: progress.processed,
            successCount: progress.successCount,
            errorCount: progress.errorCount
        });
    };

    //HANDLE CLEAR
    const handleClear = () => {
        setFormData({
            ftpContractID: '',
            tripType: "",
            serviceType: "",
            route: "",
            gstRate: "",
            origin: "",
            destination: "",
            effectiveDate: "",
        });
        setVehicleTypes(prev =>
            prev.map(item => ({
                ...item,
                amount: ""
            }))
        );
        filterData.SearchText = '';
        setSortConfig({ SortColumn: null, SortOrder: null })
        setStatus([])
        setImportData([])
        inputrefs.current['txtTripType'].focus();
    };

    //HANDLE SUBMIT
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true));

        const vehicleInfo = vehicleTypes.filter(d => Number(d.amount) > 0).map(item => ({
            vehicleName: item.vehicleTypeName,
            amount: Number(item.amount)?.toFixed(2)?.toString()
        }));

        const payload = {
            ...formData,
            vehicleInfo
        };

        let data = await ApiCall('/api/Vehicle/InsertUpdateFTLContract', payload);
        await dispatch(setSubLoading(false));
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };


    //GET MAIN GRID DATA
    const getFTLContractData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Vehicle/ShowFTLContract', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
    };


    // GET VEHICLE TYPES LIST
    const getVehicleTypes = async () => {
        await dispatch(setSubLoading(true));
        let GetData = {
            ...filterData,
            ...sortConfig,
            "Type": "S",
        }
        let res = await ApiCall('/api/Vehicle/GetVehicleType', GetData);

        if (res?.status === "SUCCESS") {
            const apiData = res?.data?.vehicleTypeField || [];
            const formatted = apiData?.map(item => ({
                vehicleTypeName: item.vehicleTypeName,
                amount: item.amount || ""
            }));
            setVehicleTypes(formatted);
        }
        await dispatch(setSubLoading(false));
    };

    //HANDLE EDIT
    const handleEdit = async (id) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Vehicle/EditFTLContract', { ftpContractID: id })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
        else {
            let record = editData.data

            setFormData((pre) => ({
                ...pre, ...record
            }))
            if (record.vehicleInfo) {
                const updatedVehicleTypes = vehicleTypes?.map(v => {
                    const match = record?.vehicleInfo?.find(
                        x => x.vehicleName === v.vehicleTypeName
                    );
                    return {
                        ...v,
                        amount: match ? match.amount : ""
                    };
                });

                setVehicleTypes(updatedVehicleTypes);
            }
        }
    }

    // HANDLE DELETE
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Vehicle/DeleteFTLContract', { ftpContractID: ID }, getFTLContractData, handleClear, '', inputrefs)
        await dispatch(setSubLoading(false))
    };


    const DownloadFormat = async () => {
        await DownloadFileAtURL('FTLContract.xlsx')
    };
    const ErrorData = async () => {
        await ERRORDATALIST('FTL Contract Error')
    }



    const handleChange1 = (event, value) => {
        getFTLContractData(value);
    };
    const BulkSubmit = async (e) => {
        await dispatch(setSubLoading(true))
        let data = await readFile(e)
        setImportData(data.exceljson)
        setVehicleTypes(prev => [
            ...prev,
            ...(data?.exceljson?.length > 0 ? data.exceljson : [])
        ]);
        setName(data.FileName)
        await dispatch(setSubLoading(false))
    };

    const formatINR = (amount) => {
        if (!amount) return "";

        const cleanAmount = amount.toString().replace(/,/g, "");
        const num = Number(cleanAmount);

        if (isNaN(num)) return "";

        return new Intl.NumberFormat('en-IN').format(num);
    };


    useEffect(() => {
        getVehicleTypes();
        getFTLContractData();
    }, [sortConfig])

    useEffect(() => {
        inputrefs.current['txtClient'].focus();
        document.title = 'FTL Contract'
    }, [])

    return (
        <>
            <div className='main-card card  ' >
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('FTL Contract')}</h6>
                </div>
                <div className='card-body'>

                    <div className="row">

                        <AutoCompleteBoxNew
                            divclassname='col-md-2 col-sm-6 mb-3'
                            label='Client'
                            placeholder='Client'
                            inputrefs={inputrefs}
                            id='txtClient'
                            value={formData.client}
                            maxLength='50'
                            onChange={
                                (event, newInputValue) => {
                                    newInputValue = newInputValue || '';
                                    if (event.type !== 'keydown') {
                                        setFormData({ ...formData, client: newInputValue })
                                    }
                                }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtTripType'].focus();
                                }
                            }}
                            autocompleteType='GetClient'
                        />

                        <SelectInputBox
                            divclassname='col-md-2 col-sm-4 mb-3'
                            label='Trip Type'
                            inputrefs={inputrefs}
                            id='txtTripType'
                            required
                            value={formData.tripType}
                            onChange={(e) => setFormData({ ...formData, tripType: e.target.value })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtServiceType'].focus();
                                }
                            }}
                        >
                            <option value=''>{`- ${FindTranslatedKey('Select')} -`}</option>
                            <option value="oneWay">One Way</option>
                            <option value="roundTrip">Round Trip</option>
                        </SelectInputBox>

                        <InputBox
                            divclassname='col-md-2 col-sm-4 mb-3'
                            label='Service Type'
                            inputrefs={inputrefs}
                            id='txtServiceType'
                            value={formData.serviceType}
                            onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtGSTRate'].focus();
                                }
                            }}
                        />

                        <InputBox
                            divclassname='col-md-2 col-sm-4 mb-3'
                            label='GST Rate'
                            inputrefs={inputrefs}
                            id='txtGSTRate'
                            value={formData.gstRate}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    gstRate: convertTwoDecimalsOnValue(e.target.value)
                                })
                            }
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtRoute'].focus();
                                }
                            }}
                            maxLength='15'
                        />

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
                                            inputrefs.current['txtEffectiveDate']?.focus()

                                };
                            }}

                        >
                            <option value=''> - Select - </option>
                            <option value='Direct'> Direct </option>
                            <option value="Via"> Via </option>

                        </SelectInputBox>

                        {formData.route === "Direct" &&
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
                                            inputrefs.current['txtEffectiveDate']?.focus();
                                        }
                                    }}
                                    autocompleteType='GetCityName'
                                />

                            </>
                        }


                        {formData.route === "Via" &&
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
                                        inputrefs.current['txtEffectiveDate']?.focus();
                                    }
                                }}
                                autocompleteType='GetRoute'
                            />
                        }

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
                                    inputrefs.current['amount_0'].focus();
                                }
                            }}
                            required
                        />

                    </div>


                    {vehicleTypes.length > 0 && (
                        <div className="row">
                            <div className="main-card p-3 rounded-top-border-card col-md-6">

                                {/* Scrollable Container */}
                                <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                                    <table className="table table-bordered mb-0">
                                        <thead className="table-light" style={{ position: "sticky", top: 0, zIndex: 1 }}>
                                            <tr>
                                                <th scope="col">Vehicle Type</th>
                                                <th scope="col">Amount (₹)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {vehicleTypes.map((item, index) => (
                                                <tr
                                                    key={index}
                                                    className={index % 2 === 0 ? "bg-light" : ""}
                                                >
                                                    <td className="align-middle">{item.vehicleTypeName}</td>

                                                    <td className="align-middle">
                                                        <InputBox
                                                            divclassname='col-md-12 col-sm-12'
                                                            label=""
                                                            inputrefs={inputrefs}
                                                            id={`amount_${index}`}
                                                            placeholder="Enter Amount"
                                                            value={formatINR(item.amount || "")}
                                                            onChange={(e) => {
                                                                const updatedList = vehicleTypes.map((v, i) => {
                                                                    if (i === index) {
                                                                        return { ...v, amount: e.target.value };
                                                                    }
                                                                    return v;
                                                                });
                                                                setVehicleTypes(updatedList);
                                                            }}
                                                            className="form-control"
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    if (index === vehicleTypes.length - 1) {
                                                                        inputrefs.current['btnSave']?.focus();
                                                                    } else {
                                                                        inputrefs.current[`amount_${index + 1}`]?.focus();
                                                                    }
                                                                    e.preventDefault()
                                                                }
                                                            }}
                                                            maxLength="15"
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                            </div>
                        </div>
                    )}

                    <div className='row mt-3'>
                        <FormButton
                            id='btnSave'
                            inputrefs={inputrefs}
                            handleSubmit={handleSubmit}
                            Export={false}
                            handleClear={handleClear}
                        />
                    </div>

                </div>
            </div>

            <Table

                PageName={'FTL Contract'}
                loading={loading}

                filterData={filterData}
                tableData={result}
                setFilterData={setFilterData}
                currentPageNo={currentPageNo}
                handleFilter={() => {
                    getFTLContractData()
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
    )
}

export default FTLContract;