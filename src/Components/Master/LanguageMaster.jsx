import Pagination from '@mui/material/Pagination';
import { useEffect, useRef, useState } from "react";
import { ColorRing } from 'react-loader-spinner';
import { useDispatch } from "react-redux";
import { initializeFilterData } from '../../CommonComponents/EnvConfig';
import { ApiCall, deleteData } from '../../CommonComponents/CustomHooks';
import { NotificationSound } from '../../CommonComponents/CommonNotification';
import { setSubLoading } from '../../Redux/Services/AuthSlice';
import { BulkClearData, DownloadFileAtURL, ERRORDATALIST, handleDownloadExcel, readFile } from '../../CommonComponents/ExportData';
import { FormButton, ImportButton, InputBox } from '../../CommonComponents/InputBox';
import { MdDelete } from "react-icons/md";
const LanguageMaster = () => {
    const inputrefs = useRef([])
    const dispatch = useDispatch([])

    const [loading, setLoading] = useState(false);
    let [result, setResult] = useState([]);
    const [currentPageNo, setCurrentPageNo] = useState(1);
    const [filterData, setFilterData] = useState(initializeFilterData)
    const [sortConfig, setSortConfig] = useState({ SortColumn: null, SortOrder: null });
    const [formData, setFormData] = useState({
        keyword: '',
    });
    const [isBulkEditDelete, setIsBulkEditDelete] = useState("insert");
    const [isEdit, setIsEdit] = useState(false)
    const [Status, setStatus] = useState([])
    const [Name, setName] = useState('');
    const [ImportData, setImportData] = useState([])

    const getLanguageMasterData = async (CurrentPage) => {
        let PageIndex = 1
        if (CurrentPage !== undefined && typeof (CurrentPage) !== "object") {
            PageIndex = CurrentPage;
            setCurrentPageNo(CurrentPage);
        }
        else {
            setCurrentPageNo(1);
        }
        const data = {
            ...filterData,
            Type: 'S',
            PageIndex: `${PageIndex}`,
            ...sortConfig,
            keyword: formData.keyword
        }
        setLoading(true)
        let res = await ApiCall(`/api/Master/ShowLanguageMaster`, data)
        if (res.Status === 'SUCCESS') {
            setResult(res)
            setIsEdit(false)
        }
        if (res.Status === 'ERROR') {
            setResult([])
        }
        setLoading(false)
        if (res.Status === 'EXPIRED') {
            await NotificationSound(res.Status, res.Message, res.focus, inputrefs);
        }
    }

    const handleClear = () => {
        setFormData({
            keyword: '',
        })
        filterData.SearchText = ''
        inputrefs.current['txtKeyword'].focus()
        setStatus([])
        setName('');
        setImportData([])
        setIsEdit(false)
        setIsBulkEditDelete("insert")
        getLanguageMasterData()
    }

    const handleSubmit = async () => {
        await dispatch(setSubLoading(true))
        let data = await ApiCall(`/api/Master/InsertUpdateLanguageMaster`, { languageItems: result.Data })
        await dispatch(setSubLoading(false))
        await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
    };



    const SortingHeader = (columnName, displayName) => (
        <th onClick={() => handleSorting(columnName)}>
            {displayName}{' '}
            {sortConfig?.SortColumn === columnName ? (
                <>
                    <i
                        onClick={() => handleSorting(columnName)}
                        className="fa fa-arrow-up ms-2"
                        style={{ color: sortConfig?.SortOrder !== 'DESC' ? '#d4d4d4' : 'red' }}
                    ></i>
                    <i
                        onClick={() => handleSorting(columnName)}
                        className="fa fa-arrow-down"
                        style={{ color: sortConfig?.SortOrder !== 'ASC' ? '#d4d4d4' : 'red' }}
                    ></i>
                </>
            ) : (
                <>
                    <i
                        onClick={() => handleSorting(columnName)}
                        className="fa fa-arrow-up ms-2"
                        style={{ color: '#d4d4d4' }}
                    ></i>
                    <i
                        onClick={() => handleSorting(columnName)}
                        className="fa fa-arrow-down"
                        style={{ color: '#d4d4d4' }}
                    ></i>
                </>
            )}
        </th>
    );

    const handleChange1 = (event, value) => {
        getLanguageMasterData(value);
    };
    const handleSorting = (SortColumn) => {
        let SortOrder = 'ASC';
        if (sortConfig && sortConfig.SortColumn === SortColumn && sortConfig.SortOrder === 'ASC') {
            SortOrder = 'DESC';
        }
        setSortConfig({ SortColumn, SortOrder });
    };


    // Bulk Upload Start

    const DownloadFormat = async () => {
        await DownloadFileAtURL('LanguageMaster.xlsx')
    };

    const ErrorData = async () => {
        await ERRORDATALIST(Status, 'LanguageMasterError')
    };

    const BulkSubmit = async (e) => {
        await dispatch(setSubLoading(true))
        let data = await readFile(e)
        setImportData(data.exceljson)
        setName(data.FileName)
        await dispatch(setSubLoading(false))
        let a = document.querySelectorAll('.bulk-upload');
        if (a.length > 0) {
            a[0].childNodes[2].innerHTML = data.FileName;
        }
    };

    const handleAdd = () => {
        const newrow = {
            TranslationID: "",
            Key: " ",
            English: "",
            German: ""
        }
        setResult(prev => ({ ...prev, Data: [...prev.Data, newrow] }))
    }


    const handleBulk = async () => {
        if (ImportData.length !== 0) {
            const requiredHeaders = ["Key", "English", "German"];
            if (requiredHeaders.every(header => Object.keys(ImportData[0]).includes(header))) {
                let finalImportData = ImportData.map(item => ({
                    ...item,
                    isImport: true,
                    TranslationID: "0",
                }))
                await dispatch(setSubLoading(true))
                let data = await ApiCall('/api/Master/InsertUpdateLanguageMaster', { languageItems: finalImportData });
                await NotificationSound(data.status, data.message, data.focus, inputrefs, handleClear);
                await dispatch(setSubLoading(false))
                BulkClearData(setName);
            } else {
                await NotificationSound('ERROR', 'Header Format is not valid!');
                BulkClearData(setName);
            }
        } else {
            await NotificationSound('ERROR', 'Please Choose File With Valid Data.!');
            BulkClearData(setName);
        }
    };




    const countNo = Math.ceil((parseInt(result?.TotalRecord) / parseInt(result?.PageSize))) ? Math.ceil((parseInt(result?.TotalRecord) / parseInt(result?.PageSize))) : 1;
    useEffect(() => {
        inputrefs.current['txtKeyword'].focus()
        document.title = 'Translation Master'
        getLanguageMasterData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sortConfig, filterData]);

    return (
        <>
            <div className='main-card card border-0'>
                <div className='pt-1 row px-3 border-0'>
                    <div className='card-header mb-1'>
                        <h6 className="m-0">  {'Translation Master'} </h6>
                    </div>
                    <div className='row mx-0 px-0'>
                        <div className='col-md-8 px-0 mx-0 mb-2'>
                            <div className='card-body pb-1'>
                                <div className='row'>
                                    <InputBox
                                        divclassname="col-md-6"
                                        label='Keyword'
                                        required={true}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                inputrefs.current['btnSub'].focus()
                                            }
                                        }}
                                        inputrefs={inputrefs}
                                        id="txtKeyword"
                                        placeholder='Enter Keyword'
                                        type="text"
                                        value={formData.keyword}
                                        onChange={(e) => setFormData({ ...formData, keyword: (e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className='card-body pt-3'>
                                <FormButton
                                    id={'btnSub'}
                                    inputrefs={inputrefs}
                                    handleSubmit={handleSubmit}
                                    handleAdd={handleAdd}
                                    handleExport={async () => {
                                        await dispatch(setSubLoading(true))
                                        handleDownloadExcel(`/api/Master/ShowLanguageMaster`, { ...filterData, ...formData }, 'Translation Master')
                                        await dispatch(setSubLoading(false))
                                    }}
                                    addicon="fa-plus"
                                    add={false}
                                    save={isEdit}
                                    handleClear={handleClear}
                                    search={true}
                                    handleSearch={getLanguageMasterData}
                                />
                            </div>
                        </div>

                        <div className='col-md-4 mb-2 h-25'>
                            <ImportButton
                                handleBulk={handleBulk}
                                BulkSubmit={(e) => BulkSubmit(e)}
                                downloadFormat={DownloadFormat}
                                ErrorData={ErrorData}
                                Status={Status}
                                fileName={Name}
                                extraElement={true}
                                inputrefs={inputrefs}
                                isBulkEditDelete={isBulkEditDelete}
                                setIsBulkEditDelete={setIsBulkEditDelete}
                            >
                            </ImportButton>
                        </div>
                    </div>
                </div>
            </div>

            <div className='mx-0 py-1 ' >
                <div className='main-card mt-1  rounded  mb-0' >
                    <div className='card-header rounded'>
                        <div className='row justify-content-between align-items-center '>
                            <div className='col-md-4'>
                                <h6 className='m-0 '>
                                    <span>{`${result?.TotalRecord !== undefined ? 'Total Records : ' + result?.TotalRecord : 'No Record Found'}`}</span>
                                </h6>
                            </div>


                            <select className="form-select me-2" aria-label="PageSize" style={{ width: "110px" }}
                                value={filterData?.PageSize ? filterData?.PageSize : "10"} onChange={(e) => {
                                    setFilterData({ ...filterData, PageSize: e.target.value })
                                }}
                            >
                                <option value="10">10</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                                <option value="200">200</option>
                                <option value="500">500</option>
                            </select>

                        </div>
                    </div>
                    {loading ? (
                        <center>
                            <ColorRing
                                visible={true}
                                height="80"
                                width="80"
                                ariaLabel="blocks-loading"
                                wrapperStyle={{}}
                                wrapperClass="blocks-wrapper"
                                colors={['#e15b64', '#f47e60', '#f8b26a', '#abbd81', '#849b87']}
                            />
                        </center>

                    ) : result && result.Data && result.Data.length > 0 ? (
                        <div className='pb-1'>
                            <div className="table-responsive fixed-header-table-static">
                                <table className="table table-bordered table-striped mb-0">
                                    <thead>
                                        <tr>
                                            <th style={{ width: "70px" }}>Action</th>
                                            {SortingHeader("Key", "Key")}
                                            {SortingHeader("English", "English")}
                                            {SortingHeader("German", "German")}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {result?.Data?.map((item, index) =>
                                            <tr key={index} className='TableTrhover'>
                                                <td className='p-1 text-center' >
                                                    <span style={{ cursor: "pointer" }} onClick={async () => {
                                                        await dispatch(setSubLoading(true))
                                                        await deleteData(`/api/Master/DeleteLanguageMaster `, { TranslationID: item["TranslationID"] }, getLanguageMasterData, handleClear, '', inputrefs)
                                                        await dispatch(setSubLoading(false))
                                                    }}>
                                                        <MdDelete className='text-danger' style={{ cursor: "pointer" }} />
                                                
                                                    </span>
                                                </td>
                                                <td className='p-1'>
                                                    <InputBox
                                                        style={{ minWidth: "100px" }}
                                                        inputrefs={inputrefs}
                                                        divclassname='text-center'
                                                        label=''
                                                        id={`txtKey${index}`}
                                                        value={item["Key"]}
                                                        onChange={(e) => {
                                                            result.Data[index]['Key'] = (e.target.value);
                                                            setResult({ ...result });
                                                            setIsEdit(true)
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") {
                                                                inputrefs.current[`txtEnglish${index}`].focus()
                                                            }
                                                        }}
                                                    />
                                                </td>

                                                <td className='p-1'>
                                                    <InputBox
                                                        style={{ minWidth: "100px" }}
                                                        inputrefs={inputrefs}
                                                        divclassname='text-center'
                                                        label=''
                                                        id={`txtEnglish${index}`}
                                                        value={item['English']}
                                                        onChange={(e) => {
                                                            result.Data[index]['English'] = (e.target.value);
                                                            setResult({ ...result });
                                                            setIsEdit(true)
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") {
                                                                inputrefs.current[`txtGerman${index}`].focus()
                                                            }
                                                        }}
                                                    />
                                                </td>

                                                <td className='p-1'>
                                                    <InputBox
                                                        style={{ minWidth: "100px" }}
                                                        inputrefs={inputrefs}
                                                        divclassname='text-center'
                                                        label=''
                                                        id={`txtGerman${index}`}
                                                        value={item['German']}
                                                        onChange={(e) => {
                                                            result.Data[index]['German'] = (e.target.value);
                                                            setResult({ ...result });
                                                            setIsEdit(true)
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") {
                                                                const nextRef = inputrefs.current[`txtKey${index + 1}`];
                                                                if (nextRef) {
                                                                    nextRef.focus();
                                                                } else {
                                                                    handleSubmit();
                                                                }
                                                            }
                                                        }}
                                                    />
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            {countNo > 1 ?
                                < Pagination className='pt-2' count={countNo} variant="outlined" page={currentPageNo} onChange={handleChange1} shape="rounded" />
                                : ''}
                        </div>
                    ) : (
                        <></>
                    )}


                </div>



            </div>

        </>
    )
}

export default LanguageMaster;