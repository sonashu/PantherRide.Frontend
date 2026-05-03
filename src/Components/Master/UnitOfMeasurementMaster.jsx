import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { ApiCall, FindTranslatedKey, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import { Table } from "../../CommonComponents/Table";
import { setSubLoading } from "../../Redux/Services/AuthSlice";

const UnitOfMeasurementMaster = ({ menuText }) => {
    //--inital state--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [formData, setFormData] = useState({
        unitOfMeasurementMasterID:"",
        unitOfMeasurement: "",
        unitDescription: "",
        decimal:false,
        active:true
    })

    //--handle Clear Functionality--//
    const handleClear = () => {
        setFormData({
            unitOfMeasurementMasterID: "",
            unitOfMeasurement: "",
            unitDescription: "",
            decimal:false,
            active: true
        });
        filterData.SearchText = ''
        getUnitOfMeasurementMasterData();
        inputrefs.current['txtUnitOfMeasurement'].focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Master/InsertUpdateUnitOfMeasurementMaster', formData)
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteUnitOfMeasurementMaster', { unitOfMeasurementMasterID: ID },  getUnitOfMeasurementMasterData, handleClear, '', inputrefs)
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
        let editData = await ApiCall('/api/Master/EditUnitOfMeasurementMaster', { unitOfMeasurementMasterID: id })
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
    const  getUnitOfMeasurementMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowUnitOfMeasurementMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    };

    const handleChange1 = (event, value) => {
         getUnitOfMeasurementMasterData(value);
    };



    useEffect(() => {
         getUnitOfMeasurementMasterData();
    }, [sortConfig])

    useEffect(() => {
        document.title = 'Unit of Measurement'
        inputrefs.current['txtUnitOfMeasurement'].focus();
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Unit of Measurement Master')}</h6>
                </div>
                <div className='card-body row'>
                    <div className='col-md-12 col-lg-12'>

                        <div className='row'>
                       
                            <InputBox
                                divclassname='col-md-2 col-sm-4 mb-3'
                                label='Unit'
                                placeholder='Unit'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtUnitOfMeasurement'
                                value={formData.unitOfMeasurement}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, unitOfMeasurement: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtUnitDesciption'].focus();
                                    }
                                }}
                            />

                            <InputBox
                                divclassname='col-md-2 col-sm-4 mb-3'
                                label='Unit Description'
                                placeholder='Unit Description'
                                required={true}
                                inputrefs={inputrefs}
                                id='txtUnitDesciption'
                                value={formData.unitDescription}
                                maxLength='50'
                                onChange={(e) => {
                                    setFormData({ ...formData, unitDescription: e.target.value })
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        inputrefs.current['txtDecimalAllowed'].focus();
                                    }
                                }}
                            />

                            <Switch
                                divclassname='col-md-2 col-sm-4 '
                                label='Decimal Allowed'
                                inputrefs={inputrefs}
                                id='txtDecimalAllowed'
                                checked={formData.decimal}
                                onChange={(e) => setFormData({ ...formData, decimal: e.target.checked })}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { e.preventDefault(); inputrefs.current['txtActive'].focus() };
                                }}
                            />

                            <Switch
                                divclassname='col-md-2 col-sm-4 '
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
                                    await handleDownloadExcel('/api/Master/ShowUnitOfMeasurementMaster', filterData, 'UnitOfMeasurementMaster')
                                    await dispatch(setSubLoading(false))
                                }}
                                handleClear={handleClear} />
                        </div>

                    </div>

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'UnitOfMeasurementMaster'}
                loading={loading}
                handleFilter={() => {
                     getUnitOfMeasurementMasterData()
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
export default UnitOfMeasurementMaster;