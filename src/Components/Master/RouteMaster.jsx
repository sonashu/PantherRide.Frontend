import { useEffect, useRef, useState } from "react";
import { AutoCompleteBoxNew, FormButton, InputBox, Switch } from "../../CommonComponents/InputBox";
import { ApiCall, FindTranslatedKey, deleteData, initializeFilterData } from "../../CommonComponents/CustomHooks";
import { Table } from "../../CommonComponents/Table";
import { NotificationSound } from "../../CommonComponents/CommonNotification";
import { setSubLoading } from "../../Redux/Services/AuthSlice";
import { useDispatch } from "react-redux";
import { handleDownloadExcel } from "../../CommonComponents/ExportData";
const RouteMaster = ({ menuText }) => {

    const inputrefs = useRef({});
    const dispatch = useDispatch();
    const [formData, setFormData] = useState({
        "routeCode": "System Generated",
        "routeID":"",
        "routeName": "",
        "active": true,
        "roundTrip":true,
        "routeDetails": [
            {
                "city": "",
                "distanceKM": "0",
                "day": "1"
            }
        ],
        "totalKM": ""
    });
    let [result, setResult] = useState([]);
    const [tableData, setTableData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sortConfig, setSortConfig] = useState({});
    const [filterData, setFilterData] = useState(initializeFilterData);
    const [currentPageNo, setCurrentPageNo] = useState(1);

    //---------------- CLEAR ----------------//
    const handleClear = () => {
        setFormData({
            "routeCode": "System Generated",
            "routeName": "",
            "routeID":"",
            "active": true,
            "roundTrip":true,
            "routeDetails": [
                {
                    "city": "",
                    "distanceKM": "0",
                    "day": "1"
                }
            ],
            "totalKM": ""
        });
    };
    const getRouteMasterData = async (CurrentPage) => {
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
        let data = await ApiCall('/api/Master/ShowRouteMaster', GetData)
        setResult(data)
        setLoading(false)
        if (data.Status === 'EXPIRED') {
            await NotificationSound(data.status, data.message, data.focus, inputrefs);
        }
    };
    const handleEdit = async (id) => {
        await dispatch(setSubLoading(true))
        let editData = await ApiCall('/api/Master/EditRouteMaster', { routeID: id })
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
    const handleDelete = async (ID) => {
        await dispatch(setSubLoading(true))
        await deleteData('/api/Master/DeleteRouteMaster', { routeID: ID }, getRouteMasterData, handleClear, '', inputrefs)
        await dispatch(setSubLoading(false))
    };
      const handleSorting = (SortColumn) => {
        let SortOrder = 'ASC';

        if (sortConfig && sortConfig.SortColumn === SortColumn && sortConfig.SortOrder === 'ASC') {
            SortOrder = 'DESC';
        }
        setSortConfig({ SortColumn, SortOrder });
    };

    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        const formattedData = {
            ...formData,
            routeDetails: formData.routeDetails.map(item => ({
                ...item,
                distanceKM: item.distanceKM,
                day:item.day
            }))
        };

        let data = await ApiCall('/api/Master/InsertUpdateRouteMaster', formattedData)
        await dispatch(setSubLoading(false))
        getRouteMasterData();
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };
    const handleChange1 = (event, value) => {
        getRouteMasterData(value);
    };
    useEffect(() => {
        getRouteMasterData();
    }, [sortConfig])
    //---------------- ADD ROW ----------------//
    const handleAdd = () => {
        let list = [...formData.routeDetails];
        list.push({ city: "", distanceKM: "", day: "" });
        setFormData({ ...formData, routeDetails: list });
    };

    //---------------- DELETE ROW ----------------//
    const handleDeleteRow = (index) => {
        let list = [...formData.routeDetails];
        if (list.length > 1) {
            list.splice(index, 1);
            setFormData({ ...formData, routeDetails: list });
        }
    };

    //---------------- TOTAL KM ----------------//
    let totalKm = formData.routeDetails.reduce(
        (sum, item) => sum + Number(item.distanceKM || 0),
        0
    );

    //---------------- AUTO NAME ----------------//
    useEffect(() => {
        const routeName = formData.routeDetails
            .map(obj => obj.city)
            .filter(Boolean)
            .join("-");

        setFormData(prev => ({
            ...prev,
            routeName,
            totalKM: totalKm.toString()
        }));
    }, [formData.routeDetails, totalKm]);

    return (
        <>
            <div className='main-card card border-0'>

                {/* HEADER */}
                <div className='card-header mb-1'>
                    <h6 className="m-0">
                        {menuText ? menuText : FindTranslatedKey('Route Master')}
                    </h6>
                </div>

                {/* BODY */}
                <div className='card-body '>
                    <div className='row'>
                        <div className='col-md-4'>

                            <div className="main-card p-3 mx-0">
                                <div className='row'>

                                    <InputBox
                                        label="Route Code"
                                        inputrefs={inputrefs}
                                        value={formData.routeCode}
                                        disabled
                                        divclassname="mb-2"
                                        required
                                    />

                                    <InputBox
                                        label="Route Name"
                                        inputrefs={inputrefs}
                                        value={formData.routeName}
                                        disabled
                                        divclassname="mb-2"
                                        required
                                    />
                                    <Switch
                                        label="Round Trip"
                                        divclassname='col-md-4 mb-1 '
                                        inputrefs={inputrefs}
                                        checked={formData.roundTrip}
                                        onChange={(e) =>
                                            setFormData({ ...formData, roundTrip: e.target.checked })
                                        }
                                    />

                                    <Switch
                                        label="Active"
                                        divclassname='col-md-4 mb-1 '
                                        inputrefs={inputrefs}
                                        checked={formData.active}
                                        onChange={(e) =>
                                            setFormData({ ...formData, active: e.target.checked })
                                        }
                                    />

                                </div>
                            </div>
                        </div>

                        {/* RIGHT SIDE TABLE */}
                        <div className='col-md-8'>
                            <div className="main-card p-3 mx-0">
                                <table className="table table-bordered rounded mb-0">
                                    <thead>
                                        <tr className='light-bg'>
                                            <th>Del</th>
                                            <th style={{ minWidth: "120px" }}>City <span className="text-danger"> *</span></th>
                                            <th style={{ minWidth: "120px" }}>Distance Km<span className="text-danger"> *</span></th>
                                            <th style={{ minWidth: "120px" }}>Day<span className="text-danger"> *</span></th>
                                            <th>Add</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {formData.routeDetails.map((item, index) => (
                                            <tr key={index}>
                                                <td className="text-center">
                                                    {formData.routeDetails.length > 1 &&
                                                        <i
                                                            className="fa-regular fa-trash-can text-danger"
                                                            onClick={() => handleDeleteRow(index)}
                                                        ></i>
                                                    }
                                                </td>


                                                <td>
                                                    <AutoCompleteBoxNew
                                                        divclassname={'col-md-12 mb-0'}
                                                        placeholder='Enter City'
                                                        value={formData.routeDetails[index]?.city || ''}
                                                        onChange={
                                                            (event, newInputValue) => {
                                                                newInputValue = newInputValue || '';
                                                                if (event.type !== 'keydown') {
                                                                    let list = [...formData.routeDetails];
                                                                    list[index].city = newInputValue;
                                                                    setFormData({ ...formData, routeDetails: list });
                                                                }
                                                            }}
                                                        maxLength='50'
                                                        inputrefs={inputrefs}
                                                        id={`txtCity${index + 1}`}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                ((formData?.routeDetails?.length === index + 1) && (index === 0)) ?
                                                                    inputrefs.current[`btnSubmit`].focus() :
                                                                    index===0?
                                                                        inputrefs.current[`txtCity${index + 2}`].focus() :
                                                                        inputrefs.current[`txtDistanceKM${index + 1}`].focus()
                                                            };
                                                        }}
                                                        contextKey={formData.partner}
                                                        autocompleteType='GetCityName'
                                                    />
                                                </td>


                                                <td>
                                                    <div className="col-md-12 p-0">
                                                        <InputBox
                                                            divclassname={'col-md-12 mb-0'}
                                                            inputrefs={inputrefs}
                                                            value={item.distanceKM}
                                                            onChange={(e) => {
                                                                let list = [...formData.routeDetails];
                                                                list[index].distanceKM = e.target.value;
                                                                setFormData({ ...formData, routeDetails: list });
                                                            }}
                                                            id={`txtDistanceKM${index + 1}`}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    index !== 0 && inputrefs.current[`txtDay${index + 1}`].focus()
                                                                };
                                                            }}
                                                            disabled={index === 0}
                                                        />
                                                    </div>
                                                </td>

                                                {/* DAY */}
                                                <td>
                                                    <div className="col-md-12 p-0">
                                                        <InputBox
                                                            divclassname={'col-md-12 mb-0'}
                                                            inputrefs={inputrefs}
                                                            value={item.day}
                                                            onChange={(e) => {
                                                                let list = [...formData.routeDetails];
                                                                list[index].day = e.target.value;
                                                                setFormData({ ...formData, routeDetails: list });
                                                            }}
                                                            id={`txtDay${index + 1}`}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') {

                                                                    formData.routeDetails.length === index + 1 ?
                                                                        inputrefs.current[`btnSubmit`].focus() :
                                                                        inputrefs.current[`txtCity${index + 2}`].focus()
                                                                };
                                                            }}
                                                            disabled={index === 0}
                                                        />
                                                    </div>
                                                </td>

                                                {/* ADD */}
                                                <td className="text-center">
                                                    {index === formData.routeDetails.length - 1 &&
                                                        <button
                                                            onClick={handleAdd}
                                                            className="bg-success rounded-circle border-0 d-flex align-items-center justify-content-center p-1"
                                                        >
                                                            <i className="fa fa-plus text-white"></i>
                                                        </button>
                                                    }
                                                </td>

                                            </tr>
                                        ))}

                                        {/* TOTAL ROW */}
                                        <tr>
                                            <td></td>
                                            <td><b>Total</b></td>
                                            <td>{totalKm}</td>
                                            <td></td>
                                            <td></td>
                                        </tr>

                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <FormButton
                        inputrefs={inputrefs}
                        id="btnSubmit"
                        handleSubmit={handleSubmit}
                        handleExport={async () => {
                            await dispatch(setSubLoading(true))
                            await handleDownloadExcel('/api/Master/ShowRouteMaster', filterData, 'Route Master')
                            await dispatch(setSubLoading(false))
                        }}
                        handleClear={handleClear}
                    />


                </div>

                {/* BUTTONS */}

            </div>

            {/* COMMON TABLE */}
            <Table
                PageName={'RouteMaster'}
                loading={loading}
                tableData={result}
                filterData={filterData}
                setFilterData={setFilterData}
                currentPageNo={currentPageNo}
                handleChange1={handleChange1}
                handleSorting={handleSorting}
                sortConfig={sortConfig}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
                handleFilter={() => {
                    getRouteMasterData()
                    setFilterData({
                        ...filterData,
                    })
                }}
            />
        </>
    );
};

export default RouteMaster;