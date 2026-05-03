import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, FindTranslatedKey, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { BulkClearData, DownloadFileAtURL, ERRORDATALIST, HandleBulkInsertData, handleDownloadExcel, readFile } from "../../CommonComponents/ExportData";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { CommonApiData } from "../../CommonComponents/EnvConfig";
import { FormButton, ImportButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import MyProgressBar from "../../CommonComponents/Progress";
import { Table } from "../../CommonComponents/Table";

const CountryMaster = ({ menuText }) => {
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
        "active": true,
        "countryID": "",
        "countryName": "",
        "countryCode": '',
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            "active": true,
            "countryID": "",
            "countryName": "",
            "countryCode": '',
        });
        filterData.SearchText = ''
        setStatus([])
        setImportData([])
        setSortConfig({ SortColumn: null, SortOrder: null })
        setName(false)
        BulkClearData(setName)
        inputrefs.current['txtCountryCode'].focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateCountryMaster', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteCountryMaster', { countryID: ID }, getCountryMasterData, handleClear, '', inputrefs)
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

    console.log(Data);
    let IData = {
        ...Data,
        "countryID": "",
    }

    const DownloadFormat = async () => {
        await DownloadFileAtURL('CountryMaster.xlsx')
    };

    const ErrorData = async () => {
        await ERRORDATALIST(Status, 'CountryMasterError')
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
            if ((Object.keys(ImportData[0])).includes("CountryCode", "CountryName", "Active")) {
                await (setSubLoad(true))
                await dispatch(setSubLoading(true))
                let Data = await HandleBulkInsertData('/api/Master/InsertUpdateCountryMaster', ImportData, IData, getCountryMasterData, handleProgressUpdate)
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
        let editData = await ApiCall('/api/Master/EditCountryMaster', { countryID: id })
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
    const getCountryMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowCountryMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
        getCountryMasterData(value);
    };

   

    useEffect(() => {
        getCountryMasterData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Country Master'
        inputrefs.current['txtCountryCode'].focus();
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Country Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-6 col-lg-8'>

                        <div className='row'>
                            <InputBox
                                divclassname='col-md-4 col-sm-6 mb-3'
                                label='Country Code'
                                placeholder='Country Code'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtCountryCode'
                                value={formData.countryCode}
                                maxLength='2'
                                onChange={(e) => {
                                    setFormData({ ...formData, countryCode: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtCountryName'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-4 col-sm-6 mb-3'
                                label='Country Name'
                                placeholder='Country Name'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtCountryName'
                                value={formData.countryName}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, countryName: e.target.value })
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
                                    if (e.key === 'Enter') { e.preventDefault(); inputrefs.current['btnSave'].focus() };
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
                                    await handleDownloadExcel('/api/Master/ShowCountryMaster', filterData, 'CountryMaster')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>
                    <div className='d-flex col-md-6 col-lg-4 h-25 mb-2'>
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
                PageName={'CountryMaster'}
                loading={loading}
                handleFilter={() => {
                    getCountryMasterData()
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
export default CountryMaster;