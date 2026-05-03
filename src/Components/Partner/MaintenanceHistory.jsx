//import { useEffect, useState } from "react";
//import { Table } from '../../CommonComponents/Table';
//import { ApiCall, initializeFilterData } from "../../CommonComponents/CustomHooks";
//import { NotificationSound } from "../../CommonComponents/CommonNotification";
//const MaintenanceHistory = ({ formData }) => {

//    const [currentPageNo, setCurrentPageNo] = useState(1);
//    const [filterData, setFilterData] = useState(initializeFilterData);
//    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
//    const [loading, setLoading] = useState(false);
//    let [result, setResult] = useState([]);

//    const getVehicleMasterData = async (CurrentPage) => {
//        let PageIndex = 1
//        if (CurrentPage !== undefined && typeof (CurrentPage) !== "object") {
//            PageIndex = CurrentPage;
//            setCurrentPageNo(CurrentPage);
//        }
//        else {
//            setCurrentPageNo(1);
//        }
//        let GetData = {
//            ...filterData,
//            ...sortConfig,
//            "PageIndex": PageIndex.toString(),
//            "Type": "S",
//        }
//        setLoading(true)
//        let data = await ApiCall('/api/Master/ShowVehicleMaster', GetData)
//        setResult(data)
//        setLoading(false)
//        if (data.Status === 'EXPIRED') {
//            await NotificationSound(data.Status, data.Message, data.focus, inputrefs);
//        }
//    };

//    useEffect(() => {
//        document.title = 'MaintenanceHistory';
//    }, []);

//    console.log(formData, "formData");

//    return (
//        <>

//            <Table handleEdit={handleEdit}
//                handleDelete={handleDelete}
//                PageName={'CountryMaster'}
//                loading={loading}
//                handleFilter={() => {
//                    getCountryMasterData()
//                    setFilterData({
//                        ...filterData,
//                    })
//                }}
//                filterData={filterData}
//                tableData={result}
//                setFilterData={setFilterData}
//                currentPageNo={currentPageNo}
//                handleChange1={handleChange1}
//                handleSorting={handleSorting}
//                sortConfig={sortConfig}
//            />

//        </>
//    );
//};

//export default MaintenanceHistory;

const MaintenanceHistory = () => {
    return(<></>)
}
export default MaintenanceHistory;