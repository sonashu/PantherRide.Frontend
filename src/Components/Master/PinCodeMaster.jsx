import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, FindTranslatedKey, convertToNumber, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { BulkClearData, DownloadFileAtURL, ERRORDATALIST, HandleBulkInsertData, handleDownloadExcel, readFile } from "../../CommonComponents/ExportData";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { CommonApiData } from "../../CommonComponents/EnvConfig";
import { AutoCompleteBoxNew, FormButton, ImportButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import MyProgressBar from "../../CommonComponents/Progress";
import { Table } from "../../CommonComponents/Table";

const PinCodeMaster = ({ menuText }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [Status, setStatus] = useState([])
    const [ImportData, setImportData] = useState([])
    const [Name, setName] = useState('');
    const [SubLoad, setSubLoad] = useState(false);

    const [formData, setFormData] = useState({
        "pinCodeID": '',
        "pinCode": '',
        "cityCode": '',
        "countryCode": '',
        "stateCode": '',
        "active": true
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            "pinCodeID": '',
            "pinCode": '',
            "cityCode": '',
            "countryCode": '',
            "stateCode": '',
            "active": true
        });
        filterData.SearchText = ''
        setStatus([])
        setImportData([])
        getPinCodeMasterData()
        setName(false)
        BulkClearData(setName)
        inputrefs.current['txtCountryCode'].focus()
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdatePinCodeMaster', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeletePinCodeMaster', { pinCodeID: ID }, getPinCodeMasterData, handleClear, '', inputrefs)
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


    //Start Bulk Upload
    let Data = {
        "AuthToken": CommonApiData().AuthToken,
        "LoginToken": CommonApiData().LoginToken,
        "LoginUserCode": CommonApiData().UserCode,
        "LoginBCode": CommonApiData().loginBCode,
        "Source": 'Web',

    }

    let IData = {
        ...Data,
        "pinCodeID": "",
    }

    const DownloadFormat = async () => {
        await DownloadFileAtURL('PinCodeMaster.xlsx')
    };

    const ErrorData = async () => {
        await ERRORDATALIST(Status, 'PinCodeMasterError')
    }

    const BulkSubmit = async (e) => {
        await dispatch(setSubLoading(true))
        let data = await readFile(e)
        setImportData(data.exceljson)
        setName(data.FileName)
        await dispatch(setSubLoading(false))
    };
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

    const handleBulk = async () => {
        if (ImportData.length !== 0) {
            if ((Object.keys(ImportData[0])).includes("CountryCode", "StateCode", "CityCode", "PinCode", "Active")) {
                await (setSubLoad(true))
                await dispatch(setSubLoading(true))
                let Data = await HandleBulkInsertData('/api/Master/InsertUpdatePinCodeMaster', ImportData, IData, getPinCodeMasterData, handleProgressUpdate)
                await setStatus(Data)
                await (setSubLoad(false))
                await dispatch(setSubLoading(false))
                await NotificationSound('INFO', `Success : ${Data.SuccessCount} Error : ${Data.ErrorCount}`);
                BulkClearData(setName)

            } else {
                await NotificationSound('ERROR', 'Header Format is not valid !');
                BulkClearData(setName)
            }
        } else {
            await NotificationSound('ERROR', 'Please Choose File With Valid Data.!');
            BulkClearData(setName)
        }
    }
    //End Bulk Upload

    //--handle Edit Function--//
    const handleEdit = async (id) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Master/EditPinCodeMaster', { pinCodeID: id })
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
    const getPinCodeMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowPinCodeMaster', GetData);
        console.log(data)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
        getPinCodeMasterData(value);
    };



    useEffect(() => {
        getPinCodeMasterData();
    }, [sortConfig])

    useEffect(() => {
        inputrefs.current['txtCountryCode'].focus()
        document.title = 'PinCode Master'
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('PinCode Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-6 col-lg-8'>

                        <div className='row'>


                            <AutoCompleteBoxNew
                                divclassname='col-md-4 col-sm-6 mb-3'
                                label='Country'
                                placeholder='Country'
                                value={formData.countryCode ? formData.countryCode : ''}
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, countryCode: newInputValue, stateCode: '', cityCode: '' })
                                        }
                                    }}
                                maxLength='50'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtCountryCode'
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtStateCode'].focus() };
                                }}
                                autocompleteType='GetCountryData'
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-4 col-sm-6 mb-3'
                                label='State'
                                placeholder='State'
                                value={formData.stateCode ? formData.stateCode : ''}
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, stateCode: newInputValue, cityCode: '' })
                                        }
                                    }}
                                maxLength='50'
                                required={true}
                                contextKey={formData.countryCode}
                                inputrefs={inputrefs}
                                id='txtStateCode'
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtCityCode'].focus() };
                                }}
                                autocompleteType='GetStateData'
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-4 col-sm-6 mb-3'
                                label='City'
                                placeholder='City'
                                value={formData.cityCode ? formData.cityCode : ''}
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, cityCode: newInputValue, })
                                        }
                                    }}
                                maxLength='50'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtCityCode'
                                contextKey={formData.stateCode}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { inputrefs.current['txtPinCode'].focus() };
                                }}
                                autocompleteType='GetCity_StateWise'
                            />


                            <InputBox
                                divclassname='col-md-4 col-sm-6 mb-2'
                                label='Pin Code'
                                placeholder='Pin Code'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtPinCode'
                                value={formData.pinCode}
                                maxLength='6'
                                onChange={(e) => {
                                    setFormData({ ...formData, pinCode: convertToNumber(e.target.value) })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtActive'].focus();
                                    }
                                }}
                            />

                            <Switch
                                label='Active'
                                inputrefs={inputrefs}
                                id='txtActive'
                                checked={formData.active}
                                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                onKeyDown={(e) => {
                                    e.preventDefault();
                                    if (e.key === 'Enter') { inputrefs.current['btnSave'].focus() };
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
                                    console.log("pincode master",filterData);
                                    await handleDownloadExcel('/api/Master/ShowPinCodeMaster', filterData, 'PinCodeMaster')
                                   
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>
                    <div className='d-flex col-md-6 col-lg-4 h-25 '>
                        <ImportButton
                            handleBulk={handleBulk}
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

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'PinCodeMaster'}
                loading={loading}
                handleFilter={() => {
                    getPinCodeMasterData()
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
export default PinCodeMaster;