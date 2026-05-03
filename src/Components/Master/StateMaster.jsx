import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ApiCall, FindTranslatedKey, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { AutoCompleteBoxNew, FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { Table } from "../../CommonComponents/Table";

const StateMaster = ({ menuText }) => {
    //--Inital State--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [editDisable, setEditDisable] = useState(false)

    const [formData, setFormData] = useState({
        "countryName": '',
        "stateCode": '',
        "stateID": "",
        "stateName": "",
        "gstCode": "",
        "active": true,
    })

    //--Handle Clear Function--//
    const handleClear = () => {
        setFormData({
            "countryName": '',
            "stateCode": '',
            "stateID": "",
            "stateName": "",
            "gstCode": "",
            "active": true,
        });
        filterData.SearchText = ''
        getStateMasterData()
        setEditDisable(false)
        inputrefs.current['txtCountry'].focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        console.log(formData)
        let data = await ApiCall('/api/Master/InsertUpdateStateMaster', formData)
        console.log(data);
        await dispatch(setSubLoading(false))
        if (data.status === 'ERROR' || data.status === 'EXPIRED' || data.status === 'UNAUTHORIZED' || data.status === 'SUCCESS') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
        }
    }

    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteStateMaster', { stateID: ID }, getStateMasterData, handleClear, '', inputrefs)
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
        let editData = await ApiCall('/api/Master/EditStateMaster', { stateID: id })
        await dispatch(setSubLoading(false))
        if (editData.status === 'UNAUTHORIZED' || editData.status === 'ERROR' || editData.status === 'EXPIRED') {
            await NotificationSound(editData.status, editData.message, editData.focus, inputrefs);
        }
        else {
            let record = editData.data
            setFormData((pre) => ({
                ...pre, ...record
            }))
            setEditDisable(true)
        }
    };

    //--Grid Data Fetch Function--//
    const getStateMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowStateMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    }

    const handleChange1 = (event, value) => {
        getStateMasterData(value);
    };



    useEffect(() => {
        getStateMasterData();
    }, [sortConfig])

    useEffect(() => {
        inputrefs.current['txtCountry'].focus();
        document.title = 'State Master'
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('State Master')}</h6>
                </div>

                <div className='card-body row'>
                    <div className='row'>
                        <AutoCompleteBoxNew
                            label='Country'
                            placeholder='Country'
                            value={formData.countryName ? formData.countryName : ''}
                            onChange={
                                (event, newInputValue) => {
                                    newInputValue = newInputValue || '';
                                    if (event.type !== 'keydown') {
                                        setFormData({ ...formData, countryName: newInputValue, stateCode: '', stateName: '' })
                                    }
                                }}
                            maxLength='50'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtCountry'
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    if (editDisable) {
                                        inputrefs.current['txtStateName'].focus()
                                    }
                                    else {
                                        inputrefs.current['txtStateCode'].focus()
                                    }
                                };
                            }}
                            autocompleteType='GetCountryData'
                        />
                        <InputBox
                            label='State Code'
                            placeholder='State Code'
                            required={true}
                            disabled={editDisable}
                            inputrefs={inputrefs}
                            id='txtStateCode'
                            value={formData.stateCode}
                            maxLength='2'
                            onChange={(e) => {
                                setFormData({ ...formData, stateCode: e.target.value })
                               
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtStateName'].focus();
                                }
                            }}
                        />

                        <InputBox
                            label='State Name'
                            placeholder='State Name'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtStateName'
                            value={formData.stateName}
                            maxLength='50'
                            onChange={(e) => {
                                setFormData({ ...formData, stateName: e.target.value })
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    inputrefs.current['txtGSTCode'].focus();
                                }
                            }}
                        />

                        <InputBox
                            label='GST Code'
                            placeholder='GST Code'
                            inputrefs={inputrefs}
                            id='txtGSTCode'
                            value={formData.gstCode}
                            maxLength='2'
                            onChange={(e) => {
                                setFormData({ ...formData, gstCode: e.target.value })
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
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    inputrefs.current['btnSave'].focus()
                                };
                            }}
                        />

                    </div>

                    <div className='row pb-1 mt-2'>
                        <FormButton
                            id='btnSave'
                            inputrefs={inputrefs}
                            handleSubmit={handleSubmit}
                            handleExport={async () => {
                                await dispatch(setSubLoading(true))
                                await handleDownloadExcel('/api/Master/ShowStateMaster', filterData, 'State Master')
                                await dispatch(setSubLoading(false))
                            }}
                            handleClear={handleClear} />
                    </div>

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'StateMaster'}
                loading={loading}
                handleFilter={() => {
                    getStateMasterData()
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

export default StateMaster;