import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { initializeFilterData } from "../../CommonComponents/EnvConfig";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { ApiCall, FindTranslatedKey, deleteData, removeSpecialCharacters } from "../../CommonComponents/CustomHooks";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
import { Table } from "../../CommonComponents/Table";

const VehicleMakerMaster = ({ menuText }) => {
    //--Inital State--//
    const dispatch = useDispatch();
    const inputrefs = useRef([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [currentPageNo, setCurrentPageNo] = useState(1);
    let [result, setResult] = useState([]);
    const [filterData, setFilterData] = useState(initializeFilterData)

    const [formData, setFormData] = useState({
        vehicleMakerID:'',
        make: '',
        type:'Vehicle',
        active: true,
        brand: false,
        entrySource:"make"
    })

    //--Handle Clear Function--//
    const handleClear = () => {
        setFormData({
            vehicleMakerID: '',
            make: '',
            type: 'Vehicle',
            active: true,
            brand: false,
            entrySource: "make"
        });
        filterData.SearchText = ''
        getVehicleMakerMasterData()
        inputrefs.current['txtMake'].focus();
    };

    //--handle Submit Function--//
    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall('/api/Vehicle/InsertUpdateVehicleMakerMaster', formData)
        await dispatch(setSubLoading(false))
        if (data.status === 'ERROR' || data.status === 'EXPIRED' || data.status === 'UNAUTHORIZED' || data.status === 'SUCCESS') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
        }
    }

    //--handle Delete Function--//
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Vehicle/DeleteVehicleMakerMaster', { vehicleMakerID: ID }, getVehicleMakerMasterData, handleClear, '', inputrefs)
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
        let editData = await ApiCall('/api/Vehicle/EditVehicleMakerMaster', { vehicleMakerID: id })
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
    const getVehicleMakerMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Vehicle/ShowVehicleMakerMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
        }
    }

    const handleChange1 = (event, value) => {
        getVehicleMakerMasterData(value);
    };



    useEffect(() => {
        getVehicleMakerMasterData();
    }, [sortConfig])

    useEffect(() => {
        inputrefs.current['txtMake'].focus();
        document.title = 'Vehicle Make Master'
    }, [])

    return (
        <>
            <div className='main-card card border-0'>
                <div className='card-header mb-1'>
                    <h6 className="m-0"> {menuText ? menuText : FindTranslatedKey('Vehicle Make Master')}</h6>
                </div>

                <div className='card-body row'>

                    <div className='row'>
                        <InputBox
                            label='Make'
                            placeholder='Make'
                            required={true}
                            inputrefs={inputrefs}
                            id='txtMake'
                            value={formData.make}
                            maxLength='50'
                            onChange={(e) => {
                                setFormData({ ...formData, make: removeSpecialCharacters(e.target.value) });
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

                    <div className='row pb-1 mt-2'>
                        <FormButton
                            id='btnSave'
                            inputrefs={inputrefs}
                            handleSubmit={handleSubmit}
                            handleExport={async () => {
                                await dispatch(setSubLoading(true))
                                await handleDownloadExcel('/api/Vehicle/ShowVehicleMakerMaster', filterData, 'Vehicle Maker Master')
                                await dispatch(setSubLoading(false))
                            }}
                            handleClear={handleClear} />
                    </div>

                </div>

            </div>
            <Table handleEdit={handleEdit}
                handleDelete={handleDelete}
                PageName={'VehicleMakerMaster'}
                loading={loading}
                handleFilter={() => {
                    getVehicleMakerMasterData()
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

export default VehicleMakerMaster;