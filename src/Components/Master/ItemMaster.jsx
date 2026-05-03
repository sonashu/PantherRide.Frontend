import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { ApiCall, FindTranslatedKey, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { AutoCompleteBoxNew, FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import { Table } from "../../CommonComponents/Table";
import { setSubLoading } from "../../Redux/Services/AuthSlice";

const ItemMaster = ({ menuText }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [formData, setFormData] = useState({
        itemMasterID: "",
        itemCode: "",
        itemName: "",
        unitOfMeasurement: "",
        hsn:"",
        active: true
    })


    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            itemMasterID: "",
            itemCode: "",
            itemName: "",
            unitOfMeasurement: "",
            hsn: "",
            active: true
        });
        filterData.SearchText = ''
        getItemMasterData();
        inputrefs?.current['txtItemCode']?.focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateItemMaster', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteItemMaster', { itemMasterID: ID },  getItemMasterData, handleClear, '', inputrefs)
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
    //let Data = {
    //    "AuthToken": CommonApiData().AuthToken,
    //    "LoginToken": CommonApiData().LoginToken,
    //    "LoginUserCode": CommonApiData().UserCode,
    //    "LoginBCode": CommonApiData().loginBCode,
    //    "Source": 'Web',

    //}

    //console.log(Data);
    //let IData = {
    //    ...Data,
    //    "countryID": "",
    //}

    //const DownloadFormat = async () => {
    //    await DownloadFileAtURL('CountryMaster.xlsx')
    //};

    //const ErrorData = async () => {
    //    await ERRORDATALIST(Status, 'CountryMasterError')
    //}

    //const BulkSubmit = async (e) => {
    //    await dispatch(setSubLoading(true))
    //    let data = await readFile(e)
    //    setImportData(data.exceljson)
    //    setName(data.FileName)
    //    await dispatch(setSubLoading(false))
    //};
    //const [progress, setProgress] = useState({
    //    total: 0,
    //    processed: 0,
    //    successCount: 0,
    //    errorCount: 0
    //});
    //let percentage = (progress.processed / progress.total) * 100;
    //percentage = percentage.toFixed(0)
    //const handleProgressUpdate = (progress) => {
    //    setProgress({
    //        total: progress.total,
    //        processed: progress.processed,
    //        successCount: progress.successCount,
    //        errorCount: progress.errorCount
    //    });
    //};

    //const handleBulk = async () => {
    //    if (ImportData.length !== 0) {
    //        if ((Object.keys(ImportData[0])).includes("CountryCode", "CountryName", "Active")) {
    //            await (setSubLoad(true))
    //            await dispatch(setSubLoading(true))
    //            let Data = await HandleBulkInsertData('/api/Master/InsertUpdateCountryMaster', ImportData, IData, getCountryMasterData, handleProgressUpdate)
    //            await setStatus(Data)
    //            await (setSubLoad(false))
    //            await dispatch(setSubLoading(false))
    //            await NotificationSound('INFO', `Success : ${Data.SuccessCount} Error : ${Data.ErrorCount}`);
    //            BulkClearData(setName)

    //        } else {
    //            await NotificationSound('ERROR', 'Header Format is not valid !');
    //            BulkClearData(setName)
    //        }
    //    } else {
    //        await NotificationSound('ERROR', 'Please Choose File With Valid Data.!');
    //        BulkClearData(setName)
    //    }
    //}
    //End Bulk Upload


    //--handle Edit Function--//
    const handleEdit = async (id) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Master/EditItemMaster', { itemMasterID: id })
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
    const getItemMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowItemMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
         getItemMasterData(value);
    };



    useEffect(() => {
         getItemMasterData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Item Master'
        inputrefs.current['txtItemCode'].focus();
    }, [sortConfig])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Item Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>


                            <InputBox
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Item Code'
                                placeholder='Item Code'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtItemCode'
                                value={formData.itemCode}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, itemCode: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtItemName'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Item Name'
                                placeholder='Item Name'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtItemName'
                                value={formData.itemName}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, itemName: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtUnitOfMeasurement'].focus();
                                    }
                                }}
                            />

                            <AutoCompleteBoxNew
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='Unit Of Measurement'
                                placeholder='Unit Of Measurement'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtUnitOfMeasurement'
                                value={formData.unitOfMeasurement}
                                maxLength='50'
                                onChange={
                                    (event, newInputValue) => {
                                        newInputValue = newInputValue || '';
                                        if (event.type !== 'keydown') {
                                            setFormData({ ...formData, unitOfMeasurement: newInputValue})
                                        }
                                    }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtHSNCode'].focus();
                                    }
                                }}
                                autocompleteType='GetUnit'
                            />

                            <InputBox
                                divclassname='col-md-2 col-sm-6 mb-3'
                                label='HSN Code'
                                placeholder='HSN Code'
                                inputrefs={inputrefs}
                                id='txtHSNCode'
                                value={formData.hsn}
                                maxLength='12'
                                onChange={(e) => {
                                    setFormData({ ...formData, hsn: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtActive'].focus();
                                    }
                                }}
                            />




                         
                            <Switch
                                divclassname='col-md-2 col-sm-6 mb-3'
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
                                    await handleDownloadExcel('/api/Master/ShowItemMaster', filterData, 'ItemMaster')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>

                    

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'ItemMaster'}
                loading={loading}
                handleFilter={() => {
                    getItemMasterData()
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
export default ItemMaster;