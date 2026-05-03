import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { initializeFilterData } from "../../CommonComponents/EnvConfig";
import { ApiCall, DropDownData, FindTranslatedKey, convertToNumber, convertTwoDecimalsOnValue, deleteData, handleDateChange } from "../../CommonComponents/CustomHooks";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { AutoCompleteBoxNew, DateBox, FormButton, ImportButton, InputBox, SelectInputBox, Switch } from "../../CommonComponents/InputBox";
import { DownloadFileAtURL, ERRORDATALIST, handleDownloadExcel, readFile } from "../../CommonComponents/ExportData";
import { Table } from "../../CommonComponents/Table";
import MyProgressBar from "../../CommonComponents/Progress";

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
        client:"",
        tripType:"",
        serviceType: "",
        gstRate: "",
        route:"",
        origin: "",
        destination: "",
        effectiveDate:"",
       
    })
    const [vehicleTypes, setVehicleTypes] = useState([
        { vehicleTypeName: "Mini Truck",amount:"" },
        { vehicleTypeName: "Pickup", amount: "" },
        {  vehicleTypeName: "Tempo", amount: "" },
        {  vehicleTypeName: "Container", amount: "" },
        { vehicleTypeName: "Trailer", amount: "" }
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
  
    //--Handle Clear Function--//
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
        filterData.SearchText = ''
        setStatus([])
        setImportData([])
       
        inputrefs.current['txttripType'].focus();
    };
    useEffect(() => {
        let initialAmounts = {};
        vehicleTypes.forEach(item => {
            initialAmounts[item.vehicleTypeID] = "";
        });
        
    }, []);
    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true));

        const vehicleInfo = vehicleTypes.map(item => ({
            vehicleName: item.vehicleTypeName,
            amount: item.amount
                ? item.amount.toString().replace(/,/g, "")  
                : ""
        }));

        const payload = {
           // Request: {   
                ...formData,
                vehicleInfo
         //   }
        };

        console.log("API Payload:", payload);

        let data = await ApiCall('/api/Vehicle/InsertUpdateFTLContract', payload);

        console.log("API :", data);

        await dispatch(setSubLoading(false));

        getFTLContractData();

        //const status = data?.status || data?.Status || "";
        //const message = data?.message || data?.Message || "";
        //const focus = data?.focus || data?.Focus || "";

        await NotificationSound(data.status, data.message, data.focus, inputrefs,handleClear);
    };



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
        }
    }


    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Vehicle/DeleteFTLContract', { ftpContractID: ID }, getFTLContractData, handleClear, '', inputrefs)
        await dispatch(setSubLoading(false))
    };




    const DownloadFormat = async () => {
        await DownloadFileAtURL('FTLContract.xlsx')
    };
    const ErrorData = async () => {
        await ERRORDATALIST( 'FTL Contract Error')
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
        const num = Number(amount);
        if (isNaN(num)) return "";
        return new Intl.NumberFormat('en-IN').format(num);
    };

    useEffect(() => {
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
                                    inputrefs.current['txttripType'].focus();
                                }
                            }}
                            autocompleteType='GetClient'
                        />
                            <SelectInputBox
                                divclassname='col-md-2 col-sm-4 mb-3'
                                label='Trip Type'
                                inputrefs={inputrefs}
                                id='txttripType'
                                required
                                value={formData.tripType}
                            onChange={(e) => setFormData({ ...formData, tripType: e.target.value })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtserviceType'].focus();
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
                                id='txtserviceType'
                                value={formData.serviceType}
                            onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtRate'].focus();
                                }
                            }}
                            />

                            <InputBox
                                divclassname='col-md-2 col-sm-4 mb-3'
                                label='GST Rate'
                                inputrefs={inputrefs}
                                id='txtRate'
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
                                            inputrefs.current['txtTripDate']?.focus()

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
                                            inputrefs.current['txtTripDate']?.focus();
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
                                            inputrefs.current['txtTripDate']?.focus();
                                        }
                                    }}
                                    autocompleteType='GetRoute'
                                />



                            </>


                        }
                          

                            <DateBox
                                divclassname='col-md-2 col-sm-4 mb-3'
                                label='Effective Date'
                                inputrefs={inputrefs}
                                id='txtTripDate'
                                selected={formData.effectiveDate}
                                onChange={(e) =>
                                    handleDateChange(e, setFormData, formData, 'effectiveDate')
                                }
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['amount_0'].focus();
                                }
                            }}
                            />

                    </div>
                    <div className="row">
                        {vehicleTypes.length > 0 && (

                           <div className="main-card p-3 rounded-top-border-card col-md-8">
                               
                                <table className="table table-bordered mb-0">
                                    <thead className="table-light">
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
                                                {/* Vehicle Name */}
                                                <td className="align-middle">{item.vehicleTypeName}</td>

                                                {/* Amount Input */}
                                                <td className="align-middle">
                                                    <InputBox
                                                        label=""
                                                        inputrefs={inputrefs}
                                                        id={`amount_${index}`}
                                                        placeholder="₹ Enter Amount"
                                                        value={formatINR(item.amount || "")}
                                                        onChange={(e) => {
                                                            const updatedList = vehicleTypes.map((v, i) => {
                                                                if (i === index) {
                                                                    return { ...v, amount:e.target.value};
                                                                }
                                                                return v;
                                                            });
                                                            setVehicleTypes(updatedList);
                                                        }}
                                                        className="form-control"
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                if (index === vehicleTypes.length - 1) {
                                                                    e.preventDefault();
                                                                   
                                                                    inputrefs.current['btnSave']?.focus();
                                                                } else {
                                                                   
                                                                    inputrefs.current[`amount_${index + 1}`]?.focus();
                                                                }
                                                            }
                                                        }}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                        )}
                        <div className='d-flex col-md-6 col-lg-4 h-25'>
                            <ImportButton
                              //  handleBulk={(handleBulk}
                                BulkSubmit={(e) => BulkSubmit(e)}
                            downloadFormat={DownloadFormat}
                            ErrorData={ErrorData}
                            Status={Status}
                            HeaderFormat="PayMode, Active"
                            fileName={Name}
                        >
                        </ImportButton>
                    </div>
                        {SubLoad &&
                            <MyProgressBar percentage={percentage} progress={progress} />
                    }
                    </div>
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