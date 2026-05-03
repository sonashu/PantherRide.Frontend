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

const ExpenseTypeMaster = ({ menuText }) => {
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
        ExpenseTypeMasterID:"",
        "active": true,
        "expenseTypeMasterID": "",
        "expenseName": "",
       
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            ExpenseTypeMasterID:"",
            "active": true,
            "expenseTypeID": "",
            "expenseName": "",

        });
        filterData.SearchText = ''
        setStatus([])
        setImportData([])
        setSortConfig({ SortColumn: null, SortOrder: null })
        setName(false)
        BulkClearData(setName)
        inputrefs.current['txtExpenseName']?.focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateExpenseTypeMaster', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteExpenseTypeMaster', { ExpenseTypeMasterID: ID }, getExpenseTypeData, handleClear, '', inputrefs)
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


    

    //-- Grid data function--//
    const getExpenseTypeData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowExpenseTypeMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
        getExpenseTypeData(value);
    };



    //--handle Edit Function--//
    const handleEdit = async (id) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Master/EditExpenseTypeMaster', { ExpenseTypeMasterID: id })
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

    useEffect(() => {
        getExpenseTypeData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Country Master'
        inputrefs.current['txtExpenseName']?.focus();
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Expense Type Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-6 col-lg-8'>

                        <div className='row'>
                            <InputBox
                                divclassname='col-md-4 col-sm-6 mb-3'
                                label='Expense Name'
                                placeholder='Expense Name'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtExpenseName'
                                value={formData.expenseName}
                                maxLength='30'
                                onChange={(e) => {
                                    setFormData({ ...formData, expenseName: e.target.value })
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
                                    await handleDownloadExcel('/api/Master/ShowExpenseTypeMaster', filterData, 'ExpenseTypeMaster')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>
                   
                   

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'ExpenseTypeMaster'}
                loading={loading}
                handleFilter={() => {
                    getExpenseTypeData();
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
export default ExpenseTypeMaster;